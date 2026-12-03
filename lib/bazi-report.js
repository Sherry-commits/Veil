const titleCase = name => name[0].toUpperCase() + name.slice(1)
const part = stem => stem.polarity + ' ' + stem.element
const pairName = pillar => part(pillar.stem) + ' / ' + pillar.branch.animal
const annotation = p => p.stem.pinyin + ' ' + p.branch.pinyin + '  ' + p.pair
const signed = number => (number >= 0 ? '+' : '') + number.toFixed(2)

export function reportSections(chart) {
  const { audit, pillars, strength, luck, life, forecast } = chart
  const known = Object.entries(pillars).filter(([, p]) => p)
  const block = (title, ...lines) => ({ title, lines })
  return [
    { id: 'clock', title: 'Your birth clock', items: [
      block(chart.unknown ? 'Unknown birth hour' : 'Recorded time', (chart.unknown ? 'Noon reference, ' : '') + audit.clock + ' in ' + audit.zone + '. Longitude ' + audit.longitude + '°. ' + chart.lunarDate + '.',
        'UTC offset ' + audit.offset + ' minutes. Civil-to-standard adjustment ' + (audit.standard - audit.offset) + ' minutes. Longitude correction ' + signed(audit.longitudeMinutes) + ' minutes. Equation of time ' + signed(audit.eot) + ' minutes.'),
      block('From clock to pillars', 'True solar ' + (chart.unknown ? 'noon reference ' : 'time ') + audit.apparent + '. The day uses the ' + (audit.solar ? 'apparent solar' : 'civil') + ' clock and the ' + audit.dayBoundary + ' day-change convention.',
        'The lunar-javascript ephemeris places the year at Lichun and the month at its opening solar term, using UTC+8.' + (chart.unknown ? ' The hour pillar and luck timeline are omitted. A solar-term boundary may also change the year or month.' : '')),
    ] },
    { id: 'pillars', title: 'Four Pillars and Day Master', items: known.map(([name,p]) =>
      block(titleCase(name) + ' · ' + pairName(p), annotation(p), 'Branch: ' + part(p.branch) + '. ' + (name === 'day' ? 'This stem is your Day Master.' : 'Stem relationship: ' + p.god + '.'))) },
    { id: 'hidden', title: 'Hidden Stems and Na Yin', items: known.map(([name,p]) =>
      block(titleCase(name) + ' · ' + p.branch.animal, p.hidden.map(h => part(h) + ' (' + h.pinyin + ' ' + h.glyph + '), ' + h.god + '.').join(' '), 'Na Yin resonance: ' + p.naYin + '.')) },
    { id: 'elements', title: 'Five Elements by weight', items: [
      block('Visible appearances and hidden support', ...chart.balance.map(e => e.element + ' · ' + e.visible + ' visible, ' + e.percent + '% weighted.')),
      block('Reading the weights', 'Each visible stem contributes one point. Each branch distributes a point among its hidden stems at 100%, 70/30%, or 60/30/10%, in listed order. A low count alone does not determine the useful element.'),
    ] },
    { id: 'strength', title: 'Strength and useful element', items: [
      block(strength.level + ' ' + chart.master.element + ' Day Master', 'Useful element: ' + strength.useful + '. Favorable: ' + strength.favorable.join(', ') + '. Elements to moderate: ' + strength.unfavorable.join(', ') + '.'),
      block('Evidence in this chart', ...strength.reasoning),
    ] },
    { id: 'life', title: 'Career, wealth and relationships', items: Object.entries(life).map(([name,area]) =>
      block(titleCase(name), area.evidence, area.interpretation, 'Reflection: ' + area.prompt)) },
    { id: 'luck', title: 'Ten-year Luck Pillars', items: luck ? [
      block(luck.forward ? 'Forward sequence' : 'Reverse sequence', 'The first decade begins ' + luck.years + ' years, ' + luck.months + ' months and ' + luck.days + ' days after birth.'),
      ...luck.decades.map(p => block(p.start + '–' + p.end + ' · ' + pairName(p), annotation(p) + '   |   Starting age ' + p.age + '.')),
    ] : [block('Timeline unavailable', 'A recorded birth time and a luck-direction input are needed to calculate the eight decades.')] },
    { id: 'annual', title: 'The 2027 Fire Goat year', items: [
      block('Annual stem and branch', 'Ding (Yin Fire) brings ' + forecast.fire + ' to your ' + part(chart.master) + ' Day Master. The principal hidden stem in the Goat brings ' + forecast.earth + '.'),
      block('Goat contacts in your natal chart', ...forecast.interactions),
      block('Your decade in 2027', forecast.luck),
    ] },
    { id: 'months', title: 'Twelve solar-term months', intro: 'Boundaries use Beijing time (UTC+8). Each month ends at the opening instant of the next solar term listed here.',
      items: forecast.months.map(m => block(m.name + ' · ' + pairName(m.pillar), m.startTime + ' to ' + m.endTime + ' (end exclusive).', m.reading)) },
    { id: 'journal', title: 'Your reflection notebook', items: [
      block('Work', life.career.prompt), block('Resources', life.wealth.prompt), block('Relationships', life.relationships.prompt),
      block('A year in review', 'Choose one solar-term month with a contact to your chart. Record what you expected, what actually happened and which practical choices helped.'),
    ] },
  ]
}
