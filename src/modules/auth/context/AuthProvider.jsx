import { useState, useMemo, useCallback, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { AuthService } from "@/modules/auth/services/auth"
import { authStorage } from "@/api/auth-storage"
import { AuthContext } from "./auth-context"

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authStorage.getUser())
  const queryClient = useQueryClient()

  useEffect(
    () =>
      authStorage.onUserChange((nextUser) => {
        queryClient.clear()
        setUser(nextUser)
      }),
    [queryClient],
  )

  const login = useCallback(
    async (credentials) => {
      const data = await AuthService.login(credentials)
      queryClient.clear()
      authStorage.setSession({ access: data.access, user: data })
      setUser(data)
      return data
    },
    [queryClient],
  )

  const logout = useCallback(async () => {
    await AuthService.logout()
    authStorage.clear()
    queryClient.clear()
    setUser(null)
  }, [queryClient])

  // Sem useMemo, `value` seria um objeto novo a cada render do Provider
  // e re-renderizaria todos os consumidores à toa.
  const value = useMemo(() => ({ user, login, logout }), [user, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
