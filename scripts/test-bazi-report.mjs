import assert from 'node:assert/strict'
import { PDFDocument } from 'pdf-lib'
import { calculateBazi } from '../lib/bazi.js'
import { exampleBirth } from '../lib/birth-example.js'
import { reportSections } from '../lib/bazi-report.js'
import { createReportPdf } from '../lib/bazi-pdf.js'
import { checkoutStatus, createCheckout, downloadReport } from '../lib/bazi-order.js'

const input = { ...exampleBirth }
const chart = calculateBazi(input)
const sections = reportSections(chart)
assert.equal(sections.length, 10)
assert.equal(sections.find(s => s.id === 'months').items.length, 12)
assert.equal(sections.find(s => s.id === 'luck').items.length, 9)
const sample = await createReportPdf(chart, true)
assert.equal(Buffer.from(sample).subarray(0, 4).toString(), '%PDF')
const parsed = await PDFDocument.load(sample)
assert.ok(parsed.getPageCount() >= 10)
assert.match(parsed.getTitle(), /Complete sample/)
assert.deepEqual(await createReportPdf(chart, true), sample)

const secret = 'fixture-secret-no-network'
const key = 'a-test-report-order-314159'
const sessionId = 'cs_test_123456789'
const request = body => new Request('https://veilsame.com/api/bazi-report/', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
})
const noCall = () => { throw new Error('Unexpected network call') }
const closed = await createCheckout(request({ input }), '', noCall)
assert.equal(closed.status, 503)
assert.equal((await closed.json()).configured, false)
assert.equal((await checkoutStatus('').json()).configured, false)
assert.equal((await createCheckout(request({ input: { ...input, date: 'broken' } }), secret, noCall)).status, 400)

let session, token, creation
const mockCreate = async (url, options) => {
  assert.equal(url, 'https://api.stripe.com/v1/checkout/sessions')
  assert.equal(options.method, 'POST')
  assert.equal(options.headers.Authorization, 'Bearer ' + secret)
  assert.ok(options.headers['Idempotency-Key'].includes(key))
  const params = options.body
  const get = key => params.get(key)
  assert.equal(get('line_items[0][price_data][unit_amount]'), '999')
  assert.equal(get('line_items[0][price_data][currency]'), 'usd')
  assert.equal(get('line_items[0][quantity]'), '1')
  assert.equal(get('metadata[app]'), 'veilsame.com')
  assert.equal(get('metadata[sku]'), 'bazi-2027-pdf')
  assert.equal(get('mode'), 'payment')
  const success = new URL(get('success_url'))
  assert.equal(success.searchParams.get('session_id'), '{CHECKOUT_SESSION_ID}')
  assert.equal(success.origin, 'https://veilsame.com')
  token = success.hash.slice(1)
  session = { id: sessionId, mode: 'payment', amount_total: 999, currency: 'usd', payment_status: 'paid',
    metadata: { app: get('metadata[app]'), sku: get('metadata[sku]'), chart_v1: get('metadata[chart_v1]') } }
  assert.ok(!params.toString().includes(input.date))
  if (creation) assert.equal(params.toString(), creation)
  creation = params.toString()
  return Response.json({ url: 'https://checkout.stripe.com/c/pay/' + sessionId })
}
for (let i = 0; i < 2; i++) {
  const res = await createCheckout(request({ input, order: key }), secret, mockCreate)
  assert.equal(res.status, 200)
  assert.equal((await res.json()).url, 'https://checkout.stripe.com/c/pay/' + sessionId)
}
const download = (record, provided = token, extra = {}) =>
  downloadReport(request({ session_id: sessionId, token: provided, ...extra }), secret, async (url, options) => {
    assert.equal(url, 'https://api.stripe.com/v1/checkout/sessions/' + sessionId)
    assert.equal(options.headers.Authorization, 'Bearer ' + secret)
    return Response.json(record)
  })
for (const change of [{ payment_status: 'unpaid' }, { mode: 'subscription' }, { currency: 'eur' },
  { amount_total: 599 }, { id: 'cs_test_different' }, { metadata: { ...session.metadata, app: 'wrong' } },
  { metadata: { ...session.metadata, sku: 'wrong' } }, { metadata: { ...session.metadata, chart_v1: 'altered' } }]) {
  assert.equal((await download({ ...session, ...change })).status, 403)
}
assert.equal((await download(session, 'x'.repeat(43))).status, 403)
const paid = await download(session, token, { input: { ...input, date: '2001-01-01' } })
assert.equal(paid.status, 200)
assert.equal(paid.headers.get('content-type'), 'application/pdf')
assert.equal(paid.headers.get('cache-control'), 'private, no-store')
assert.deepEqual(new Uint8Array(await paid.arrayBuffer()), await createReportPdf(chart))
const partial = await PDFDocument.load(await createReportPdf(calculateBazi({ ...input, unknown: true })))
assert.ok(partial.getPageCount() >= 10)
console.log('Passed ten report sections, twelve months, eight decades, deterministic multipage PDF, partial birth data, checkout availability and validation, idempotent mocked checkout, closed/open payment verification, passed order binding and personalized download. No real charges.')
