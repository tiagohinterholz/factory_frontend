import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { z } from "zod"
import { ToastProvider } from "@/modules/core/feedback/ToastProvider"
import { useResourceForm } from "./useResourceForm"

const { navigateSpy } = vi.hoisted(() => ({ navigateSpy: vi.fn() }))

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => navigateSpy }
})

const schema = z.object({ name: z.string().min(1, "Obrigatório") })

const wrapper = ({ children }) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter>{children}</MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}

// O formState do RHF é um proxy: só re-renderiza pros campos lidos durante o
// render. Tocar em `errors` aqui garante que o result.current acompanhe.
function useFormUnderTest(options) {
  const value = useResourceForm(options)
  void value.form.formState.errors
  return value
}

const render = (options) =>
  renderHook(() => useFormUnderTest({ invalidate: [], ...options }), { wrapper })

beforeEach(() => navigateSpy.mockClear())

describe("useResourceForm", () => {
  it("submit válido -> chama submit e navega", async () => {
    const submit = vi.fn().mockResolvedValue(undefined)
    const { result } = render({ schema, defaultValues: { name: "" }, submit, redirectTo: "/lista" })

    act(() => result.current.form.setValue("name", "Ana"))
    await act(async () => {
      await result.current.onSubmit()
    })

    expect(submit).toHaveBeenCalledWith({ name: "Ana" })
    expect(navigateSpy).toHaveBeenCalledWith("/lista", { replace: true })
  })

  it("redirectTo como função -> navega com base no resultado do submit", async () => {
    const submit = vi.fn().mockResolvedValue({ id: 42 })
    const { result } = render({
      schema,
      defaultValues: { name: "" },
      submit,
      redirectTo: (created) => `/orcamentos/${created.id}`,
    })

    act(() => result.current.form.setValue("name", "Ana"))
    await act(async () => {
      await result.current.onSubmit()
    })

    expect(navigateSpy).toHaveBeenCalledWith("/orcamentos/42", { replace: true })
  })

  it("submit inválido -> não chama submit, seta erro do schema", async () => {
    const submit = vi.fn()
    const { result } = render({ schema, defaultValues: { name: "" }, submit })

    await act(async () => {
      await result.current.onSubmit()
    })

    expect(submit).not.toHaveBeenCalled()
    expect(result.current.form.formState.errors.name?.message).toBe("Obrigatório")
  })

  it("erro do servidor por campo -> form.setError, sem navegar", async () => {
    const submit = vi.fn().mockRejectedValue({
      response: { status: 400, data: { name: ["Já existe."] } },
    })
    const { result } = render({ schema, defaultValues: { name: "" }, submit })

    act(() => result.current.form.setValue("name", "Ana"))
    await act(async () => {
      await result.current.onSubmit()
    })

    expect(result.current.form.formState.errors.name?.message).toBe("Já existe.")
    expect(navigateSpy).not.toHaveBeenCalled()
  })

  it("sem redirectTo: onSuccess roda e o form fica na mesma página", async () => {
    const submit = vi.fn().mockResolvedValue({ id: 1 })
    const onSuccess = vi.fn()
    const { result } = render({ schema, defaultValues: { name: "" }, submit, onSuccess })

    act(() => result.current.form.setValue("name", "Ana"))
    await act(async () => {
      await result.current.onSubmit()
    })

    expect(onSuccess).toHaveBeenCalledWith({ id: 1 })
    expect(navigateSpy).not.toHaveBeenCalled()
  })

  it("depois de salvar, um reset() em branco não volta pro valor de antes do save", async () => {
    const submit = vi.fn().mockResolvedValue(undefined)
    const { result } = render({ schema, defaultValues: { name: "Original" }, submit })

    act(() => result.current.form.setValue("name", "Editado"))
    await act(async () => {
      await result.current.onSubmit()
    })
    act(() => result.current.form.reset())

    expect(result.current.form.getValues("name")).toBe("Editado")
  })

  it("sem invalidate, falha alto em dev em vez de invalidar o cache inteiro", () => {
    expect(() =>
      renderHook(() => useResourceForm({ schema, defaultValues: { name: "" }, submit: vi.fn() }), {
        wrapper,
      }),
    ).toThrow(/invalidate/)
  })

  it("invalida só as keys pedidas", async () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData(["orders"], [])
    queryClient.setQueryData(["clients"], [])
    const ownWrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <MemoryRouter>{children}</MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    )
    const { result } = renderHook(
      () =>
        useFormUnderTest({
          schema,
          defaultValues: { name: "x" },
          submit: vi.fn().mockResolvedValue({}),
          invalidate: [["orders"]],
        }),
      { wrapper: ownWrapper },
    )

    await act(async () => {
      await result.current.onSubmit()
    })

    expect(queryClient.getQueryState(["orders"]).isInvalidated).toBe(true)
    expect(queryClient.getQueryState(["clients"]).isInvalidated).toBe(false)
  })
})
