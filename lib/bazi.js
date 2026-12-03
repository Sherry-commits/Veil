// The ephemeris uses UTC+8 for solar terms. Only day/hour use the local chart clock.
import calendar from 'lunar-javascript'

const { Solar, LunarUtil } = calendar
const minute = 60000
export const elements = ['Wood', 'Fire', 'Earth', 'Metal', 'Water']
export const stems = Array.from('甲乙丙丁戊己庚辛壬癸', (glyph, i) => ({
  glyph,
  index: i,
  name: 'Jia Yi Bing Ding Wu Ji Geng Xin Ren Gui'.split(' ')[i],
  polarity: i % 2 ? 'Yin' : 'Yang',
  element: elements[Math.floor(i / 2)],
}))
const branches = '子丑寅卯辰巳午未申酉戌亥'
const branchNames = 'Zi Chou Yin Mao Chen Si Wu Wei Shen You Xu Hai'.split(' ')
const animals =
  'Rat Ox Tiger Rabbit Dragon Snake Horse Goat Monkey Rooster Dog Pig'.split(
    ' ',
  )
const translations = {
  比肩: 'Companion',
  劫财: 'Rob Wealth',
  食神: 'Eating God',
  伤官: 'Hurting Officer',
  偏财: 'Indirect Wealth',
  正财: 'Direct Wealth',
  七杀: 'Seven Killings',
  正官: 'Direct Officer',
  偏印: 'Indirect Resource',
  正印: 'Direct Resource',
}
const stemOf = (glyph) => stems.find((s) => s.glyph === glyph)
const relationship = (day, glyph) => {
  const god = LunarUtil.SHI_SHEN[day + glyph]
  return god + ' · ' + translations[god]
}
const stamp = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ')
function lunarAt(ms) {
  const d = new Date(ms)
  return Solar.fromYmdHms(
    d.getUTCFullYear(),
    d.getUTCMonth() + 1,
    d.getUTCDate(),
    d.getUTCHours(),
    d.getUTCMinutes(),
    d.getUTCSeconds(),
  ).getLunar()
}

function resolveClock(wall, zone) {
  let fmt
  try {
    fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
  } catch {
    throw new Error('Enter a valid IANA time zone, such as Europe/London.')
  }
  function offset(ms) {
    const p = Object.fromEntries(
      fmt.formatToParts(ms).map((v) => [v.type, v.value]),
    )
    return (
      (Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) -
        ms) /
      minute
    )
  }
  const offsets = new Set(
    [-36, 0, 36].map((h) => offset(wall + h * 60 * minute)),
  )
  const matches = [...offsets]
    .map((o) => wall - o * minute)
    .filter((ms) => ms + offset(ms) * minute === wall)
    .sort((a, b) => a - b)
  if (!matches.length)
    throw new Error(
      'This clock time was skipped during a local time change. Check the recorded time.',
    )
  const instant = matches[0]
  const year = new Date(wall).getUTCFullYear()
  const standard = Math.min(
    offset(Date.UTC(year, 0, 15)),
    offset(Date.UTC(year, 6, 15)),
    offset(instant),
  )
  return {
    instant,
    offset: offset(instant),
    standard,
    repeated: matches.length > 1,
  }
}

function pillar(pair, day) {
  const branchIndex = branches.indexOf(pair[1])
  return {
    pair,
    stem: stemOf(pair[0]),
    god: relationship(day, pair[0]),
    naYin: LunarUtil.NAYIN[pair],
    branch: {
      glyph: pair[1],
      name: branchNames[branchIndex],
      animal: animals[branchIndex],
      polarity: branchIndex % 2 ? 'Yin' : 'Yang',
      element: elements['木火土金水'.indexOf(LunarUtil.WU_XING_ZHI[pair[1]])],
    },
    hidden: LunarUtil.ZHI_HIDE_GAN[pair[1]].map((glyph) => ({
      ...stemOf(glyph),
      god: relationship(day, glyph),
    })),
  }
}

