'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { resolveClock } from '@/lib/birth-clock'
import styles from './CityPicker.module.css'

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })
const normalize = (value) =>
  value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[’']/g, '')
    .toLowerCase()
let directory

function loadDirectory() {
  if (!directory) {
    directory = fetch('/data/cities.json')
      .then((r) => {
        if (!r.ok) throw new Error('City directory unavailable')
        return r.json()
      })
      .then((rows) =>
        rows.map((row) => {
          const label = [row.name, row.region, countryNames.of(row.country)]
            .filter(Boolean)
            .join(', ')
          return { ...row, label, search: normalize(`${label} ${row.country}`) }
        }),
      )
      .catch((error) => {
        directory = null
        throw error
      })
  }
  return directory
}

function offsetAtBirth(form) {
  const clock = form.unknown ? '12:00' : form.time
  if (!form.date || !clock || !form.zone) return ''
  try {
    const { offset } = resolveClock(
      Date.parse(`${form.date}T${clock}:00Z`),
      form.zone,
    )
    const total = Math.round(Math.abs(offset))
    return `${offset < 0 ? '-' : '+'}${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
  } catch {
    return ''
  }
}

export default function CityPicker({ form, patch }) {
  const id = useId()
  const field = useRef(null)
  const [rows, setRows] = useState(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const query = form.zone ? '' : normalize((form.city || '').trim())
  const matches = useMemo(() => {
    if (!rows) return []
    const tokens = query.split(/[ ,]+/).filter(Boolean)
    return rows
      .filter((r) => tokens.every((part) => r.search.includes(part)))
      .sort(
        (a, b) =>
          Number(b.search.startsWith(query)) -
          Number(a.search.startsWith(query)),
      )
      .slice(0, 8)
  }, [rows, query])
  const historical = useMemo(
    () => offsetAtBirth(form),
    [form.date, form.time, form.unknown, form.zone],
  )
  function search() {
    setOpen(true)
    setActive(-1)
    if (!rows) {
      setFailed(false)
      loadDirectory().then(setRows, () => setFailed(true))
    }
  }
  function select(row) {
    patch({
      city: row.label,
      latitude: String(row.lat),
      longitude: String(row.lon),
      zone: row.tz,
      manual: false,
    })
    field.current?.setCustomValidity('')
    setOpen(false)
  }
  const showList = open && !!matches.length
  useEffect(() => {
    if (showList && active >= 0)
      document
        .getElementById(`${id}-${active}`)
        ?.scrollIntoView({ block: 'nearest' })
  }, [active, id, showList])
  return (
    <div className={styles.location}>
      {form.manual ? (
        <div className="fields">
          <label>
            Latitude (north positive)
            <input
              type="number"
              min="-90"
              max="90"
              step="any"
              required
              value={form.latitude ?? ''}
              onChange={(e) => patch({ latitude: e.target.value })}
            />
          </label>
          <label>
            Longitude (east positive)
            <input
              type="number"
              min="-180"
              max="180"
              step="any"
              required
              value={form.longitude ?? ''}
              onChange={(e) => patch({ longitude: e.target.value })}
            />
          </label>
          <label>
            Birth-date UTC offset
            <input
              type="text"
              required
              pattern="[+\-]([01][0-9]|2[0-3]):[0-5][0-9]"
              placeholder="e.g. -04:00"
              value={form.zone ?? ''}
              onChange={(e) =>
                patch({ zone: e.target.value.replace('−', '-') })
              }
            />
          </label>
        </div>
      ) : (
        <div
          className={styles.search}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
          }}
        >
          <label htmlFor={id}>Birth city</label>
          <input
            id={id}
            ref={(node) => {
              field.current = node
              node?.setCustomValidity(
                form.city && !form.zone
                  ? 'Select a matching city or enter coordinates manually.'
                  : '',
              )
            }}
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={showList}
            aria-controls={`${id}-cities`}
            aria-activedescendant={
              showList && active >= 0 ? `${id}-${active}` : undefined
            }
            required
            placeholder="Search by city and country"
            value={form.city || ''}
            onFocus={search}
            onChange={(e) => {
              patch({
                city: e.target.value,
                zone: '',
                latitude: '',
                longitude: '',
              })
              search()
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                setOpen(true)
                const direction = e.key === 'ArrowDown' ? 1 : -1
                setActive((current) => {
                  if (!matches.length) return -1
                  if (current < 0) return direction > 0 ? 0 : matches.length - 1
                  return (current + direction + matches.length) % matches.length
                })
              }
              if (
                e.key === 'Enter' &&
                showList &&
                (active >= 0 || !form.zone)
              ) {
                e.preventDefault()
                select(matches[Math.max(0, active)])
              }
            }}
          />
          <ul
            id={`${id}-cities`}
            role="listbox"
            aria-label="Matching cities"
            hidden={!showList}
            className={styles.matches}
          >
            {matches.map((row, i) => (
              <li
                id={`${id}-${i}`}
                key={`${row.name}-${row.lat}-${row.lon}`}
                role="option"
                aria-selected={active === i}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(row)}
              >
                {row.label}
                <small>
                  {row.tz} · {row.lon}°
                </small>
              </li>
            ))}
          </ul>
          {open && !showList && (
            <small role="status">
              {failed
                ? 'City directory unavailable. Use manual coordinates below.'
                : rows
                  ? 'No matching city. Try a nearby city or enter coordinates.'
                  : 'Loading city directory…'}
            </small>
          )}
        </div>
      )}
      {!form.manual && form.zone && (
        <small className={styles.note}>
          {form.zone} · {form.longitude}° longitude
          {historical && ` · UTC${historical} at birth`}
        </small>
      )}
      <label className={styles.switch}>
        <input
          type="checkbox"
          checked={!!form.manual}
          onChange={(e) => {
            setOpen(false)
            patch(
              e.target.checked
                ? { manual: true, city: '', zone: historical }
                : {
                    manual: false,
                    city: '',
                    latitude: '',
                    longitude: '',
                    zone: '',
                  },
            )
          }}
        />
        Enter coordinates manually
      </label>
      {form.manual && (
        <small className={styles.note}>
          Use the recorded local UTC offset, including any daylight saving in
          effect at birth.
        </small>
      )}
      <small className={styles.credit}>
        City data from <a href="/data/cities-license.txt">GeoNames</a>
      </small>
    </div>
  )
}
