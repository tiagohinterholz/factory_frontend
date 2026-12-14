import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useOrderOptionsByVehicle } from "./options"
import { OrderService } from "@/modules/order/services/order"

function Wrapper({ children }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

describe("useOrderOptionsByVehicle", () => {
  beforeEach(() => vi.restoreAllMocks())

  it("sem veículo, não busca e não fica carregando", () => {
    const spy = vi.spyOn(OrderService, "getOrder")

    const { result } = renderHook(() => useOrderOptionsByVehicle(""), { wrapper: Wrapper })

    expect(result.current).toEqual({ orders: [], loading: false })
    expect(spy).not.toHaveBeenCalled()
  })

  it("com veículo, filtra no servidor por vehicle_id", async () => {
    vi.spyOn(OrderService, "getOrder").mockResolvedValue({ results: [{ id: 7 }], count: 1 })

    const { result } = renderHook(() => useOrderOptionsByVehicle("9"), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.orders).toEqual([{ id: 7 }])
    expect(OrderService.getOrder).toHaveBeenCalledWith({
      page: 1,
      page_size: 500,
      vehicle_id: "9",
    })
  })
})
