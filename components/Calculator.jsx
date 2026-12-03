'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { calculateBazi } from '@/lib/bazi'
import { masters } from '@/lib/almanac'
import { emptyBirth, exampleBirth } from '@/lib/birth-example'
import { downloadCard } from './StoryCard'
import {
  Annual,
  Audit,
  Elements,
  Luck,
  Pillars,
  Reflection,
  colors,
} from './ChartReading'
import BirthFields from './BirthFields'
import ReportCheckout from './ReportCheckout'

const tabs = [
  'Overview & Pillars',
  'Five Elements & Useful God',
  'Career & Wealth',
  'Relationships',
  '10-Year Luck Pillars',
  '2027 Fire Goat',
]
function Results({ chart, input }) {
  const [tab, setTab] = useState(0)
  const [error, setError] = useState('')
  const a = masters[chart.master.index]
  function selectWithKey(e, index) {
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setTab(next)
    document.getElementById('reading-tab-' + next)?.focus()
  }
  return (
    <section className="results" id="chart">
      <div className="result-title">
        <span className="seal">{chart.master.glyph}</span>
        <div>
          <span className="kicker">
            Your Day Master · {chart.master.polarity} {chart.master.element}
          </span>
          <h2>{a.name}</h2>
          <p>{a.description}</p>
        </div>
      </div>
      <div className="reading-tabs" role="tablist" aria-label="Chart readings">
        {tabs.map((label, i) => (
          <button
            type="button"
            role="tab"
            key={label}
            id={'reading-tab-' + i}
            aria-selected={tab === i}
            aria-controls="reading-panel"
            tabIndex={tab === i ? 0 : -1}
            onKeyDown={(e) => selectWithKey(e, i)}
            onClick={() => setTab(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="reading-panel"
        aria-labelledby={'reading-tab-' + tab}
        tabIndex={0}
      >
        {tab === 0 && (
          <>
            <Pillars chart={chart} />
            <Audit chart={chart} />
            <div className="share">
              <div>
                <h3>Your story card</h3>
                <p>Share your Day Master and elemental balance.</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadCard(
                    chart.master,
                    a.name,
                    chart.balance,
                    colors,
                  ).catch((e) => setError(e.message))
                }
              >
                Download story card
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
          </>
        )}
        {tab === 1 && <Elements chart={chart} />}
        {tab === 2 && (
          <>
            <Reflection title="Career" entry={chart.life.career} />
            <Reflection title="Wealth" entry={chart.life.wealth} />
          </>
        )}
        {tab === 3 && (
          <>
            <Reflection
              title="Relationships"
              entry={chart.life.relationships}
            />
            <Link href="/bazi-compatibility">Compare two birth charts</Link>
          </>
        )}
        {tab === 4 && <Luck chart={chart} />}
        {tab === 5 && <Annual chart={chart} />}
      </div>
      <ReportCheckout input={input} />
    </section>
  )
}

export default function Calculator() {
  const [form, setForm] = useState(emptyBirth)
  const [chart, setChart] = useState(null)
  const [error, setError] = useState('')
  const target = useRef(null)
  function patch(changes) {
    setForm((previous) => ({ ...previous, ...changes }))
    setChart(null)
    setError('')
  }
  function run(values) {
    try {
      setChart(calculateBazi(values))
      setError('')
      requestAnimationFrame(() => {
        target.current?.focus({ preventScroll: true })
        target.current?.scrollIntoView({ block: 'start' })
      })
    } catch (e) {
      setChart(null)
      setError(e.message)
    }
  }
  return (
    <section className="calculator" id="calculator">
      <div className="form-head">
        <div>
          <span className="kicker">Chart Studio</span>
          <h2>Veil BaZi Calculator</h2>
        </div>
        <button
          type="button"
          className="example"
          onClick={() => {
            setForm(exampleBirth)
            run(exampleBirth)
          }}
        >
          Load Example Chart
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run(form)
        }}
      >
        <BirthFields form={form} patch={patch} />
        <div className="form-end">
          <button className="gold">Calculate my chart</button>
          <small>Free chart · Calculated on this device</small>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>
      <div ref={target} tabIndex={-1} className="result-anchor">
        {chart && <Results chart={chart} input={form} />}
      </div>
    </section>
  )
}
