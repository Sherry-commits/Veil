import assert from 'node:assert/strict'
import { calculateBazi, compareBazi } from '../lib/bazi.js'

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
assert.equal(example.forecast.fire, 'Hurting Officer · Independent Expression')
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
assert.equal(newYear.lunarDate, 'Lunar Month 1, Day 1')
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

const absent = chart('1997-01-06', '12:00')
assert.equal(absent.balance.find((row) => row.element === 'Wood').units, 0)
assert.equal(absent.strength.useful, 'Metal')
assert.equal(absent.strength.level, 'Strong')
assert.equal(example.strength.level, 'Balanced')
assert.deepEqual(
  example.luck.decades.map((p) => p.start),
  [2000, 2010, 2020, 2030, 2040, 2050, 2060, 2070],
)
assert.match(example.luck.decades[0].age, /^1 yr 11 mo 9 d/)
assert.equal(example.audit.longitudeMinutes.toFixed(2), '-14.44')
assert.equal(example.audit.eot.toFixed(2), '5.82')
assert.equal(example.audit.apparent.slice(11, 16), '11:51')
assert.equal(example.forecast.months.length, 12)
assert.equal(example.forecast.months[0].start, '2027-02-04')
assert.equal(example.forecast.months[11].start, '2028-01-06')
for (let i = 1; i < 12; i++)
  assert.equal(
    example.forecast.months[i - 1].endTime,
    example.forecast.months[i].startTime,
  )
assert.equal(
  new Set(example.forecast.months.map((m) => m.pillar.branch.glyph)).size,
  12,
)
assert.match(
  example.forecast.interactions.join(' '),
  /day Horse \(six harmony\)/,
)
assert.match(example.forecast.interactions.join(' '), /month Rat \(harm\)/)
const other = chart('1997-01-12', '12:00', { gender: 'male' })
assert.equal(other.strength.level, 'Weak')
assert.equal(other.master.glyph, example.master.glyph)
assert.match(other.forecast.interactions.join(' '), /month Ox \(clash/)
assert.notEqual(other.forecast.luck, example.forecast.luck)
assert.notEqual(
  other.forecast.months[0].reading,
  example.forecast.months[0].reading,
)
assert.match(
  chart('1997-01-08', '12:00').forecast.interactions.join(' '),
  /Earth punishment with month Ox and day Dog/,
)
assert.match(
  chart('1997-03-10', '12:00').forecast.interactions.join(' '),
  /Wood three-harmony combination with month Rabbit and day Pig/,
)
const zi = (time, dayBoundary) =>
  chart('1998-12-13', time, { solar: false, dayBoundary }).pillars.day.pair
assert.equal(zi('22:59', '00:00'), zi('22:59', '23:00'))
assert.notEqual(zi('23:00', '00:00'), zi('23:00', '23:00'))
assert.equal(zi('00:00', '00:00'), zi('00:00', '23:00'))
assert.equal(
  chart('1998-12-13', '11:05', { solar: false }).pillars.hour.branch.animal,
  'Horse',
)
assert.equal(chart('1998-12-13', '11:05').pillars.hour.branch.animal, 'Snake')
assert.equal(compareBazi(example, other).length, 4)
assert.match(compareBazi(unknown, other)[3].interpretation, /unknown hour/)
assert.match(compareBazi(other, unknown)[3].interpretation, /unknown hour/)
assert.doesNotMatch(
  compareBazi(other, example)[3].interpretation,
  /unknown hour/,
)
assert.match(
  compareBazi(example, chart('1998-12-18', '12:00'))[0].interpretation,
  /form a traditional five-pair combination/,
)
assert.match(
  compareBazi(example, chart('1998-12-19', '12:00'))[1].interpretation,
  /traditional clash contact/,
)
assert.match(
  compareBazi(example, chart('1998-12-14', '12:00'))[1].interpretation,
  /traditional six harmony contact/,
)
assert.match(
  compareBazi(unknown, unknown)[1].interpretation,
  /A or B has an unknown hour/,
)
const translations = new Set()
const godNames = new Set()
for (let i = 0; i < 60; i++) {
  const date = new Date(Date.UTC(2000, 0, 1 + i)).toISOString().slice(0, 10)
  const { pillars } = chart(date, '12:00')
  assert.match(pillars.day.naYin, /^[A-Za-z ]+$/)
  translations.add(pillars.day.naYin)
  for (const p of Object.values(pillars)) godNames.add(p.god)
}
assert.equal(translations.size, 30)
assert.equal(godNames.size, 10)
console.log(
  'Passed four-pillar, solar term, DST, Zi boundary, 60 Na Yin, 10 Gods, strength, forecast, luck and compatibility checks.',
)
