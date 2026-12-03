export async function downloadCard(master, archetype, balance, colors) {
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const c = canvas.getContext('2d')
  if (!c) throw new Error('Canvas is unavailable in this browser.')
  c.fillStyle = '#0a0806'
  c.fillRect(0, 0, 1080, 1920)
  c.strokeStyle = '#c9a84c'
  for (const inset of [38, 48, 65])
    c.strokeRect(inset, inset, 1080 - inset * 2, 1920 - inset * 2)
  c.textAlign = 'center'
  function write(value, y, font, color = '#e8c97a') {
    c.fillStyle = color
    c.font = font
    c.fillText(value, 540, y, 880)
  }
  write('V E I L', 220, '64px Cinzel,serif')
  for (const radius of [145, 154, 190]) {
    c.beginPath()
    c.arc(540, 540, radius, 0, Math.PI * 2)
    c.stroke()
  }
  write(master.glyph, 600, '152px serif')
  write(archetype, 855, '84px "EB Garamond",serif', '#f3ece0')
  write(
    master.name + ' · ' + master.polarity + ' ' + master.element,
    945,
    '46px Cinzel,serif',
  )
  write('FIVE ELEMENTS AURA', 1130, '36px Cinzel,serif')
  balance.forEach(({ element, percent }, i) => {
    const y = 1225 + i * 100
    c.font = '34px serif'
    c.textAlign = 'left'
    c.fillStyle = '#f3ece0'
    c.fillText(element, 145, y)
    c.textAlign = 'right'
    c.fillText(percent + '%', 935, y)
    c.fillStyle = '#332c21'
    c.fillRect(145, y + 20, 790, 8)
    c.fillStyle = colors[i]
    c.fillRect(145, y + 20, (790 * percent) / 100, 8)
  })
  c.textAlign = 'center'
  write('veilsame.com', 1790, '32px Cinzel,serif')
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = 'veil-five-elements.png'
  a.click()
}
