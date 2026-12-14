import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react"
import { X } from "lucide-react"

export function ModalFrame({ open, onClose, className, children }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-[110]">
      <DialogBackdrop className="fixed inset-0 bg-slate-900/40" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className={`w-full rounded-2xl bg-white shadow-xl ${className}`}>
          <div className="contents" onSubmit={(event) => event.stopPropagation()}>
            {children}
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}

export default function Modal({ open, onClose, title, footer, children, maxWidth = "max-w-lg" }) {
  return (
    <ModalFrame open={open} onClose={onClose} className={`flex max-h-[85vh] flex-col ${maxWidth}`}>
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
        <DialogTitle as="h3" className="font-bold text-slate-800">
          {title}
        </DialogTitle>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="-mr-1.5 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="overflow-y-auto px-6 py-4">{children}</div>

      {footer && (
        <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">{footer}</div>
      )}
    </ModalFrame>
  )
}
