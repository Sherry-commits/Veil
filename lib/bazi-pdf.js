import { readFile } from 'node:fs/promises'
import path from 'node:path'
import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { reportSections } from './bazi-report.js'

const ink = rgb(.14, .13, .12)
const ochre = rgb(.46, .32, .12)
const muted = rgb(.33, .32, .30)
const hairline = rgb(.80, .77, .70)
const paper = [595.28, 841.89]
const margin = 52
const content = paper[0] - 2 * margin
let fontFile

function wrap(text, font, size) {
  const lines = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const test = line ? line + ' ' + word : word
    if (line && font.widthOfTextAtSize(test, size) > content) {
      lines.push(line)
      line = word
    } else line = test
  }
  if (line) lines.push(line)
  return lines
}

export async function createReportPdf(chart, sample = false) {
  const doc = await PDFDocument.create({ updateMetadata: false })
  doc.setTitle('Personal BaZi & 2027 Fire Goat' + (sample ? ' | Complete sample' : ''))
  doc.setAuthor('Veilsame')
  doc.registerFontkit(fontkit)
  fontFile ||= readFile(path.join(process.cwd(), 'lib/report-font/AlmanacSubset.ttf'))
  const [body, display, italic] = await Promise.all([
    doc.embedFont(await fontFile),
    doc.embedFont(StandardFonts.TimesRoman),
    doc.embedFont(StandardFonts.TimesRomanItalic),
  ])
  const sections = reportSections(chart)
  let page, y
  const text = (value, x, baseline, font, size, color = ink) =>
    page.drawText(String(value), { x, y: baseline, font, size, color })
  const rule = (baseline, color = hairline) => page.drawLine({ start: { x: margin, y: baseline }, end: { x: paper[0] - margin, y: baseline }, thickness: .6, color })
  function sheet(runningTitle) {
    page = doc.addPage(paper)
    text('V E I L    /    A N N U A L   A L M A N A C', margin, 797, body, 9, ochre)
    text('2027', paper[0] - margin - 26, 797, body, 10, ochre)
    rule(784)
    text(runningTitle, margin, 43, body, 8.5, muted)
    text(String(doc.getPageCount()), paper[0] - margin - 12, 43, body, 9, ochre)
    rule(60)
    y = 743
  }
  const footer = sample ? 'Veilsame   /   Complete fictional sample' : 'Veilsame   /   Personal edition'
  sheet(footer)
  text('Personal BaZi', margin, 706, display, 47)
  text('& the Fire Goat year', margin, 653, italic, 47, ochre)
  text(sample ? 'Complete sample · Beijing birth chart' : 'Your personal birth chart and monthly reading', margin, 608, body, 14)
  text(chart.audit.clock.slice(0, chart.unknown ? 10 : 16) + '  /  ' + chart.audit.zone, margin, 579, body, 12, muted)
  text(chart.master.polarity + ' ' + chart.master.element + ' Day Master  ·  ' + chart.master.pinyin + ' ' + chart.master.glyph, margin, 555, body, 11, muted)
  rule(525)
  text('Contents', margin, 489, display, 27)
  sections.forEach((section, i) => {
    const base = 454 - 32 * i
    text(String(i + 1).padStart(2, '0'), margin, base, body, 10, ochre)
    text(section.title, margin + 34, base, body, 12)
  })
  text('A traditional interpretive model for personal reflection.', margin, 102, italic, 13, muted)

  let heading = ''
  function space(height) {
    if (y - height < 80) {
      sheet(footer)
      text(heading + ' · continued', margin, y, display, 21)
      y -= 34
    }
  }
  function paragraph(value) {
    for (const line of wrap(value, body, 11)) {
      space(17)
      text(line, margin, y, body, 11)
      y -= 17
    }
    y -= 5
  }
  for (const [i, section] of sections.entries()) {
    // Keep the evidence next to its summary, and each quarter together for printing.
    if (i !== 1) sheet(footer)
    else { space(140); y -= 6; rule(y); y -= 30 }
    heading = section.title
    text('S E C T I O N   ' + String(i + 1).padStart(2, '0'), margin, y, body, 9, ochre)
    y -= 34
    text(heading, margin, y, display, 29)
    y -= 31
    if (section.intro) paragraph(section.intro)
    for (const [j, item] of section.items.entries()) {
      if (section.id === 'months' && j && j % 3 === 0) {
        sheet(footer)
        text(heading + ' · continued', margin, y, display, 21)
        y -= 38
      }
      const itemSize = 13
      const titleLines = wrap(item.title, body, itemSize)
      const blockHeight = titleLines.length * 18 + item.lines.reduce((n, line) => n + wrap(line, body, 11).length * 17 + 5, 0) + 12
      space(Math.min(blockHeight, 630))
      for (const line of titleLines) { text(line, margin, y, body, itemSize, ochre); y -= 18 }
      for (const line of item.lines) paragraph(line)
      if (section.id === 'journal') {
        for (let row = 0; row < 3; row++) { y -= 17; rule(y) }
        y -= 16
      }
      y -= 10
    }
  }
  return doc.save()
}
