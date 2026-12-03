const minute = 60000

// wall is the recorded civil time encoded as UTC fields, before zone conversion.
export function resolveClock(wall, zone) {
  if (typeof zone === 'string' && /^[+-]/.test(zone)) {
    const parts = /^([+-])(\d{2}):([0-5]\d)$/.exec(zone)
    if (!parts || Number(parts[2]) > 23) {
      throw new Error('Enter a UTC offset such as +05:30 or -04:00.')
    }
    const offset =
      (parts[1] === '-' ? -1 : 1) * (60 * Number(parts[2]) + Number(parts[3]))
    return {
      instant: wall - offset * minute,
      offset,
      standard: offset,
      repeated: false,
    }
  }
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
