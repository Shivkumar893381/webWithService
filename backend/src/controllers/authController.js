import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import AdminLoginCode from '../models/AdminLoginCode.js'
import { getOtpEmailConfigurationError, getOtpEmailProvider, sendOtpEmail } from '../utils/otpEmail.js'

const emailSchema = z.string().trim().email().transform((value) => value.toLowerCase())
const otpSchema = z.object({
  email: emailSchema,
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code.'),
})

function hashCode(email, code) {
  return createHmac('sha256', process.env.JWT_SECRET).update(`${email}:${code}`).digest('hex')
}

export async function requestOtp(req, res, next) {
  try {
    const parsed = emailSchema.safeParse(req.body?.email)
    if (!parsed.success) return res.status(400).json({ message: 'Enter a valid email address.' })

    const email = parsed.data
    const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase()
    if (email !== adminEmail) {
      return res.json({ message: 'If this email is authorized, a sign-in code has been sent.' })
    }
    const configError = getOtpEmailConfigurationError()
    if (configError) return res.status(503).json({ message: configError })

    const code = String(randomInt(100000, 1000000))
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)
    await AdminLoginCode.findOneAndUpdate(
      { email },
      { codeHash: hashCode(email, code), expiresAt, attempts: 0 },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )

    try {
      await sendOtpEmail({ to: email, code })
    } catch (error) {
      await AdminLoginCode.deleteOne({ email })
      console.error('Admin OTP email delivery failed:', {
        provider: getOtpEmailProvider(),
        code: error.code || error.cause?.code,
        responseCode: error.responseCode,
      })
      return res.status(502).json({
        message: error.code === 'EDNS'
          ? "SMTP hostname could not be resolved. Check SMTP_HOST for a typo and use your provider's real SMTP hostname."
          : 'Could not send the sign-in code. Check email provider settings and backend logs.',
      })
    }

    res.json({ message: 'If this email is authorized, a sign-in code has been sent.' })
  } catch (error) {
    next(error)
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const parsed = otpSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Enter a valid sign-in code.' })

    const { email, code } = parsed.data
    if (email !== process.env.ADMIN_EMAIL.trim().toLowerCase()) {
      return res.status(401).json({ message: 'Invalid or expired sign-in code.' })
    }

    const loginCode = await AdminLoginCode.findOne({ email })
    if (!loginCode || loginCode.expiresAt <= new Date() || loginCode.attempts >= 5) {
      return res.status(401).json({ message: 'Invalid or expired sign-in code.' })
    }

    const actualHash = Buffer.from(hashCode(email, code), 'hex')
    const expectedHash = Buffer.from(loginCode.codeHash, 'hex')
    if (actualHash.length !== expectedHash.length || !timingSafeEqual(actualHash, expectedHash)) {
      loginCode.attempts += 1
      await loginCode.save()
      return res.status(401).json({ message: 'Invalid or expired sign-in code.' })
    }

    await AdminLoginCode.deleteOne({ _id: loginCode._id })
    const token = jwt.sign({ adminId: email }, process.env.JWT_SECRET, { expiresIn: '8h' })
    res.json({ token, admin: { name: 'Admin', email } })
  } catch (error) {
    next(error)
  }
}
