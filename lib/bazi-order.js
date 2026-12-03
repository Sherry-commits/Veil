import { createCipheriv, createDecipheriv, createHmac, randomUUID } from 'node:crypto'
import { calculateBazi } from './bazi.js'
import { createReportPdf } from './bazi-pdf.js'

const app = 'veilsame.com'
const sku = 'bazi-2027-pdf'
const stripe = 'https://api.stripe.com/v1/checkout/sessions'
const configuredError = () => json({ configured: false, error: 'Personal checkout is currently unavailable. The complete sample is free.' }, 503)
const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })

// Only keep fields that contribute to the projection. Never trust a client-supplied chart.
function chartInput(body) {
  const allowed = ['date', 'time', 'unknown', 'gender', 'longitude', 'zone', 'solar', 'dayBoundary']
  const input = {}
  for (const key of allowed) {
    const value = body[key]
    if (value == null) continue
    if (!['string', 'boolean', 'number'].includes(typeof value) || String(value).length > 64)
      throw new Error('Check the birth settings before continuing.')
    if (['unknown', 'solar'].includes(key) && typeof value !== 'boolean')
      throw new Error('Choose valid birth-time options.')
    input[key] = value
  }
  calculateBazi(input)
  return input
}

// Each distinct order and payload receives distinct key material. A retry of the
// same request reproduces the same Stripe parameters for its idempotency key.
function seal(input, order, secret) {
  const data = JSON.stringify(input)
  const material = createHmac('sha512', secret).update('report-v1|' + order + '|' + data).digest()
  const key = material.subarray(0, 32)
  const iv = material.subarray(32, 44)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([cipher.update(data, 'utf8'), cipher.final()])
  return { token: key.toString('base64url'), chart: Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64url') }
}

function unseal(chart, token) {
  const record = Buffer.from(chart, 'base64url')
  const cipher = createDecipheriv('aes-256-gcm', Buffer.from(token, 'base64url'), record.subarray(0, 12))
  cipher.setAuthTag(record.subarray(12, 28))
  return JSON.parse(Buffer.concat([cipher.update(record.subarray(28)), cipher.final()]).toString('utf8'))
}

export function checkoutStatus(secret = process.env.STRIPE_SECRET_KEY) {
  return json({ configured: Boolean(secret) })
}

export async function createCheckout(request, secret = process.env.STRIPE_SECRET_KEY, transport = fetch) {
  if (!secret) return configuredError()
  let input, order
  try {
    const body = await request.json()
    input = chartInput(body.input)
    order = body.order || randomUUID()
    if (!/^[a-zA-Z0-9-]{16,64}$/.test(order)) throw new Error('Invalid order reference.')
  } catch (error) {
    return json({ error: error.message || 'Invalid birth settings.' }, 400)
  }
  const { chart, token } = seal(input, order, secret)
  if (chart.length > 500) return json({ error: 'Birth settings exceed the order size limit.' }, 400)
  const params = new URLSearchParams({
    mode: 'payment',
    'payment_method_types[0]': 'card',
    'adaptive_pricing[enabled]': 'false',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': '999',
    'line_items[0][price_data][product_data][name]': 'Personal BaZi & 2027 Fire Goat Printable PDF',
    'metadata[app]': app,
    'metadata[sku]': sku,
    'metadata[chart_v1]': chart,
    success_url: 'https://' + app + '/2027-bazi-report/receipt?session_id={CHECKOUT_SESSION_ID}#' + token,
    cancel_url: 'https://' + app + '/2027-bazi-report#order',
  })
  try {
    const response = await transport(stripe, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + secret, 'Idempotency-Key': sku + '-' + order },
      body: params,
      cache: 'no-store',
    })
    if (!response.ok) throw new Error()
    const session = await response.json()
    if (new URL(session.url).origin !== 'https://checkout.stripe.com') throw new Error()
    return json({ configured: true, url: session.url })
  } catch {
    return json({ configured: true, error: 'Stripe checkout is temporarily unavailable. Please try again.' }, 502)
  }
}

export function pdfResponse(bytes, sample = false) {
  return new Response(bytes, { headers: {
    'Content-Type': 'application/pdf',
    'Content-Disposition': 'attachment; filename="veilsame-2027-' + (sample ? 'sample' : 'personal') + '.pdf"',
    'Cache-Control': sample ? 'public, max-age=3600' : 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
  } })
}

export async function downloadReport(request, secret = process.env.STRIPE_SECRET_KEY, transport = fetch) {
  if (!secret) return configuredError()
  let id, token
  try {
    const body = await request.json()
    id = body.session_id
    token = body.token
    if (!/^cs_(test_|live_)?[a-zA-Z0-9]{1,220}$/.test(id) || !/^[a-zA-Z0-9_-]{43}$/.test(token))
      throw new Error()
  } catch {
    return json({ error: 'Open your complete private return link to download.' }, 400)
  }
  let session
  try {
    const response = await transport(stripe + '/' + id, { headers: { Authorization: 'Bearer ' + secret }, cache: 'no-store' })
    if (response.status === 404) return json({ error: 'Order not found.' }, 404)
    if (!response.ok) throw new Error()
    session = await response.json()
  } catch {
    return json({ error: 'Payment verification is temporarily unavailable. Please try again.' }, 502)
  }
  if (session.id !== id || session.mode !== 'payment' || session.payment_status !== 'paid' ||
      session.amount_total !== 999 || session.currency !== 'usd' || session.metadata?.app !== app || session.metadata?.sku !== sku)
    return json({ error: 'A completed $9.99 payment for this report is required.' }, 403)
  let input
  try {
    input = unseal(session.metadata.chart_v1, token)
  } catch {
    return json({ error: 'The order and private return link do not match.' }, 403)
  }
  return pdfResponse(await createReportPdf(calculateBazi(input)))
}
