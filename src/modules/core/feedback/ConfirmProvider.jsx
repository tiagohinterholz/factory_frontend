import { lazy, Suspense, useState, useCallback, useRef } from "react"
import { ConfirmContext } from "./confirm-context"

const ConfirmDialog = lazy(() => import("./ConfirmDialog"))

export function ConfirmProvider({ children }) {
  const [state, setState] = useState({ open: false, options: {} })
  const resolver = useRef(null)

  const confirm = useCallback((options = {}) => {
    setState({ open: true, options })
    return new Promise((resolve) => {
      resolver.current = resolve
    })
  }, [])

  const settle = useCallback((result) => {
    setState((current) => ({ ...current, open: false }))
    resolver.current?.(result)
    resolver.current = null
  }, [])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state.open && (
        <Suspense fallback={null}>
          <ConfirmDialog
            open
            options={state.options}
            onConfirm={() => settle(true)}
            onCancel={() => settle(false)}
          />
        </Suspense>
      )}
    </ConfirmContext.Provider>
  )
}
