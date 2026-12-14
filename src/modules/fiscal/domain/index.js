import { FISCAL_NOTE_STATUS, fiscalStatusInfo } from "@/modules/order/domain"

export const fiscalNoteKeys = {
  all: ["fiscal-notes"],
  lists: () => [...fiscalNoteKeys.all, "list"],
  list: (params) => [...fiscalNoteKeys.lists(), params],
}

export const FISCAL_STATUS_OPTIONS = [
  FISCAL_NOTE_STATUS.ISSUED,
  FISCAL_NOTE_STATUS.PROCESSING,
  FISCAL_NOTE_STATUS.PENDING,
  FISCAL_NOTE_STATUS.FAILED,
  FISCAL_NOTE_STATUS.CANCELLED,
].map((status) => ({ id: status, name: fiscalStatusInfo(status).label }))

export const fiscalNoteStatusTone = (status) =>
  fiscalStatusInfo(status)?.tone ?? "bg-slate-100 text-slate-600"
