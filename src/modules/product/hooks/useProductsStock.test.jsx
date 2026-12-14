import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useProductsStock } from "./useProductsStock"
import { ProductService } from "@/modules/product/services/product"

function Wrapper({ children }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

describe("useProductsStock", () => {
  beforeEach(() => vi.restoreAllMocks())

  it("busca só os produtos das linhas, uma vez por produto, e devolve estoque por id", async () => {
    const stock = { 40: 9, 41: 0 }
    vi.spyOn(ProductService, "getProductById").mockImplementation((id) =>
      Promise.resolve({ id: Number(id), stock_quantity: stock[id] }),
    )

    const { result } = renderHook(() => useProductsStock([40, "41", 40, null]), {
      wrapper: Wrapper,
    })

    await waitFor(() => expect(result.current.size).toBe(2))
    expect(result.current.get("40")).toBe(9)
    expect(result.current.get("41")).toBe(0)
    expect(ProductService.getProductById).toHaveBeenCalledTimes(2)
  })

  it("sem linhas, não busca nada", () => {
    const spy = vi.spyOn(ProductService, "getProductById")

    const { result } = renderHook(() => useProductsStock([]), { wrapper: Wrapper })

    expect(result.current.size).toBe(0)
    expect(spy).not.toHaveBeenCalled()
  })
})
