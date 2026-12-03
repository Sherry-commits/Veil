import assert from 'node:assert/strict'
import { calculateBazi } from '../lib/bazi.js'

const chart = (date, time, extra = {}) =>
  calculateBazi({
    date,
    time,
    zone: 'Asia/Shanghai',
    longitude: 116.39,
    ...extra,
  })
const example = chart('1998-12-13', '12:00', { gender: 'female' })
assert.deepEqual(
  Object.values(example.pillars).map((p) => p.pair),
  ['戊寅', '甲子', '甲午', '庚午'],
)
assert.equal(example.luck.decades.length, 8)
assert.equal(example.forecast.fire, '伤官 · Hurting Officer')
assert.equal(
  example.balance.reduce((sum, c) => sum + c.visible, 0),
  8,
)
assert.equal(
  example.balance.reduce((sum, c) => sum + c.units, 0),
  800,
)
for (const [time, year, month] of [
  ['09:00', '丙午', '辛丑'],
  ['12:00', '丁未', '壬寅'],
]) {
  const { pillars } = chart('2027-02-04', time)
  assert.equal(pillars.year.pair, year)
  assert.equal(pillars.month.pair, month)
}
const ny = chart('2027-02-03', '23:00', {
  zone: 'America/New_York',
  longitude: -74,
})
assert.equal(ny.pillars.year.pair, '丁未')
const newYear = chart('2027-02-06', '12:00')
assert.equal(newYear.lunarDate, '正月初一')
assert.equal(newYear.pillars.year.pair, '丁未')
const unknown = chart('1998-12-13', null, { unknown: true, gender: 'male' })
assert.equal(unknown.pillars.hour, null)
assert.equal(unknown.luck, null)
assert.equal(
  unknown.balance.reduce((s, c) => s + c.visible, 0),
  6,
)
assert.throws(() => chart('2026-02-30', '12:00'), /valid Gregorian/)
assert.throws(
  () => chart('2026-03-08', '02:30', { zone: 'America/New_York' }),
  /skipped/,
)
assert.equal(
  chart('2026-11-01', '01:30', { zone: 'America/New_York' }).audit.repeated,
  true,
)
assert.throws(
  () => chart('1998-12-13', '12:00', { zone: 'Invalid/City' }),
  /IANA/,
)
assert.throws(
  () => chart('1998-12-13', '12:00', { longitude: '' }),
  /longitude/,
)
console.log(
  'Passed Beijing reference, solar terms in two zones, Lunar New Year, element weights, luck decades, unknown hour, validation and DST transitions.',
)
