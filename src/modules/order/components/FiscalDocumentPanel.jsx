import { FileText, Loader2, ExternalLink, AlertTriangle } from "lucide-react"
import {
  FISCAL_DOCUMENTS,
  useOrderFiscalDocument,
} from "@/modules/order/hooks/useOrderFiscalDocument"
import { FISCAL_NOTE_STATUS, fiscalNoteInProgress } from "@/modules/order/domain"
import { usePermissions } from "@/modules/auth/hooks/usePermissions"
import ErrorDetailButton from "@/modules/core/components/ErrorDetailButton"
import FiscalNoteDocuments from "@/modules/order/components/FiscalNoteDocuments"

const STATUS_LABEL = {
  [FISCAL_NOTE_STATUS.PENDING]: "Na fila",
  [FISCAL_NOTE_STATUS.PROCESSING]: "Emitindo…",
  [FISCAL_NOTE_STATUS.ISSUED]: "Emitida",
  [FISCAL_NOTE_STATUS.FAILED]: "Falhou",
  [FISCAL_NOTE_STATUS.CANCELLED]: "Cancelada",
}

const PANEL = {
  product: { title: "Nota Fiscal (NF-e)", permission: "canEmitFiscalNote" },
  service: { title: "Nota de Serviço (NFS-e)", permission: "canEmitServiceFiscalNote" },
}

const STATUS_TONE = {
  [FISCAL_NOTE_STATUS.PENDING]: "bg-warn-subtle text-warn",
  [FISCAL_NOTE_STATUS.PROCESSING]: "bg-warn-subtle text-warn",
  [FISCAL_NOTE_STATUS.ISSUED]: "bg-ok-subtle text-ok",
  [FISCAL_NOTE_STATUS.FAILED]: "bg-danger-subtle text-danger",
  [FISCAL_NOTE_STATUS.CANCELLED]: "bg-slate-100 text-slate-600",
}

export default function FiscalDocumentPanel({ orderId, kind }) {
  const permissions = usePermissions()
  const canEmit = permissions[PANEL[kind].permission]
  const { label } = FISCAL_DOCUMENTS[kind]
  const { note, loading, emit, emitting } = useOrderFiscalDocument(orderId, kind)

  const working = note && fiscalNoteInProgress(note.status)

  return (
    <div className="card-premium">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 bg-brand-subtle rounded-lg flex items-center justify-center text-brand border border-line">
          <FileText className="w-4 h-4" />
        </div>
        <h3 className="font-semibold text-ink">{PANEL[kind].title}</h3>
        {note && (
          <div className="ml-auto flex items-center gap-1.5">
            {note.status === FISCAL_NOTE_STATUS.FAILED && (
              <ErrorDetailButton
                message={note.error_message || "A emissão falhou."}
                label={label}
              />
            )}
            <span
              className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                STATUS_TONE[note.status] || "bg-slate-100 text-slate-600"
              }`}
            >
              {STATUS_LABEL[note.status] || note.status}
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="w-4 h-4 animate-spin" /> Carregando…
        </div>
      ) : !note ? (
        <div className="space-y-3">
          <p className="text-sm text-muted">Nenhuma {label} solicitada para esta ordem.</p>
          {canEmit && (
            <button
              type="button"
              onClick={() => emit()}
              disabled={emitting}
              className="btn-primary !py-2 disabled:opacity-60 disabled:pointer-events-none"
            >
              {emitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              Emitir {label}
            </button>
          )}
        </div>
      ) : working ? (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="w-4 h-4 animate-spin" /> Emissão em andamento — atualiza sozinho.
        </div>
      ) : note.status === FISCAL_NOTE_STATUS.ISSUED ? (
        <div className="space-y-2 text-sm">
          {note.number && (
            <p className="text-muted">
              Número <span className="text-ink font-medium tabular-nums">{note.number}</span>
            </p>
          )}
          {note.access_key && (
            <p className="text-muted break-all">
              Chave <span className="text-ink font-medium tabular-nums">{note.access_key}</span>
            </p>
          )}
          <div className="flex gap-2 pt-1">
            {note.has_xml && (
              <FiscalNoteDocuments kind={kind} orderId={orderId} number={note.number} />
            )}
            {!note.has_xml && note.danfe_url && (
              <a
                href={note.danfe_url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[13px] font-medium text-muted hover:bg-ground hover:text-ink transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" /> DANFE
              </a>
            )}
            {!note.has_xml && note.xml_url && (
              <a
                href={note.xml_url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[13px] font-medium text-muted hover:bg-ground hover:text-ink transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" /> XML
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-start gap-2 text-sm text-danger">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>A emissão falhou. Use o ícone ao lado do status acima para ver o motivo.</span>
          </div>
          {canEmit && (
            <button
              type="button"
              onClick={() => emit()}
              disabled={emitting}
              className="btn-primary !py-2 disabled:opacity-60 disabled:pointer-events-none"
            >
              {emitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              Tentar de novo
            </button>
          )}
        </div>
      )}
    </div>
  )
}
