import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { getOtpEmailConfigurationError, sendOtpEmail } from '../src/utils/otpEmail.js'

const originalEnv = {
  OTP_EMAIL_PROVIDER: process.env.OTP_EMAIL_PROVIDER,
  BREVO_API_KEY: process.env.BREVO_API_KEY,
  BREVO_FROM: process.env.BREVO_FROM,
}
const originalFetch = globalThis.fetch

afterEach(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
  globalThis.fetch = originalFetch
})

test('Brevo configuration requires an API key and verified sender', () => {
  process.env.OTP_EMAIL_PROVIDER = 'brevo'
  delete process.env.BREVO_API_KEY
  delete process.env.BREVO_FROM

  assert.match(getOtpEmailConfigurationError(), /BREVO_API_KEY and BREVO_FROM/)
})

test('Brevo OTP email is sent over HTTPS with the configured sender', async () => {
  process.env.OTP_EMAIL_PROVIDER = 'brevo'
  process.env.BREVO_API_KEY = 'test-api-key'
  process.env.BREVO_FROM = 'verified@example.com'
  let request
  globalThis.fetch = async (url, options) => {
    request = { url, options }
    return { ok: true, status: 201 }
  }

  await sendOtpEmail({ to: 'admin@example.com', code: '123456' })

  assert.equal(request.url, 'https://api.brevo.com/v3/smtp/email')
  assert.equal(request.options.headers['api-key'], 'test-api-key')
  assert.deepEqual(JSON.parse(request.options.body), {
    sender: { name: 'webWithService', email: 'verified@example.com' },
    to: [{ email: 'admin@example.com' }],
    subject: 'Your webWithService admin sign-in code',
    textContent: 'Your webWithService admin sign-in code is 123456. It expires in 10 minutes and can only be used once.',
  })
})

test('Brevo API errors preserve the HTTP response status for safe logging', async () => {
  process.env.OTP_EMAIL_PROVIDER = 'brevo'
  process.env.BREVO_API_KEY = 'test-api-key'
  process.env.BREVO_FROM = 'verified@example.com'
  globalThis.fetch = async () => ({ ok: false, status: 401 })

  await assert.rejects(sendOtpEmail({ to: 'admin@example.com', code: '123456' }), (error) => {
    assert.equal(error.code, 'BREVO_API_ERROR')
    assert.equal(error.responseCode, 401)
    return true
  })
})
