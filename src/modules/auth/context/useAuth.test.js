import { createElement } from "react"
import { describe, it, expect, beforeEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { http, HttpResponse } from "msw"
import { server } from "@/test/msw/server"
import { API } from "@/test/msw/handlers"
import { AuthProvider } from "./AuthProvider"
import { useAuth } from "./auth-context"
import { authStorage } from "@/api/auth-storage"

let queryClient

const wrapper = ({ children }) =>
  createElement(
    QueryClientProvider,
    { client: queryClient },
    createElement(AuthProvider, null, children),
  )

beforeEach(() => {
  queryClient = new QueryClient()
})

describe("useAuth", () => {
  it("lança fora do <AuthProvider>", () => {
    expect(() => renderHook(() => useAuth())).toThrow(/AuthProvider/)
  })

  it("re-hidrata o usuário do localStorage no mount", () => {
    localStorage.setItem("user", JSON.stringify({ email: "a@a.com", business_id: 7 }))
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user.email).toBe("a@a.com")
  })

  it("sem business_id -> superusuário", () => {
    localStorage.setItem("user", JSON.stringify({ email: "s@s.com" }))
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.isSuperUser).toBe(true)
    expect(result.current.businessId).toBe(null)
  })

  it("com business_id -> não é superusuário", () => {
    localStorage.setItem("user", JSON.stringify({ email: "c@c.com", business_id: 3 }))
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.isSuperUser).toBe(false)
    expect(result.current.businessId).toBe(3)
  })

  it("login() grava a sessão e seta o user", async () => {
    // o backend não devolve mais `refresh` no corpo (vai no cookie HttpOnly)
    server.use(
      http.post(`${API}/usuarios/login/`, () =>
        HttpResponse.json({ access: "AT", email: "x@x.com", business_id: 9 }),
      ),
    )
    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await result.current.login({ email: "x@x.com", password: "p" })
    })

    expect(result.current.user.email).toBe("x@x.com")
    expect(result.current.isAuthenticated).toBe(true)
    expect(authStorage.getAccess()).toBe("AT")
    expect(localStorage.getItem("access")).toBe(null)
    expect(localStorage.getItem("refresh")).toBe(null)
  })

  it("logout() limpa a sessão", async () => {
    authStorage.setAccess("AT")
    localStorage.setItem("user", JSON.stringify({ email: "y@y.com" }))
    server.use(http.post(`${API}/usuarios/logout/`, () => new HttpResponse(null, { status: 204 })))

    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.isAuthenticated).toBe(true)

    await act(async () => {
      await result.current.logout()
    })

    expect(result.current.user).toBe(null)
    expect(authStorage.getAccess()).toBe(null)
    expect(localStorage.getItem("user")).toBe(null)
  })

  it("logout() descarta o cache de dados da sessão anterior", async () => {
    authStorage.setAccess("AT")
    localStorage.setItem("user", JSON.stringify({ email: "y@y.com", business_id: 1 }))
    server.use(http.post(`${API}/usuarios/logout/`, () => new HttpResponse(null, { status: 204 })))
    queryClient.setQueryData(["clients", "options"], [{ id: 1, display_name: "Cliente A" }])

    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await result.current.logout()
    })

    expect(queryClient.getQueryData(["clients", "options"])).toBeUndefined()
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0)
  })

  it("login() não reaproveita cache deixado por outra sessão", async () => {
    server.use(
      http.post(`${API}/usuarios/login/`, () =>
        HttpResponse.json({ access: "AT", email: "b@b.com", business_id: 2 }),
      ),
    )
    queryClient.setQueryData(["clients", "options"], [{ id: 1, display_name: "Cliente A" }])

    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await result.current.login({ email: "b@b.com", password: "p" })
    })

    expect(queryClient.getQueryData(["clients", "options"])).toBeUndefined()
    expect(result.current.user.email).toBe("b@b.com")
  })

  it("login() com falha mantém o cache intacto", async () => {
    server.use(
      http.post(`${API}/usuarios/login/`, () =>
        HttpResponse.json({ detail: "credenciais inválidas" }, { status: 400 }),
      ),
    )
    queryClient.setQueryData(["landing"], { ok: true })

    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await expect(result.current.login({ email: "x@x.com", password: "errada" })).rejects.toThrow()
    })

    expect(queryClient.getQueryData(["landing"])).toEqual({ ok: true })
    expect(result.current.isAuthenticated).toBe(false)
  })

  it("logout em outra aba derruba a sessão desta", () => {
    localStorage.setItem("user", JSON.stringify({ email: "y@y.com", business_id: 1 }))
    authStorage.setAccess("AT")
    queryClient.setQueryData(["clients", "options"], [{ id: 1 }])
    const { result } = renderHook(() => useAuth(), { wrapper })

    act(() => {
      localStorage.removeItem("user")
      window.dispatchEvent(
        new StorageEvent("storage", { key: "user", newValue: null, storageArea: localStorage }),
      )
    })

    expect(result.current.isAuthenticated).toBe(false)
    expect(authStorage.getAccess()).toBe(null)
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0)
  })

  it("login com outro usuário em outra aba troca o usuário desta", () => {
    localStorage.setItem("user", JSON.stringify({ email: "y@y.com", business_id: 1 }))
    authStorage.setAccess("AT")
    const { result } = renderHook(() => useAuth(), { wrapper })

    const other = JSON.stringify({ email: "z@z.com", business_id: 2 })
    act(() => {
      localStorage.setItem("user", other)
      window.dispatchEvent(
        new StorageEvent("storage", { key: "user", newValue: other, storageArea: localStorage }),
      )
    })

    expect(result.current.user.email).toBe("z@z.com")
    expect(authStorage.getAccess()).toBe(null)
  })
})
