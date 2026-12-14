import { DialogTitle } from "@headlessui/react"
import { AlertTriangle } from "lucide-react"
import { ModalFrame } from "@/modules/core/components/Modal"

export default function ConfirmDialog({ open, options, onConfirm, onCancel }) {
  const {
    title = "Confirmar ação",
    message,
    confirmText = "Confirmar",
    cancelText = "Cancelar",
    danger = false,
  } = options

  return (
    <ModalFrame open={open} onClose={onCancel} className="max-w-sm p-6">
      <div className="flex items-start gap-3">
        {danger && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
        )}
        <div className="flex-1">
          <DialogTitle as="h3" className="font-bold text-slate-800">
            {title}
          </DialogTitle>
          {message && <p className="mt-1 text-sm text-slate-500">{message}</p>}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          {cancelText}
        </button>
        <button
          type="button"
          autoFocus
          onClick={onConfirm}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            danger
              ? "bg-rose-600 text-white hover:bg-rose-700"
              : "bg-brand text-brand-fg hover:bg-brand-hover"
          }`}
        >
          {confirmText}
        </button>
      </div>
    </ModalFrame>
  )
}
