'use client'
import { useEffect, useRef, useState } from 'react'

export default function Receipt() {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const started = useRef(false)
  async function download() {
    const session_id = new URLSearchParams(location.search).get('session_id')
    const token = location.hash.slice(1)
    if (!session_id || !token) { setStatus('Open the full private link from your Stripe checkout.'); return }
    setBusy(true)
    setStatus('Verifying your order…')
    try {
      const response = await fetch('/api/bazi-report/download', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id, token }),
      })
      if (!response.ok) throw new Error((await response.json()).error)
      const url = URL.createObjectURL(await response.blob())
      const link = document.createElement('a')
      link.href = url
      link.download = 'veilsame-2027-personal.pdf'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
      setStatus('Your PDF is ready. Save this private page link to download it again.')
    } catch (e) { setStatus(e.message || 'Download unavailable. Please try again.') }
    finally { setBusy(false) }
  }
  useEffect(() => { if (!started.current) { started.current = true; download() } }, [])
  return <main className="almanac content-width report-page"><section className="report-intro">
    <span className="kicker">Personal edition</span><h1>Your 2027 report</h1>
    <p role="status">{status}</p><button className="gold" disabled={busy} onClick={download}>Download personal PDF</button>
  </section></main>
}
