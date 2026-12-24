import nodemailer from 'nodemailer'

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email'

export function getOtpEmailProvider() {
  return (process.env.OTP_EMAIL_PROVIDER || 'smtp').trim().toLowerCase()
}

export function getOtpEmailConfigurationError() {
  const provider = getOtpEmailProvider()
  if (provider === 'brevo') {
    if (!process.env.BREVO_API_KEY || !process.env.BREVO_FROM) {
      return 'Email delivery is not configured. Set BREVO_API_KEY and BREVO_FROM in the backend environment.'
    }
    return null
  }

  if (provider === 'smtp') {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env
    if (!SMTP_HOST || SMTP_HOST === 'smtp.example.com' || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM) {
      return 'Email delivery is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and SMTP_FROM in the backend environment.'
    }
    return null
  }

  return 'Unsupported OTP_EMAIL_PROVIDER. Use "smtp" or "brevo".'
}

export async function sendOtpEmail({ to, code }) {
  const configError = getOtpEmailConfigurationError()
  if (configError) {
    const error = new Error(configError)
    error.code = 'EMAIL_NOT_CONFIGURED'
    throw error
  }

  const provider = getOtpEmailProvider()
  const subject = 'Your webWithService admin sign-in code'
  const text = `Your webWithService admin sign-in code is ${code}. It expires in 10 minutes and can only be used once.`

  if (provider === 'brevo') {
    const response = await fetch(BREVO_URL, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'webWithService', email: process.env.BREVO_FROM },
        to: [{ email: to }],
        subject,
        textContent: text,
      }),
      signal: AbortSignal.timeout(15000),
    })

    if (!response.ok) {
      const error = new Error(`Brevo rejected the OTP email with HTTP ${response.status}.`)
      error.code = 'BREVO_API_ERROR'
      error.responseCode = response.status
      throw error
    }
    return
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  })

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    text,
  })
}
