import { ORDER_STATUS, ORDER_STATUS_TONE } from "@/modules/order/domain"

// Rótulo do card de agendamento — regra única do front (08/09/2026).
//
//   se tem OS e ela já saiu de "em andamento"  -> mostra o status da OS
//   senão, se a data/hora ainda é futura        -> "Aguardando Execução"
//   senão                                       -> "Em Andamento"
//
// "Aguardando" x "Em Andamento" é cálculo local (data vs agora), não vem do
// back. Sem cron: relê na hora de renderizar. `item.order` pode vir como id
// cru, objeto { id, status, ... } ou ausente — só o objeto carrega `status`.

// rótulos exportados — o dashboard filtra o quadro "Atendimentos" por eles
// (toggle Em Andamento / Aguardando Execução), então não podem ficar só
// internos ao módulo.
export const APPOINTMENT_STATUS = {
  AWAITING: "Aguardando Execução",
  IN_PROGRESS: "Em Andamento",
}

export function appointmentStatusLabel(item) {
  const orderStatus = item?.order?.status
  if (orderStatus && orderStatus !== ORDER_STATUS.IN_PROGRESS) return orderStatus

  const when = new Date(`${item?.date ?? ""}T${item?.time || "00:00:00"}`)
  if (!Number.isNaN(when.getTime()) && when.getTime() > Date.now())
    return APPOINTMENT_STATUS.AWAITING
  return APPOINTMENT_STATUS.IN_PROGRESS
}

// tom do badge por rótulo. Os status da OS reaproveitam as cores da OS.
export const APPOINTMENT_STATUS_TONE = {
  ...ORDER_STATUS_TONE,
  [APPOINTMENT_STATUS.AWAITING]: "bg-slate-100 text-slate-600",
  [APPOINTMENT_STATUS.IN_PROGRESS]: ORDER_STATUS_TONE[ORDER_STATUS.IN_PROGRESS],
}
