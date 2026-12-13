import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useAppointment } from "./useAppointment"
import { AppointmentService } from "@/modules/appointment/services/appointment"

const WEEK = new Date(2026, 11, 13)

function Wrapper({ children }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

describe("useAppointment", () => {
  beforeEach(() => vi.restoreAllMocks())

  it("pede só a semana visível ao back, com todas as páginas dela", async () => {
    const firstPage = Array.from({ length: 500 }, (_, i) => ({
      id: i + 1,
      date: "2026-12-14",
      time: "08:00:00",
    }))
    const last = { id: 501, date: "2026-12-19", time: "10:00:00" }

    vi.spyOn(AppointmentService, "getAppointment").mockImplementation(({ page }) =>
      Promise.resolve(
        page === 1 ? { results: firstPage, count: 501 } : { results: [last], count: 501 },
      ),
    )

    const { result } = renderHook(() => useAppointment(WEEK), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.loading).toBe(false))

    const range = { date_from: "2026-12-13", date_to: "2026-12-19" }
    expect(AppointmentService.getAppointment).toHaveBeenCalledWith({
      page: 1,
      page_size: 500,
      ...range,
    })
    expect(AppointmentService.getAppointment).toHaveBeenCalledWith({
      page: 2,
      page_size: 500,
      ...range,
    })
    expect(result.current.appointments).toHaveLength(501)
  })

  it("depois de carregar, pré-busca a semana anterior e a seguinte", async () => {
    vi.spyOn(AppointmentService, "getAppointment").mockResolvedValue({ results: [], count: 0 })

    renderHook(() => useAppointment(WEEK), { wrapper: Wrapper })

    await waitFor(() =>
      expect(AppointmentService.getAppointment).toHaveBeenCalledWith(
        expect.objectContaining({ date_from: "2026-12-06", date_to: "2026-12-12" }),
      ),
    )
    expect(AppointmentService.getAppointment).toHaveBeenCalledWith(
      expect.objectContaining({ date_from: "2026-12-20", date_to: "2026-12-26" }),
    )
  })

  it("trocar de semana mantém a anterior na tela, marcada como atualizando", async () => {
    let release
    vi.spyOn(AppointmentService, "getAppointment").mockImplementation(({ date_from }) =>
      date_from === "2027-01-03"
        ? new Promise((resolve) => {
            release = () => resolve({ results: [{ id: 9 }], count: 1 })
          })
        : Promise.resolve({ results: [{ id: 1 }], count: 1 }),
    )

    const { result, rerender } = renderHook(({ week }) => useAppointment(week), {
      wrapper: Wrapper,
      initialProps: { week: WEEK },
    })
    await waitFor(() => expect(result.current.appointments).toEqual([{ id: 1 }]))

    rerender({ week: new Date(2027, 0, 3) })

    expect(result.current.updating).toBe(true)
    expect(result.current.appointments).toEqual([{ id: 1 }])

    release()
    await waitFor(() => expect(result.current.appointments).toEqual([{ id: 9 }]))
    expect(result.current.updating).toBe(false)
  })

  it("erro na busca vai pra `error`, sem quebrar", async () => {
    vi.spyOn(AppointmentService, "getAppointment").mockRejectedValue(new Error("boom"))

    const { result } = renderHook(() => useAppointment(WEEK), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error))
    expect(result.current.appointments).toEqual([])
  })
})
