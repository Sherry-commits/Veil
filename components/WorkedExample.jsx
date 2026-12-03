import { calculateBazi } from '@/lib/bazi'
import { exampleBirth } from '@/lib/birth-example'
import { Annual, Audit, Elements, Luck, Pillars } from './ChartReading'

const hourLabel = (chart) =>
  chart.pillars.hour.stem.polarity +
  ' ' +
  chart.pillars.hour.stem.element +
  ' ' +
  chart.pillars.hour.branch.animal

function MissingElement() {
  const birth = { ...exampleBirth, date: '1997-01-06', gender: 'male' }
  const chart = calculateBazi(birth)
  const missing = chart.balance
    .filter((e) => e.units === 0)
    .map((e) => e.element)
  return (
    <section>
      <h3>Does a missing element become the Useful God?</h3>
      <p>
        For this Beijing birth ({birth.date}, noon), {missing.join(' and ')} has
        zero weight even after counting the hidden stems. The model selects{' '}
        {chart.strength.useful} as the useful element.
      </p>
      <Pillars chart={chart} />
      <Elements chart={chart} />
    </section>
  )
}

export default function WorkedExample({ edition }) {
  const chart = calculateBazi(exampleBirth)
  const edge = { ...exampleBirth, time: '11:05' }
  const civil = calculateBazi({ ...edge, solar: false })
  const solar = calculateBazi(edge)
  const lateBirth = { ...exampleBirth, time: '23:30', solar: false }
  const midnight = calculateBazi(lateBirth).pillars.day
  const earlyZi = calculateBazi({ ...lateBirth, dayBoundary: '23:00' }).pillars.day
  return (
    <section className="reference worked" id="worked-example">
      <span className="kicker ruled">Worked example</span>
      <h2>A winter noon in Beijing</h2>
      <p>
        13 December 1998 · 12:00 local time · Female luck sequence. Follow the
        clock correction, then read the chart from year to hour.
      </p>
      <Audit chart={chart} />
      <Pillars chart={chart} />
      <Luck chart={chart} />
      <h3>Crossing an hour boundary</h3>
      <p>
        Move the same birth to 11:05. The civil clock gives {hourLabel(civil)}.
        At {solar.audit.apparent.slice(11, 16)} true solar time, the hour
        becomes {hourLabel(solar)}. Without a recorded time, the calculator
        omits the hour, its hidden stems and the timed luck sequence. A local
        noon reference also leaves uncertainty on dates when a solar term
        changes.
      </p>
      <h3>What changes at 23:00?</h3>
      <p>With the civil clock selected, a 23:30 birth on the same date has a {midnight.stem.polarity} {midnight.stem.element} {midnight.branch.animal} day under the midnight convention. Under the 23:00 convention the day advances to {earlyZi.stem.polarity} {earlyZi.stem.element} {earlyZi.branch.animal}. Both use the Rat hour. The Day Master changes, so the calculator also recomputes the Ten Gods and balancing elements.</p>
      {edition === 'elements' && <MissingElement />}
      {edition === 'forecast' && (
        <>
          <h2>One Day Master, two Fire Goat forecasts</h2>
          <p>
            Both people have a Yang Wood Day Master and were born in Beijing at
            noon. Compare which natal branches meet the annual Goat and which
            decade each person occupies.
          </p>
          <div className="compare-grid">
            {[exampleBirth, { ...exampleBirth, date: '1998-01-07' }].map(
              (birth, i) => (
                <article key={birth.date}>
                  <span className="kicker">{birth.date} · Beijing</span>
                  <h4>
                    {i === 0 ? 'A winter Horse day' : 'A winter Tiger day'}
                  </h4>
                  <Annual
                    chart={i === 0 ? chart : calculateBazi(birth)}
                    months={false}
                  />
                </article>
              ),
            )}
          </div>
          <Annual chart={chart} />
        </>
      )}
    </section>
  )
}
