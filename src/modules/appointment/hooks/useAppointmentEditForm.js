import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf } from "@/api/dto"
import { AppointmentService } from "@/modules/appointment/services/appointment"
import { OrderService } from "@/modules/order"
import { appointmentKeys } from "../domain"
import { appointmentSchema, appointmentDefaults, toAppointmentPayload } from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

// dto da API -> shape do form (ids como string)
function toAppointmentForm(data) {
  return {
    business_id: idOf(data.business),
    client_id: idOf(data.client),
    vehicle_id: idOf(data.vehicle),
    order_id: idOf(data.order),
    date: data.date ?? "",
    time: data.time ?? "",
    observation: data.observation ?? "",
  }
}

export function useAppointmentEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading, data } = useDetailForm({
    queryKey: appointmentKeys.detail(id),
    queryFn: () => AppointmentService.getAppointmentById(id),
    toForm: toAppointmentForm,
    schema: appointmentSchema,
    defaultValues: appointmentDefaults,
    submit: (values) => AppointmentService.updateAppointment(id, toAppointmentPayload(values)),
    redirectTo: "/agendamentos",
    invalidate: domainEvents.appointmentChanged(),
    errorFallback: "Erro ao atualizar agendamento",
  })
  const linkedOrder = data?.order ?? null

  const remove = useResourceAction({
    mutationFn: () => AppointmentService.deleteAppointment(id),
    confirm: {
      title: "Excluir agendamento?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: domainEvents.appointmentChanged(),
    onSuccess: () => navigate("/agendamentos"),
    errorFallback: "Erro ao excluir agendamento",
  })

  // finaliza o serviço da OS vinculada (em andamento -> a faturar). A página só
  // mostra o botão quando há OS "em andamento", então não guarda id nulo aqui.
  const finishOrder = useResourceAction({
    mutationFn: () => OrderService.finishService(idOf(linkedOrder)),
    confirm: {
      title: "Finalizar atendimento?",
      message: "A OS vinculada vai para 'a faturar' e os itens não poderão mais ser editados.",
      confirmText: "Finalizar",
    },
    invalidate: domainEvents.orderChanged(),
    success: "Atendimento finalizado. OS pronta para faturar.",
    errorFallback: "Erro ao finalizar o atendimento",
  })

  return {
    form,
    onSubmit,
    loading,
    handleDelete: remove.run,
    handleFinishOrder: finishOrder.run,
    linkedOrder,
    linkedBudget: data?.budget ?? null,
    relatedClient: data?.client ?? null,
    relatedVehicle: data?.vehicle ?? null,
  }
}
