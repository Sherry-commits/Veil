'use client'
import { useState } from 'react'
import { calculateBazi, compareBazi } from '@/lib/bazi'
import { emptyBirth } from '@/lib/birth-example'
import BirthFields from './BirthFields'
import { Reflection } from './ChartReading'

export default function Compatibility() {
  const [forms, setForms] = useState([emptyBirth, emptyBirth])
  const [reading, setReading] = useState(null)
  const [error, setError] = useState('')
  function patch(index, changes) {
    setForms((prev) =>
      prev.map((v, i) => (i === index ? { ...v, ...changes } : v)),
    )
    setReading(null)
    setError('')
  }
  function compare(e) {
    e.preventDefault()
    try {
      setReading(compareBazi(...forms.map((form) => calculateBazi(form))))
      setError('')
    } catch (e) {
      setReading(null)
      setError(e.message)
    }
  }
  return (
    <section className="calculator">
      <form onSubmit={compare}>
        {forms.map((form, i) => (
          <fieldset className="person" key={i}>
            <legend>Person {i === 0 ? 'A' : 'B'}</legend>
            <BirthFields form={form} patch={(changes) => patch(i, changes)} />
          </fieldset>
        ))}
        <p>
          If either time is unknown, that person’s hour branch and hidden stems
          are omitted from the element comparison. The day-branch comparison
          still uses both spouse palaces, with noon as the date reference.
        </p>
        <button className="gold">Compare birth charts</button>
        {error && <p role="alert">{error}</p>}
      </form>
      {reading && (
        <div className="results" aria-live="polite">
          <h2>Your compatibility reading</h2>
          {reading.map((entry) => (
            <Reflection title={entry.title} key={entry.title} entry={entry} />
          ))}
        </div>
      )}
    </section>
  )
}
