export const colors = ['#8bb293', '#dc8971', '#d1ad69', '#bdbbc4', '#759ebc']
const signed = (number) => (number > 0 ? '+' : '') + number.toFixed(2)

function Character({ item }) {
  return (
    <div className="character">
      <b>
        {item.polarity} {item.element}
        {item.animal && ' · ' + item.animal}
      </b>
      <i>{item.pinyin}</i>
      <span title={item.name + ' in Chinese'}>{item.glyph}</span>
    </div>
  )
}

export function Pillars({ chart }) {
  return (
    <>
      <h3>
        {chart.unknown ? 'Three known pillars' : 'Four Pillars of Destiny'}
      </h3>
      <p>{chart.lunarDate} · UTC+8 lunar calendar</p>
      {chart.unknown && (
        <p>
          Without a birth hour we use local noon. On a solar-term transition the
          year or month can change. The hour pillar, its hidden stems and the
          luck timeline are omitted.
        </p>
      )}
      <div className="pillar-grid">
        {Object.entries(chart.pillars)
          .filter(([, p]) => p)
          .map(([key, p]) => (
            <article key={key}>
              <h4 className="kicker">{key} pillar</h4>
              <Character item={p.stem} />
              <Character item={p.branch} />
              <p>{key === 'day' ? 'Day Master' : p.god}</p>
              <small>Na Yin</small>
              <p>{p.naYin}</p>
              <small>Hidden stems &amp; Ten Gods</small>
              {p.hidden.map((s) => (
                <div className="hidden-stem" key={s.glyph}>
                  <Character item={s} />
                  <small>{s.god}</small>
                </div>
              ))}
            </article>
          ))}
      </div>
    </>
  )
}

export function Audit({ chart }) {
  const a = chart.audit
  return (
    <section className="audit">
      <h3>Time correction audit</h3>
      <dl>
        {[
          [chart.unknown ? 'Noon reference' : 'Local birth clock', a.clock],
          ['Time zone', a.zone + ' · UTC offset ' + a.offset + ' min'],
          ['Birth instant', a.instant],
          [
            'DST / civil-to-standard correction',
            a.standard - a.offset + ' min',
          ],
          [
            'Birth longitude',
            a.longitude + '° · standard meridian ' + a.standard / 4 + '°',
          ],
          ['Longitude correction', signed(a.longitudeMinutes) + ' min'],
          ['Equation of Time', signed(a.eot) + ' min'],
          [
            'True Solar Time',
            a.apparent + ' · net ' + signed(a.adjustment) + ' min',
          ],
          [
            'Pillar clock',
            (a.solar ? 'True solar time' : 'Civil time') +
              ' · day changes at ' +
              a.dayBoundary,
          ],
        ].map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>
        Calendar engine: lunar-javascript 1.7.8. The birth instant sets the year
        at Lichun and the month at its opening Jie solar term in the UTC+8
        ephemeris. The selected local clock sets the day and hour. Choose 23:00
        to advance the day at the start of Rat hour, or midnight to keep the
        midnight boundary. The library uses the same Rat-hour stem under both
        settings.
      </p>
      {a.repeated && (
        <p>This local time occurred twice. The earlier instant was used.</p>
      )}
    </section>
  )
}

export function Elements({ chart }) {
  const s = chart.strength
  return (
    <>
      <h3>Five Elements &amp; Useful God</h3>
      <div className="bars">
        {chart.balance.map(({ element, percent, visible }, i) => (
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
      <p>
        Each visible stem carries one point. Each branch distributes one point
        among its hidden stems in order, using 100%, 70/30% or 60/30/10%.
        Visible counts list the outer characters separately.
      </p>
      <h4>
        {s.level} {chart.master.element} Day Master
      </h4>
      <p>
        <b>Useful element</b> · {s.useful}
        <br />
        <b>Favorable</b> · {s.favorable.join(', ')}
        <br />
        <b>Unfavorable</b> · {s.unfavorable.join(', ') || 'None singled out'}
      </p>
      {s.reasoning.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </>
  )
}

export function Luck({ chart }) {
  const luck = chart.luck
  return (
    <>
      <h3>10-Year Luck Pillars</h3>
      {luck ? (
        <>
          <p>
            {luck.forward ? 'Forward' : 'Reverse'} sequence · Luck start age:{' '}
            {luck.years} yr {luck.months} mo {luck.days} d.
          </p>
          <div className="timeline">
            {luck.decades.map((d) => (
              <div key={d.start}>
                <h4>
                  {d.start}–{d.end}
                </h4>
                <Character item={d.stem} />
                <Character item={d.branch} />
                <small>Starts at {d.age}</small>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p>
          A known birth hour and a luck direction input are needed to date the
          eight decades.
        </p>
      )}
    </>
  )
}

export function Annual({ chart, months = true }) {
  const f = chart.forecast
  return (
    <>
      <h3>2027 Fire Goat</h3>
      <p>
        For this {chart.master.polarity} {chart.master.element} Day Master, Yin
        Fire is {f.fire}. The Goat’s main hidden stem, Yin Earth, is {f.earth}.
      </p>
      {f.interactions.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <p>{f.luck}</p>
      {months && (
        <>
          <h4>Twelve solar-term months</h4>
          <p>
            Dates follow the UTC+8 solar-term calendar. Each interval starts at
            the named solar term and ends at the next boundary, exclusive.
          </p>
          <div className="month-list">
            {f.months.map((m) => (
              <article key={m.start}>
                <small>
                  {m.start} – {m.end}
                </small>
                <h4>
                  {m.name} · {m.pillar.branch.animal}
                </h4>
                <p>{m.reading}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  )
}

export function Reflection({ title, entry }) {
  return (
    <section>
      <h3>{title}</h3>
      <dl className="reading-lines">
        <dt>Chart evidence</dt>
        <dd>{entry.evidence}</dd>
        <dt>Interpretation</dt>
        <dd>{entry.interpretation}</dd>
        <dt>Reflection</dt>
        <dd>{entry.prompt}</dd>
      </dl>
    </section>
  )
}
