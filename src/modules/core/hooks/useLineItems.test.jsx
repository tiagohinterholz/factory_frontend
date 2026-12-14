import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ToastContext } from "@/modules/core/feedback/toast-context"
import { ConfirmContext } from "@/modules/core/feedback/confirm-context"
import { useLineItems } from "./useLineItems"

const toast = { success: vi.fn(), error: vi.fn(), info: vi.fn() }

function setup(options) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const invalidate = vi.spyOn(queryClient, "invalidateQueries")
  function Wrapper({ children }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ToastContext.Provider value={toast}>
          <ConfirmContext.Provider value={vi.fn()}>{children}</ConfirmContext.Provider>
        </ToastContext.Provider>
      </QueryClientProvider>
    )
  }
  const { result } = renderHook(() => useLineItems(options), { wrapper: Wrapper })
  return { result, invalidate }
}

describe("useLineItems", () => {
  beforeEach(() => vi.clearAllMocks())

  it("adicionar chama o serviço, invalida o que o item afeta e devolve true", async () => {
    const create = vi.fn().mockResolvedValue({ id: 1 })
    const affected = vi.fn(() => [["orders"], ["products", "detail", "40"]])
    const { result, invalidate } = setup({ create, affected })

    let added
    await act(async () => {
      added = await result.current.add({ product_id: "40", quantity: 1 })
    })

    expect(added).toBe(true)
    expect(create).toHaveBeenCalledWith({ product_id: "40", quantity: 1 })
    expect(affected).toHaveBeenCalledWith({ payload: { product_id: "40", quantity: 1 } })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["orders"] })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["products", "detail", "40"] })
  })

  it("editar e remover passam o id da linha pro serviço e pro affected", async () => {
    const update = vi.fn().mockResolvedValue({})
    const remove = vi.fn().mockResolvedValue(undefined)
    const affected = vi.fn(() => [])
    const { result } = setup({ update, remove, affected })

    let updated
    let removed
    await act(async () => {
      updated = await result.current.update(300, { quantity: 2 })
      removed = await result.current.remove(300)
    })

    expect(updated).toBe(true)
    expect(removed).toBe(true)
    expect(update).toHaveBeenCalledWith(300, { quantity: 2 })
    expect(remove).toHaveBeenCalledWith(300)
    expect(affected).toHaveBeenCalledWith({ itemId: 300, payload: { quantity: 2 } })
    expect(affected).toHaveBeenCalledWith({ itemId: 300 })
  })

  it("erro do serviço vira toast com a mensagem de fallback, devolve false e não invalida", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const create = vi.fn().mockRejectedValue({ response: { status: 400, data: {} } })
    const affected = vi.fn(() => [["orders"]])
    const { result, invalidate } = setup({
      create,
      affected,
      errors: { create: "Erro ao adicionar produto" },
    })

    let added
    await act(async () => {
      added = await result.current.add({ product_id: "40" })
    })

    expect(added).toBe(false)
    expect(toast.error).toHaveBeenCalledWith("Erro ao adicionar produto")
    expect(invalidate).not.toHaveBeenCalled()
  })
})
