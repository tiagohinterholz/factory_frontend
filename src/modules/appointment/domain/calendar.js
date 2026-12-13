export const CALENDAR_HOURS = Array.from({ length: 14 }, (_, index) => index + 7)

export function startOfWeek(date) {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - start.getDay())
  return start
}

export function addDays(date, amount) {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

export function weekDays(weekStart) {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
}

export function toIsoDate(date) {
  const pad = (value) => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function weekRange(weekStart) {
  return { date_from: toIsoDate(weekStart), date_to: toIsoDate(addDays(weekStart, 6)) }
}

export function dayHourKey(isoDate, hour) {
  return `${isoDate}|${hour}`
}

export function groupByDayHour(appointments) {
  const groups = new Map()
  for (const appointment of appointments) {
    if (!appointment.date || !appointment.time) continue
    const key = dayHourKey(appointment.date, Number.parseInt(appointment.time, 10))
    const group = groups.get(key)
    if (group) group.push(appointment)
    else groups.set(key, [appointment])
  }
  for (const group of groups.values()) group.sort((a, b) => a.time.localeCompare(b.time))
  return groups
}
