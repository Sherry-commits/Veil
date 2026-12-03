'use client'
import { useRef, useState } from 'react'
import { calculateBazi } from '@/lib/bazi'
import { cities } from '@/lib/cities'
import { masters } from '@/lib/almanac'
import { downloadCard } from './StoryCard'

const colors = ['#8bb293', '#dc8971', '#d1ad69', '#bdbbc4', '#759ebc']
const example = {
  date: '1998-12-13',
  time: '12:00',
  unknown: false,
  gender: 'female',
  city: 'Beijing',
  manual: false,
  zone: 'Asia/Shanghai',
  longitude: '116.39',
  solar: true,
}
function Results({ chart }) {
  const { pillars, master, balance, luck, forecast, audit } = chart
  const a = masters[master.index]
  const [shareError, setShareError] = useState('')
  const extreme = (fn) =>
    balance
      .filter((c) => c.units === fn(...balance.map((x) => x.units)))
      .map((c) => c.element)
      .join(' & ')
  return (
    <section className="results" id="chart" aria-label="Calculated birth chart">
      <div className="result-title">
        <span className="seal">{master.glyph}</span>
        <div>
          <span className="kicker">
            Your Day Master · {master.name} · {master.polarity} {master.element}
          </span>
          <h2>{a.name}</h2>
          <p>{a.description}</p>
        </div>
      </div>
      {!chart.unknown && (
        <div className="clock-strip">
          <span>
            Birth clock <b>{audit.clock.slice(11, 16)}</b>
          </span>
          <span>
            True solar time <b>{audit.apparent.slice(11, 16)}</b>
          </span>
          <span>{audit.zone}</span>
        </div>
      )}
      <h3>{chart.unknown ? 'Three' : 'Four'} Pillars of Destiny</h3>
      {chart.unknown && (
        <p>
          Year, month and day use a local noon reference. On a solar-term
          boundary, the actual birth hour can change the year or month pillar.
          The hour and luck timeline are omitted.
        </p>
      )}
      <div className="pillar-grid">
        {Object.entries(pillars)
          .filter(([, p]) => p)
          .map(([key, p]) => (
            <article key={key}>
              <span className="kicker">{key}</span>
              <strong>{p.pair}</strong>
              <b>
                {p.stem.name} {p.branch.name}
              </b>
              <p>
                {p.stem.polarity} {p.stem.element}
                <br />
                {p.branch.animal} · {p.branch.polarity} {p.branch.element}
              </p>
              <small>{key === 'day' ? '日主 · Day Master' : p.god}</small>
              <details>
                <summary>Pillar details</summary>
                <p>Na Yin · {p.naYin}</p>
                <p>Hidden stems</p>
                {p.hidden.map((s) => (
                  <p key={s.glyph}>
                    {s.glyph} {s.name} · {s.god}
                  </p>
                ))}
              </details>
            </article>
          ))}
      </div>
      <h3>Five Elements balance</h3>
      <p>
        Strongest by weight: {extreme(Math.max)}. Lowest by weight:{' '}
        {extreme(Math.min)}.
      </p>
      <div className="bars">
        {balance.map(({ element, percent, visible }, i) => (
          <div key={element}>
            <b>{element}</b>
            <span className="track">
              <i style={{ width: percent + '%', background: colors[i] }} />
            </span>
            <span>{percent}%</span>
            <small>{visible} visible</small>
          </div>
        ))}
      </div>
      <details>
        <summary>How the elements are counted</summary>
        <p>
          Visible counts give one point to each stem and branch. For the
          weighted bars, each visible stem keeps its point. Each branch
          distributes one point among its hidden stems in listed order: 100%,
          70/30%, or 60/30/10%. Percentages are rounded to one decimal. These
          weights are an interpretive convention.
        </p>
      </details>
      <h3>Ten-year Luck Pillars</h3>
      {luck ? (
        <>
          <p>
            {luck.forward ? 'Forward' : 'Reverse'} sequence · begins{' '}
            {luck.years} years, {luck.months} months and {luck.days} days after
            birth.
          </p>
          <div className="timeline">
            {luck.decades.map((d) => (
              <div key={d.start}>
                <strong>{d.pair}</strong>
                <small>
                  {d.start}–{d.end}
                </small>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p>
          Enter a known birth time and choose a gender for the traditional luck
          sequence.
        </p>
      )}
      <div className="forecast-box">
        <span className="kicker">Personal blueprint · Preview</span>
        <h3>2027 Fire Goat · 丁未</h3>
        <p>
          For {master.name}, Ding 丁 (Yin Fire) is {forecast.fire}. The Goat’s
          principal hidden stem, Ji 己 (Yin Earth), is {forecast.earth}.
        </p>
        <p>{a.theme}</p>
        <p>
          At Lichun on February 4 the solar year turns. Lunar New Year follows
          on February 6 (UTC+8). In the traditional seasonal cycle, spring Wood
          feeds Fire, summer brings Fire to its height, and autumn Metal and
          winter Water invite a review of what took shape.
        </p>
        <details>
          <summary>
            Full Printable 2027 Blueprint ($6.99 one-time) — Launching Soon
          </summary>
          <p>
            The planned printable edition will include seasonal reflection
            pages. The personal preview above is free. Orders are closed until
            launch.
          </p>
        </details>
      </div>
      <details>
        <summary>Calculation methodology &amp; audit</summary>
        <p>
          {chart.unknown ? 'Noon reference' : 'Birth clock'} · {audit.clock}
          <br />
          Time zone · {audit.zone} (UTC offset {audit.offset} min)
          <br />
          Birth instant{chart.unknown ? ' (reference)' : ''} · {audit.instant}
          <br />
          Longitude · {audit.longitude}° · Standard meridian{' '}
          {audit.standard / 4}°<br />
          Longitude correction · {audit.longitudeMinutes.toFixed(2)} min
          <br />
          Equation of time · {audit.eot.toFixed(2)} min
          <br />
          Civil-to-standard correction · {audit.standard - audit.offset} min
          <br />
          True solar time · {audit.apparent} ({audit.adjustment.toFixed(2)} min)
          <br />
          Day and hour clock · {audit.solar
            ? 'True solar time'
            : 'Civil time'}{' '}
          (midnight day boundary)
        </p>
        <p>
          Year and month use the birth instant against the solar terms in the
          UTC+8 ephemeris. Lichun begins the BaZi year.{' '}
          {audit.repeated
            ? 'This clock time occurred twice. The earlier occurrence was used.'
            : ''}
        </p>
      </details>
      <div className="share">
        <div>
          <h3>Your story card</h3>
          <p>Only your Day Master and elemental aura appear on the image.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            downloadCard(master, a.name, balance, colors).catch((e) =>
              setShareError(e.message),
            )
          }
        >
          Download 1080×1920 Story Card
        </button>
      </div>
      {shareError && <p role="alert">{shareError}</p>}
    </section>
  )
}
export default function Calculator() {
  const [form, setForm] = useState({
    ...example,
    date: '',
    gender: '',
    time: '',
  })
  const [chart, setChart] = useState(null)
  const [error, setError] = useState('')
  const target = useRef(null)
  function patch(changes) {
    setForm({ ...form, ...changes })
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
          <span className="kicker">四柱 · Chart studio</span>
          <h2>Veil BaZi Calculator</h2>
        </div>
        <button
          type="button"
          className="example"
          onClick={() => {
            setForm(example)
            run(example)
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
        <div className="fields">
          <label>
            Birth date
            <input
              type="date"
              required
              min="1900-01-01"
              max="2100-12-31"
              value={form.date}
              onChange={(e) => patch({ date: e.target.value })}
            />
          </label>
          <label>
            Birth time
            <input
              type="time"
              required={!form.unknown}
              disabled={form.unknown}
              value={form.time}
              onChange={(e) => patch({ time: e.target.value })}
            />
          </label>
          <label>
            Birth city
            <select
              value={form.city}
              onChange={(e) => {
                const c = cities.find((c) => c.name === e.target.value)
                patch({
                  city: c.name,
                  zone: c.zone,
                  longitude: String(c.longitude),
                  manual: false,
                  solar: true,
                })
              }}
            >
              {cities.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>
            Gender <small>· Luck direction only</small>
            <select
              value={form.gender}
              onChange={(e) => patch({ gender: e.target.value })}
            >
              <option value="">Optional</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </label>
        </div>
        <div className="options">
          {[
            ['unknown', 'Unknown birth time'],
            ['solar', 'Use True Solar Time'],
            ['manual', 'Override location'],
          ].map(([key, title]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={form[key]}
                onChange={(e) => {
                  const c = cities.find((c) => c.name === form.city)
                  patch(
                    key === 'manual' && !e.target.checked
                      ? {
                          manual: false,
                          zone: c.zone,
                          longitude: String(c.longitude),
                        }
                      : { [key]: e.target.checked },
                  )
                }}
              />
              {title}
            </label>
          ))}
        </div>
        {form.manual && (
          <div className="fields overrides">
            <label>
              IANA time zone
              <input
                required
                value={form.zone}
                onChange={(e) => patch({ zone: e.target.value })}
              />
            </label>
            <label>
              Longitude (east positive)
              <input
                type="number"
                step="any"
                required
                min="-180"
                max="180"
                value={form.longitude}
                onChange={(e) => patch({ longitude: e.target.value })}
              />
            </label>
          </div>
        )}
        <div className="form-end">
          <button className="gold" type="submit">
            Calculate my chart
          </button>
          <small>Private by design · Calculated on this device</small>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>
      <div ref={target} tabIndex={-1} className="result-anchor">
        {chart && <Results chart={chart} />}
      </div>
    </section>
  )
}
