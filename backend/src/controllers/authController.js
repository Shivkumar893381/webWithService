import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'
import { z } from 'zod'
import AdminLoginCode from '../models/AdminLoginCode.js'

const emailSchema = z.string().trim().email().transform((value) => value.toLowerCase())
const otpSchema = z.object({
  email: emailSchema,
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code.'),
})

function hashCode(email, code) {
  return createHmac('sha256', process.env.JWT_SECRET).update(`${email}:${code}`).digest('hex')
}

function createMailer() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env
  if (!SMTP_HOST || SMTP_HOST === 'smtp.example.com' || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM) {
    throw new Error('Email delivery is not configured.')
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  })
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
    if (
      !process.env.SMTP_HOST ||
      process.env.SMTP_HOST === 'smtp.example.com' ||
      !process.env.SMTP_PORT ||
      !process.env.SMTP_USER ||
      !process.env.SMTP_PASSWORD ||
      !process.env.SMTP_FROM
    ) {
      return res.status(503).json({
        message: 'Email delivery is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and SMTP_FROM in backend/.env.',
      })
    }

    const code = String(randomInt(100000, 1000000))
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)
    await AdminLoginCode.findOneAndUpdate(
      { email },
      { codeHash: hashCode(email, code), expiresAt, attempts: 0 },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )

    try {
      await createMailer().sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: 'Your webWithService admin sign-in code',
        text: `Your webWithService admin sign-in code is ${code}. It expires in 10 minutes and can only be used once.`,
      })
    } catch (error) {
      await AdminLoginCode.deleteOne({ email })
      console.error('Admin OTP email delivery failed:', {
        code: error.code,
        responseCode: error.responseCode,
      })
      return res.status(502).json({
        message: error.code === 'EDNS'
          ? "SMTP hostname could not be resolved. Check SMTP_HOST for a typo and use your provider's real SMTP hostname."
          : 'Could not send the sign-in code. Check SMTP host, port, credentials, sender address, and backend logs.',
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
