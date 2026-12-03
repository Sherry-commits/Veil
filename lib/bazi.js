// The ephemeris uses UTC+8 for solar terms. Only day/hour use the local chart clock.
import calendar from 'lunar-javascript'
import { resolveClock } from './birth-clock.js'

const { Solar, LunarUtil } = calendar
const minute = 60000
export const elements = ['Wood', 'Fire', 'Earth', 'Metal', 'Water']
export const stems = Array.from('甲乙丙丁戊己庚辛壬癸', (glyph, i) => ({
  glyph,
  index: i,
  name: 'Jia Yi Bing Ding Wu Ji Geng Xin Ren Gui'.split(' ')[i],
  pinyin: 'Jiǎ Yǐ Bǐng Dīng Wù Jǐ Gēng Xīn Rén Guǐ'.split(' ')[i],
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
  比肩: 'Companion · Peer Support',
  劫财: 'Rob Wealth · Shared Resources',
  食神: 'Eating God · Expression & Craft',
  伤官: 'Hurting Officer · Independent Expression',
  偏财: 'Indirect Wealth · New Opportunities',
  正财: 'Direct Wealth · Steady Income',
  七杀: 'Seven Killings · Pressure & Initiative',
  正官: 'Direct Officer · Responsibility & Standards',
  偏印: 'Indirect Resource · Curiosity & Insight',
  正印: 'Direct Resource · Support & Learning',
}
const resonances = {
  海中金: 'Sea Metal',
  炉中火: 'Furnace Fire',
  大林木: 'Great Forest Wood',
  路旁土: 'Roadside Earth',
  剑锋金: 'Sword Edge Metal',
  山头火: 'Mountain Peak Fire',
  涧下水: 'Ravine Water',
  城头土: 'City Wall Earth',
  白蜡金: 'White Wax Metal',
  杨柳木: 'Willow Wood',
  泉中水: 'Spring Water',
  屋上土: 'Rooftop Earth',
  霹雳火: 'Lightning Fire',
  松柏木: 'Pine and Cypress Wood',
  长流水: 'Long Flowing Water',
  沙中金: 'Sand Metal',
  山下火: 'Foothill Fire',
  平地木: 'Plains Wood',
  壁上土: 'Wall Earth',
  金箔金: 'Gold Leaf Metal',
  覆灯火: 'Lamp Fire',
  天河水: 'Celestial River Water',
  大驿土: 'Post Road Earth',
  钗钏金: 'Jewelry Metal',
  桑柘木: 'Mulberry Wood',
  大溪水: 'Great Stream Water',
  沙中土: 'Sandy Earth',
  天上火: 'Sky Fire',
  石榴木: 'Pomegranate Wood',
  大海水: 'Ocean Water',
}
const stemOf = (glyph) => stems.find((s) => s.glyph === glyph)
const relationship = (day, glyph) =>
  translations[LunarUtil.SHI_SHEN[day + glyph]]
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

function pillar(pair, day) {
  const branchIndex = branches.indexOf(pair[1])
  return {
    pair,
    stem: stemOf(pair[0]),
    god: relationship(day, pair[0]),
    naYin: resonances[LunarUtil.NAYIN[pair]],
    naYinGlyph: LunarUtil.NAYIN[pair],
    branch: {
      glyph: pair[1],
      name: branchNames[branchIndex],
      pinyin: 'Zǐ Chǒu Yín Mǎo Chén Sì Wǔ Wèi Shēn Yǒu Xū Hài'.split(' ')[
        branchIndex
      ],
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
  dayBoundary = '00:00',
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
  if (!['00:00', '23:00'].includes(dayBoundary))
    throw new Error('Choose a 23:00 or 00:00 day boundary.')
  local.setSect(dayBoundary === '23:00' ? 1 : 2)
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
      hours: yun.getStartHour(),
      forward: yun.isForward(),
      decades: yun
        .getDaYun(9)
        .slice(1)
        .map((d, i) => ({
          ...pillar(d.getGanZhi(), day),
          age: `${yun.getStartYear() + 10 * i} yr ${yun.getStartMonth()} mo ${yun.getStartDay()} d${yun.getStartHour() ? ' ' + yun.getStartHour() + ' h' : ''}`,
          start: d.getStartYear(),
          end: d.getEndYear(),
        })),
    }
    luck.active2027 = luckInForecast(yun, day)
  }
  const balance = balanceOf(Object.values(pillars).filter(Boolean))
  const strength = strengthOf(pillars, balance)
  const forecast = forecastOf(day, pillars, luck, strength, date)
  return {
    pillars,
    master: stemOf(day),
    balance,
    strength,
    life: lifeAreas(pillars, strength),
    luck,
    unknown,
    lunarDate: `${chinese.getMonth() < 0 ? 'Leap Lunar' : 'Lunar'} Month ${Math.abs(chinese.getMonth())}, Day ${chinese.getDay()}`,
    forecast,
    audit: {
      dayBoundary,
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

const cycle = (element, steps) =>
  elements[(elements.indexOf(element) + steps + 5) % 5]
const knownPillars = (pillars) =>
  Object.entries(pillars).filter(([, value]) => value)
const label = (p) =>
  p.stem.polarity + ' ' + p.stem.element + ' ' + p.branch.animal

function strengthOf(pillars, balance) {
  const self = pillars.day.stem.element
  const resource = cycle(self, -1)
  const helpers = [resource, self]
  const drains = [cycle(self, 1), cycle(self, 2), cycle(self, 3)]
  const season = pillars.month.hidden[0].element
  const roots = knownPillars(pillars).flatMap(([name, p]) =>
    p.hidden
      .filter((s) => s.element === self)
      .map((s) => name + ' ' + p.branch.animal + ' (' + s.name + ')'),
  )
  // Remove the day stem from the evidence used to judge its surroundings.
  const units = Object.fromEntries(balance.map((b) => [b.element, b.units]))
  units[self] -= 100
  units[season] += 150
  units[self] += 25 * roots.length
  const support = units[self] + units[resource]
  const drain = drains.reduce((sum, e) => sum + units[e], 0)
  const share = support / (support + drain)
  const level = share >= 0.55 ? 'Strong' : share <= 0.45 ? 'Weak' : 'Balanced'
  // In the balance band recommend only a mild correction toward the midpoint.
  const build = share < 0.5
  const favorable = build ? helpers : drains
  const unfavorable = build ? drains : helpers
  const useful = favorable[0]
  return {
    level,
    useful,
    favorable,
    unfavorable,
    support,
    drain,
    reasoning: [
      'The ' +
        pillars.month.branch.animal +
        ' month carries ' +
        season +
        ' as its main hidden element. It adds 150 seasonal units to ' +
        season +
        '.',
      roots.length
        ? self +
          ' roots appear in ' +
          roots.join(', ') +
          '. Each root adds 25 support units.'
        : 'No known branch contains a hidden ' + self + ' root.',
      resource +
        ' (Resource) and ' +
        self +
        ' (Companion) supply ' +
        support +
        ' units against ' +
        drain +
        ' in Output, Wealth and Officer. Support is ' +
        (share * 100).toFixed(1) +
        '%. The day stem itself is excluded.',
      'In this balancing model, 45% or less is Weak and 55% or more is Strong. ' +
        (level === 'Balanced'
          ? 'Near the midpoint, preferences are mild. '
          : '') +
        (build
          ? useful + ' feeds ' + self + ' and is the first balancing choice.'
          : self +
            ' produces ' +
            useful +
            ', the first choice for channeling support into output.'),
      ...(pillars.hour
        ? []
        : ['The unknown hour leaves the strength assessment provisional.']),
    ],
  }
}

const pairs = {
  clash: ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'],
  'six harmony': ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'],
  harm: ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'],
}
const triples = [
  ['亥卯未', 'Wood three-harmony combination'],
  ['寅午戌', 'Fire three-harmony combination'],
  ['申子辰', 'Water three-harmony combination'],
  ['巳酉丑', 'Metal three-harmony combination'],
  ['丑未戌', 'Earth punishment'],
  ['寅巳申', 'Tiger–Snake–Monkey punishment'],
]
function branchLinks(a, b) {
  const links = Object.entries(pairs)
    .filter(([, set]) => set.includes(a + b) || set.includes(b + a))
    .map(([type]) => type)
  if (a === b && '辰午酉亥'.includes(a)) links.push('self-punishment')
  if (a + b === '子卯' || a + b === '卯子') links.push('mutual punishment')
  const directedPunishments = ['丑戌', '戌未', '未丑', '寅巳', '巳申', '申寅']
  for (const pair of directedPunishments) {
    if (pair !== a + b && pair !== b + a) continue
    links.push(
      animals[branches.indexOf(pair[0])] +
        ' punishes ' +
        animals[branches.indexOf(pair[1])] +
        ' in the directional-pair school',
    )
  }
  return links
}
function branchContacts(visitor, natal) {
  const hits = []
  for (const [position, p] of natal) {
    const links = branchLinks(visitor.glyph, p.branch.glyph)
    if (links.length)
      hits.push(
        visitor.animal +
          ' + ' +
          position +
          ' ' +
          p.branch.animal +
          ' (' +
          links.join(', ') +
          ')',
      )
  }
  for (const [group, meaning] of triples) {
    if (!group.includes(visitor.glyph)) continue
    const others = [...group].filter((g) => g !== visitor.glyph)
    if (others.every((g) => natal.some(([, p]) => p.branch.glyph === g))) {
      const members = natal.filter(([, p]) => others.includes(p.branch.glyph))
      hits.push(
        meaning +
          ' with ' +
          members.map(([pos, p]) => pos + ' ' + p.branch.animal).join(' and '),
      )
    }
  }
  return hits
}

const starts = [
  '立春',
  '惊蛰',
  '清明',
  '立夏',
  '芒种',
  '小暑',
  '立秋',
  '白露',
  '寒露',
  '立冬',
  '大雪',
  'XIAO_HAN',
  'LI_CHUN',
]
const termNames = [
  'Start of Spring',
  'Awakening of Insects',
  'Clear and Bright',
  'Start of Summer',
  'Grain in Ear',
  'Minor Heat',
  'Start of Autumn',
  'White Dew',
  'Cold Dew',
  'Start of Winter',
  'Major Snow',
  'Minor Cold',
]
let termMonths
function forecastCalendar() {
  if (termMonths) return termMonths
  const table = Solar.fromYmd(2027, 7, 1).getLunar().getJieQiTable()
  termMonths = termNames.map((name, i) => {
    const current = table[starts[i]]
    return {
      name,
      start: current.toYmd(),
      end: table[starts[i + 1]].toYmd(),
      startTime: current.toYmdHms(),
      endTime: table[starts[i + 1]].toYmdHms(),
      pair: current.next(1).getLunar().getEightChar().getMonth(),
    }
  })
  return termMonths
}
function luckInForecast(yun, day) {
  const months = forecastCalendar()
  const start = yun.getStartSolar()
  const length = Math.max(1, Math.ceil((2029 - start.getYear()) / 10))
  return yun
    .getDaYun(length + 1)
    .slice(1)
    .map((decade, i) => ({
      ...pillar(decade.getGanZhi(), day),
      from: start.nextYear(10 * i).toYmdHms(),
      until: start.nextYear(10 * (i + 1)).toYmdHms(),
    }))
    .filter((d) => d.from < months[11].endTime && d.until > months[0].startTime)
}
const prompts = {
  比肩: 'Who could share the work as an equal?',
  劫财: 'Which shared resource needs a clearer agreement?',
  食神: 'Which skill would benefit from a small, repeatable practice?',
  伤官: 'Where could a candid suggestion improve the work?',
  偏财: 'Which opportunity deserves a small trial before a commitment?',
  正财: 'Which recurring responsibility would benefit from a routine?',
  七杀: 'Which urgent request deserves a boundary?',
  正官: 'What standard would make expectations clearer?',
  偏印: 'What unfamiliar perspective could you investigate?',
  正印: 'Whose guidance would help you learn the next step?',
}
function forecastOf(day, pillars, luck, strength, birthDate) {
  const goat = pillar('丁未', day)
  const natal = knownPillars(pillars)
  const contacts = branchContacts(goat.branch, natal)
  const available = luck?.active2027 || []
  const monthData = forecastCalendar()
  const decadeReading = available
    .map((d) => {
      const links = branchLinks('未', d.branch.glyph)
      const combines = Math.abs(d.stem.index - goat.stem.index) === 5
      return (
        label(d) +
        ' (' +
        d.from.slice(0, 10) +
        ' to ' +
        d.until.slice(0, 10) +
        ') brings ' +
        d.god +
        '. ' +
        (combines
          ? 'Ding and ' + d.stem.name + ' form a stem combination. '
          : '') +
        'Annual Goat and decade ' +
        d.branch.animal +
        ': ' +
        (links.join(' and ') ||
          'no direct clash, six harmony, harm or paired punishment') +
        '.'
      )
    })
    .join(' ')
  const interactions = [...contacts]
  const quiet = natal.filter(
    ([position, p]) =>
      !contacts.some((contact) =>
        contact.includes(position + ' ' + p.branch.animal),
      ),
  )
  if (quiet.length)
    interactions.push(
      'No direct or complete three-branch contact with ' +
        quiet
          .map(([position, p]) => position + ' ' + p.branch.animal)
          .join(', ') +
        '.',
    )
  if (!pillars.hour)
    interactions.push(
      'Hour branch contacts are omitted because birth time is unknown.',
    )
  const months = monthData.map(
    ({ name, start, end, startTime, endTime, pair }) => {
      const p = pillar(pair, day)
      const hits = branchContacts(p.branch, natal)
      const decades = available.filter(
        (d) => d.from < endTime && d.until > startTime,
      )
      const luckText = decades
        .map((d) => {
          const links = branchLinks(p.branch.glyph, d.branch.glyph)
          return (
            label(d) +
            ' decade' +
            (links.length ? ' (' + links.join(', ') + ')' : '')
          )
        })
        .join(' then ')
      const reading = [
        p.stem.name +
          ' brings ' +
          p.god +
          ' to this ' +
          pillars.day.stem.element +
          ' Day Master.',
        hits.length
          ? hits.join('; ') + '.'
          : 'The monthly ' +
            p.branch.animal +
            ' has no direct contact or complete three-branch pattern with the known natal branches.',
        (strength.favorable.includes(p.stem.element)
          ? 'Its stem supplies a favorable element'
          : 'Its stem emphasizes an element to moderate') +
          ' under the ' +
          strength.level.toLowerCase() +
          ' reading.',
        ...(luckText ? ['Active during this month: ' + luckText + '.'] : []),
        prompts[LunarUtil.SHI_SHEN[day + p.stem.glyph]],
      ].join(' ')
      return { name, start, end, startTime, endTime, pillar: p, reading }
    },
  )
  let context =
    decadeReading ||
    (luck
      ? 'The first 10-year luck pillar begins after this forecast.'
      : 'A known birth time and luck direction are needed to place the 10-year pillar.')
  if (birthDate > monthData[11].end)
    context = 'This forecast year precedes the birth date.'
  return {
    fire: goat.god,
    earth: relationship(day, '己'),
    interactions,
    luck: context,
    months,
  }
}
function lifeAreas(pillars, strength) {
  const month = pillars.month
  const palace = pillars.day
  const wealthElement = cycle(palace.stem.element, 2)
  const wealth = knownPillars(pillars).filter(
    ([, p]) =>
      p.stem.element === wealthElement ||
      p.hidden.some((s) => s.element === wealthElement),
  )
  return {
    career: {
      evidence: 'The month stem ' + month.stem.name + ' is ' + month.god + '.',
      interpretation:
        'In a traditional work reading, the month pillar describes the setting in which you practice your skills. Its theme here is ' +
        month.god.split(' · ')[1].toLowerCase() +
        '.',
      prompt: prompts[LunarUtil.SHI_SHEN[palace.stem.glyph + month.stem.glyph]],
    },
    wealth: {
      evidence:
        wealthElement +
        ' is your wealth element. ' +
        (wealth.length
          ? 'It appears in the ' +
            wealth.map(([pos]) => pos).join(', ') +
            ' pillar(s).'
          : 'It is absent from the known stems and branches.'),
      interpretation: strength.favorable.includes(wealthElement)
        ? 'This model favors the element associated with stewarding resources. A regular review can give that theme a practical outlet.'
        : 'Resource management draws on your available energy. A simple routine may make shared commitments easier to manage.',
      prompt: 'Which commitment could use a clearer budget of time or money?',
    },
    relationships: {
      evidence:
        'The day branch, or spouse palace, is ' +
        palace.branch.animal +
        '. Its main hidden stem ' +
        palace.hidden[0].name +
        ' represents ' +
        palace.hidden[0].god +
        '.',
      interpretation:
        'For close relationships, read the main hidden stem as a prompt about ' +
        palace.hidden[0].god.split(' · ')[1].toLowerCase() +
        '.',
      prompt: 'How do you and a partner express this need in everyday life?',
    },
  }
}
export function compareBazi(a, b) {
  const stemA = a.master,
    stemB = b.master
  const combining = Math.abs(stemA.index - stemB.index) === 5
  const links = branchLinks(
    a.pillars.day.branch.glyph,
    b.pillars.day.branch.glyph,
  )
  const hourLinks = []
  for (const [positionA, p] of knownPillars(a.pillars)) {
    for (const [positionB, q] of knownPillars(b.pillars)) {
      if (positionA !== 'hour' && positionB !== 'hour') continue
      const contacts = branchLinks(p.branch.glyph, q.branch.glyph)
      if (contacts.length)
        hourLinks.push(
          'A’s ' +
            positionA +
            ' ' +
            p.branch.animal +
            ' and B’s ' +
            positionB +
            ' ' +
            q.branch.animal +
            ' (' +
            contacts.join(', ') +
            ')',
        )
    }
  }
  const hourReading = hourLinks.length
    ? ' Known hour contacts: ' + hourLinks.join('; ') + '.'
    : ' No additional contact appears among the known hour branches and the partner’s branches.'
  const omitted = [a.unknown && 'A', b.unknown && 'B'].filter(Boolean)
  const hourNote = omitted.length
    ? ' Hour-to-partner contacts are omitted wherever ' +
      omitted.join(' or ') +
      ' has an unknown hour.'
    : ''
  const abundance = (chart) =>
    chart.balance
      .filter(
        (row) => row.units === Math.max(...chart.balance.map((b) => b.units)),
      )
      .map((row) => row.element)
  const dominantA = abundance(a),
    dominantB = abundance(b)
  function coverage(target, other) {
    const least = Math.min(...target.balance.map((e) => e.units))
    return target.balance
      .filter((row) => row.units === least)
      .map(
        (row) =>
          row.element +
          ' (' +
          other.balance.find((e) => e.element === row.element).units +
          ' units in partner chart)',
      )
      .join(', ')
  }
  function synergy(target, other) {
    const e = target.strength.useful
    const row = other.balance.find((b) => b.element === e)
    return (
      e + ' appears at ' + row.percent + '% of the partner’s weighted chart'
    )
  }
  return [
    {
      title: 'Day Master stems',
      evidence:
        stemA.name +
        ' (' +
        stemA.polarity +
        ' ' +
        stemA.element +
        ') meets ' +
        stemB.name +
        ' (' +
        stemB.polarity +
        ' ' +
        stemB.element +
        ').',
      interpretation:
        (combining
          ? 'The stems form a traditional five-pair combination. '
          : 'The stems fall outside the five traditional combining pairs. ') +
        'Their polarities are ' +
        (stemA.polarity === stemB.polarity ? 'alike.' : 'opposite.'),
      prompt: 'Where do your approaches move at a similar pace?',
    },
    {
      title: 'Day branches and spouse palaces',
      evidence:
        a.pillars.day.branch.animal +
        ' and ' +
        b.pillars.day.branch.animal +
        '.',
      interpretation:
        (links.length
          ? 'The pair forms a traditional ' + links.join(' and ') + ' contact.'
          : 'These branches share no direct clash, six harmony, harm or paired punishment in this model.') +
        hourReading +
        hourNote,
      prompt: 'How do you negotiate different expectations at home?',
    },
    {
      title: 'Five Elements complementarity',
      evidence:
        'A emphasizes ' +
        dominantA.join(' and ') +
        '; B emphasizes ' +
        dominantB.join(' and ') +
        '.',
      interpretation:
        'A’s lowest-weight elements: ' +
        coverage(a, b) +
        '. B’s lowest-weight elements: ' +
        coverage(b, a) +
        '.',
      prompt: 'Which everyday strengths do you bring to a shared task?',
    },
    {
      title: 'Useful element synergy',
      evidence:
        'A favors ' +
        a.strength.useful +
        '; B favors ' +
        b.strength.useful +
        '.',
      interpretation:
        'For A, ' +
        synergy(a, b) +
        '. For B, ' +
        synergy(b, a) +
        '.' +
        (a.unknown || b.unknown
          ? ' The unknown hour omits its stem, branch, hidden stems and their contribution to both balance and synergy.'
          : ''),
      prompt: 'Where do you already support one another in these ways?',
    },
  ]
}
