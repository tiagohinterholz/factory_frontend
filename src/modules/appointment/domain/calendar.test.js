import { describe, it, expect } from "vitest"
import { startOfWeek, weekDays, weekRange, toIsoDate, dayHourKey, groupByDayHour } from "./calendar"

describe("calendar", () => {
  it("startOfWeek volta pro domingo à meia-noite, local", () => {
    const start = startOfWeek(new Date(2026, 11, 17, 15, 30))

    expect(toIsoDate(start)).toBe("2026-12-13")
    expect(start.getHours()).toBe(0)
  })

  it("domingo é o próprio início da semana", () => {
    expect(toIsoDate(startOfWeek(new Date(2026, 11, 13, 8)))).toBe("2026-12-13")
  })

  it("weekDays devolve os 7 dias, atravessando a virada de mês/ano", () => {
    const days = weekDays(startOfWeek(new Date(2026, 11, 31)))

    expect(days.map(toIsoDate)).toEqual([
      "2026-12-27",
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ])
  })

  it("weekRange vai de domingo a sábado, inclusivo, em YYYY-MM-DD", () => {
    expect(weekRange(startOfWeek(new Date(2026, 11, 17)))).toEqual({
      date_from: "2026-12-13",
      date_to: "2026-12-19",
    })
  })

  it("groupByDayHour agrupa por dia e hora cheia e ordena pelo horário", () => {
    const groups = groupByDayHour([
      { id: 1, date: "2026-12-14", time: "09:45:00" },
      { id: 2, date: "2026-12-14", time: "09:05:00" },
      { id: 3, date: "2026-12-14", time: "10:00:00" },
      { id: 4, date: "2026-12-15", time: "09:00:00" },
    ])

    expect(groups.get(dayHourKey("2026-12-14", 9)).map((item) => item.id)).toEqual([2, 1])
    expect(groups.get(dayHourKey("2026-12-14", 10)).map((item) => item.id)).toEqual([3])
    expect(groups.get(dayHourKey("2026-12-15", 9)).map((item) => item.id)).toEqual([4])
    expect(groups.get(dayHourKey("2026-12-15", 10))).toBeUndefined()
  })

  it("groupByDayHour ignora registro sem data ou hora", () => {
    const groups = groupByDayHour([{ id: 1, date: "2026-12-14", time: null }, { id: 2 }])

    expect(groups.size).toBe(0)
  })
})
