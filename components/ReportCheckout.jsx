'use client'
import { useEffect, useRef, useState } from 'react'
import BirthFields from './BirthFields'
import { emptyBirth } from '@/lib/birth-example'

const sample = '/api/bazi-report/sample-pdf'

export default function ReportCheckout({ input, initialConfigured }) {
  const [configured, setConfigured] = useState(initialConfigured)
  const [form, setForm] = useState(emptyBirth)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const attempt = useRef(null)
  const fields = input || form
  useEffect(() => {
    if (typeof initialConfigured === 'boolean') return
    const abort = new AbortController()
    fetch('/api/bazi-report/checkout', { cache: 'no-store', signal: abort.signal })
      .then(res => res.json()).then(body => setConfigured(body.configured === true))
      .catch(() => { if (!abort.signal.aborted) setConfigured(false) })
    return () => abort.abort()
  }, [initialConfigured])
  function patch(update) { setForm(prev => ({ ...prev, ...update })); setError('') }
  async function checkout(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    const signature = JSON.stringify(fields)
    if (attempt.current?.signature !== signature) attempt.current = { id: crypto.randomUUID(), signature }
    try {
      const response = await fetch('/api/bazi-report/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: fields, order: attempt.current.id }),
      })
      const result = await response.json()
      if (!response.ok) {
        if (result.configured === false) setConfigured(false)
        throw new Error(result.error || 'Checkout is unavailable. Please try again.')
      }
      window.location.assign(result.url)
    } catch (e) { setError(e.message); setBusy(false) }
  }
  return <section className="report-checkout calculator" aria-label="Personal printable report">
    <span className="kicker">Printable edition</span>
    <h2>Personal BaZi &amp; 2027 Fire Goat PDF</h2>
    <p><strong>$9.99 one-time</strong> · No subscription · Instant multi-page vector PDF download after payment.</p>
    {configured === true ? <form onSubmit={checkout}>
      {!input && <BirthFields form={form} patch={patch} />}
      {(fields.unknown || !fields.gender) && <p>A known birth time and luck-direction input are needed for the eight-decade timeline. {fields.unknown && 'An unknown time also omits the hour pillar.'}</p>}
      <p>Veil uses your chart settings to prepare this report. Stripe processes the payment and holds an encrypted order record.</p>
      <button className="gold" type="submit" disabled={busy}>{busy ? 'Opening Stripe…' : 'Continue to Stripe · $9.99'}</button>
    </form> : <p role="status">{configured === false ? 'Personal checkout is currently unavailable. You can download the complete sample free.' : 'Checking checkout availability…'}</p>}
    {error && <p role="alert">{error}</p>}
    <p><a href={sample} download>Download the free sample PDF</a>{input && <> · <a href="/2027-bazi-report">Read the full sample online</a></>}</p>
  </section>
}