function balanceOf(pillars) {
  const counts = elements.map((element) => ({ element, visible: 0, units: 0 }))
  const entry = (element) => counts[elements.indexOf(element)]
  for (const p of pillars) {
    entry(p.stem.element).visible++
    entry(p.branch.element).visible++
    entry(p.stem.element).units += 100
    const weights = { 1: [100], 2: [70, 30], 3: [60, 30, 10] }[p.hidden.length]
    p.hidden.forEach((s, i) => {
      entry(s.element).units += weights[i]
    })
  }
  return counts.map((c) => ({
    ...c,
    percent: Math.round((c.units / (2 * pillars.length)) * 10) / 10,
  }))
}

export function calculateBazi({
  date,
  time,
  unknown = false,
  gender = '',
  zone,
  longitude,
  solar = true,
}) {
  const clock = unknown ? '12:00' : time
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)
  )
    throw new Error(
      'Enter a calendar date and a valid 24-hour time, or select unknown birth time.',
    )
  const wall = Date.parse(date + 'T' + clock + ':00Z')
  if (
    !Number.isFinite(wall) ||
    stamp(wall).slice(0, 10) !== date ||
    +date.slice(0, 4) < 1900 ||
    +date.slice(0, 4) > 2100
  )
    throw new Error('Choose a valid Gregorian date between 1900 and 2100.')
  if (
    !zone ||
    longitude == null ||
    String(longitude).trim() === '' ||
    !Number.isFinite(+longitude) ||
    Math.abs(+longitude) > 180
  )
    throw new Error(
      'Specify an IANA time zone and longitude between −180 and 180.',
    )
  const { instant, offset, standard, repeated } = resolveClock(wall, zone)
  const year = new Date(wall).getUTCFullYear()
  const start = Date.UTC(year, 0, 1)
  const gamma =
    (2 * Math.PI * (wall - start - 12 * 60 * minute)) /
    (Date.UTC(year + 1, 0, 1) - start)
  const eot =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma))
  // Wrap longitudes across the international date line to the local civil day.
  const longitudeMinutes = (((+longitude - standard / 4 + 540) % 360) - 180) * 4
  const adjustment = longitudeMinutes + eot - (offset - standard)
  const apparent = wall + Math.round(adjustment * 60) * 1000
  const local = lunarAt(solar ? apparent : wall).getEightChar()
  const chinese = lunarAt(instant + 480 * minute)
  const terms = chinese.getEightChar()
  const day = local.getDay()[0]
  const pillars = {
    year: pillar(terms.getYear(), day),
    month: pillar(terms.getMonth(), day),
    day: pillar(local.getDay(), day),
    hour: unknown ? null : pillar(local.getTime(), day),
  }
  let luck = null
  if (!unknown && ['male', 'female'].includes(gender)) {
    const yun = terms.getYun(gender === 'male' ? 1 : 0, 2)
    luck = {
      years: yun.getStartYear(),
      months: yun.getStartMonth(),
      days: yun.getStartDay(),
      forward: yun.isForward(),
      decades: yun
        .getDaYun(9)
        .slice(1)
        .map((d) => ({
          pair: d.getGanZhi(),
          start: d.getStartYear(),
          end: d.getEndYear(),
        })),
    }
  }
  return {
    pillars,
    master: stemOf(day),
    balance: balanceOf(Object.values(pillars).filter(Boolean)),
    luck,
    unknown,
    lunarDate: chinese.getMonthInChinese() + '月' + chinese.getDayInChinese(),
    forecast: { fire: relationship(day, '丁'), earth: relationship(day, '己') },
    audit: {
      clock: stamp(wall),
      apparent: stamp(apparent),
      instant: new Date(instant).toISOString(),
      zone,
      longitude: +longitude,
      solar,
      offset,
      standard,
      eot,
      longitudeMinutes,
      adjustment,
      repeated,
    },
  }
}
