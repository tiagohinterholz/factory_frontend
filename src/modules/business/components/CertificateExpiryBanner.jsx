import { Link } from "react-router-dom"
import { TriangleAlert } from "lucide-react"
import { usePermissions } from "@/modules/auth/hooks/usePermissions"
import { useBusinessCertificate } from "@/modules/business/hooks/useBusinessCertificate"
import { formatDate } from "@/modules/core/utils/format"

const CERTIFICATE_ALERTS = {
  expired: {
    tone: "border-danger/30 bg-danger-subtle text-danger",
    message: (date) =>
      `O certificado digital da empresa venceu em ${date}. A emissão de notas fiscais está bloqueada.`,
  },
  expiring: {
    tone: "border-warn/30 bg-warn-subtle text-warn",
    message: (date) => `O certificado digital da empresa vence em ${date}.`,
  },
}

export default function CertificateExpiryBanner() {
  const { canManageBusiness, businessId } = usePermissions()
  const enabled = canManageBusiness && Boolean(businessId)
  const { certificate } = useBusinessCertificate({ enabled })

  if (!enabled || !certificate?.installed) return null

  const alert = CERTIFICATE_ALERTS[certificate.status]
  if (!alert) return null

  return (
    <div
      role="alert"
      className={`mb-6 flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border px-4 py-3 ${alert.tone}`}
    >
      <TriangleAlert className="w-5 h-5 shrink-0" />
      <p className="flex-1 text-sm font-medium">
        {alert.message(formatDate(certificate.valid_until))}
      </p>
      <Link
        to="/configuracoes/certificado"
        className="text-sm font-bold underline underline-offset-2"
      >
        Atualizar certificado
      </Link>
    </div>
  )
}
