// Único lugar que conhece a sessão. Quem precisa de token/usuário passa por aqui.
//
// O `refresh` NÃO fica aqui: ele vive num cookie HttpOnly setado pelo backend
// e o navegador o anexa sozinho nas rotas de /usuarios/. JS nunca o vê.

const USER = "user"

localStorage.removeItem("access")

let access = null

export const authStorage = {
  getAccess() {
    return access
  },

  getUser() {
    try {
      const raw = localStorage.getItem(USER)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  setSession({ access: nextAccess, user }) {
    if (nextAccess !== undefined) access = nextAccess
    if (user !== undefined) localStorage.setItem(USER, JSON.stringify(user))
  },

  setAccess(nextAccess) {
    access = nextAccess
  },

  clear() {
    access = null
    localStorage.removeItem(USER)
  },

  onUserChange(callback) {
    function handleStorage(event) {
      if (event.storageArea !== localStorage) return
      if (event.key !== USER && event.key !== null) return
      access = null
      callback(authStorage.getUser())
    }
    window.addEventListener("storage", handleStorage)
    return () => window.removeEventListener("storage", handleStorage)
  },
}
