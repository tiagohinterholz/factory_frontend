import { describe, it, expect, vi, beforeEach } from "vitest"
import { act, renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter } from "react-router-dom"
import { z } from "zod"
import { ToastContext } from "@/modules/core/feedback/toast-context"
import { useDetailForm } from "./useDetailForm"

const toast = { success: vi.fn(), error: vi.fn(), info: vi.fn() }
const schema = z.object({ name: z.string(), notes: z.string() })
const toForm = (record) => ({ name: record.name, notes: record.notes })

function setup({ queryFn, mergeServerChanges, queryClient } = {}) {
  const client = queryClient ?? new QueryClient({ defaultOptions: { queries: { retry: false } } })
  function Wrapper({ children }) {
    return (
      <QueryClientProvider client={client}>
        <ToastContext.Provider value={toast}>
          <MemoryRouter>{children}</MemoryRouter>
        </ToastContext.Provider>
      </QueryClientProvider>
    )
  }
  const rendered = renderHook(
    () =>
      useDetailForm({
        queryKey: ["things", "detail", "1"],
        queryFn,
        toForm,
        mergeServerChanges,
        schema,
        defaultValues: { name: "", notes: "" },
        submit: vi.fn(),
        invalidate: [["things"]],
      }),
    { wrapper: Wrapper },
  )
  return { ...rendered, queryClient: client }
}

describe("useDetailForm", () => {
  beforeEach(() => vi.clearAllMocks())

  it("carrega o detalhe e preenche o form", async () => {
    const { result } = setup({
      queryFn: () => Promise.resolve({ name: "Ana", notes: "" }),
    })

    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.form.getValues("name")).toBe("Ana")
    expect(result.current.data).toEqual({ name: "Ana", notes: "" })
  })

  it("refetch com o form intocado acompanha o servidor", async () => {
    let record = { name: "Ana", notes: "" }
    const { result, queryClient } = setup({ queryFn: () => Promise.resolve(record) })
    await waitFor(() => expect(result.current.form.getValues("name")).toBe("Ana"))

    record = { name: "Ana Lima", notes: "[COMPRAR PEÇA]" }
    await act(() => queryClient.invalidateQueries({ queryKey: ["things"] }))

    await waitFor(() => expect(result.current.form.getValues("name")).toBe("Ana Lima"))
    expect(result.current.form.getValues("notes")).toBe("[COMPRAR PEÇA]")
  })

  it("refetch com edição em andamento não apaga o que foi digitado e delega a mescla", async () => {
    let record = { name: "Ana", notes: "" }
    const mergeServerChanges = vi.fn()
    const { result, queryClient } = setup({
      queryFn: () => Promise.resolve(record),
      mergeServerChanges,
    })
    await waitFor(() => expect(result.current.form.getValues("name")).toBe("Ana"))

    act(() => result.current.form.setValue("name", "Digitando", { shouldDirty: true }))
    record = { name: "Ana", notes: "[COMPRAR PEÇA]" }
    await act(() => queryClient.invalidateQueries({ queryKey: ["things"] }))

    await waitFor(() => expect(mergeServerChanges).toHaveBeenCalledWith(expect.anything(), record))
    expect(result.current.form.getValues("name")).toBe("Digitando")
  })

  it("falha ao carregar mostra o erro uma vez", async () => {
    const { result } = setup({ queryFn: () => Promise.reject(new Error("boom")) })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(toast.error).toHaveBeenCalledTimes(1)
  })

  it("com o detalhe já no cache, abre sem 'carregando'", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
    })
    queryClient.setQueryData(["things", "detail", "1"], { name: "Ana", notes: "" })
    const queryFn = vi.fn()

    const { result } = setup({ queryFn, queryClient })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.form.getValues("name")).toBe("Ana")
    expect(queryFn).not.toHaveBeenCalled()
  })
})
