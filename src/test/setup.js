import "@testing-library/jest-dom/vitest"
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest"
import { cleanup } from "@testing-library/react"
import { server } from "./msw/server"
import { authStorage } from "@/api/auth-storage"

// jsdom não tem esses — Headless UI (floating-ui) usa no posicionamento do dropdown.
if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = vi.fn()
}

const nativeFocus = HTMLElement.prototype.focus
HTMLElement.prototype.focus = function focus(options) {
  for (let node = this; node; node = node.parentElement) {
    if (node.inert) return
  }
  nativeFocus.call(this, options)
}

// Falha o teste se ele bater num endpoint que ninguém mockou.
beforeAll(() => server.listen({ onUnhandledRequest: "error" }))

beforeEach(() => authStorage.setAccess("test-access"))

afterEach(() => {
  server.resetHandlers()
  cleanup()
  localStorage.clear()
  authStorage.clear()
})

afterAll(() => server.close())
