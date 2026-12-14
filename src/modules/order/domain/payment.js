export const PAYMENT_METHOD_OPTIONS = [
  { id: "pix", name: "Pix" },
  { id: "cartao", name: "Cartão" },
  { id: "dinheiro", name: "Dinheiro" },
  { id: "deposito", name: "Depósito" },
  { id: "cheque", name: "Cheque" },
]

export const MAX_INSTALLMENTS = 24

export function paymentLabel(payment) {
  if (!payment?.payment_method) return ""
  const name =
    payment.payment_method_display ??
    PAYMENT_METHOD_OPTIONS.find((option) => option.id === payment.payment_method)?.name ??
    payment.payment_method
  return payment.payment_method === "cartao" && payment.installments
    ? `${name} ${payment.installments}x`
    : name
}

export const FISCAL_NOTE_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  ISSUED: "issued",
  FAILED: "failed",
  CANCELLED: "cancelled",
}

const FISCAL_STATUS = {
  [FISCAL_NOTE_STATUS.PENDING]: { label: "Pendente", tone: "bg-amber-100 text-amber-700" },
  [FISCAL_NOTE_STATUS.PROCESSING]: { label: "Processando", tone: "bg-sky-100 text-sky-700" },
  [FISCAL_NOTE_STATUS.ISSUED]: { label: "Emitida", tone: "bg-emerald-100 text-emerald-700" },
  [FISCAL_NOTE_STATUS.FAILED]: { label: "Falhou", tone: "bg-rose-100 text-rose-700" },
  [FISCAL_NOTE_STATUS.CANCELLED]: { label: "Cancelada", tone: "bg-slate-100 text-slate-600" },
}

export const fiscalNoteInProgress = (status) =>
  status === FISCAL_NOTE_STATUS.PENDING || status === FISCAL_NOTE_STATUS.PROCESSING

export function fiscalStatusInfo(status) {
  return FISCAL_STATUS[status] ?? null
}
