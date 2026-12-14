import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { workServiceKeys } from "@/modules/workservice/domain/query-keys"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf } from "@/api/dto"
import { WorkServiceService } from "@/modules/workservice/services/workservice"
import { serviceSchema, serviceDefaults, toServicePayload } from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

function toServiceForm(data) {
  return {
    business_id: idOf(data.business),
    supplier_id: idOf(data.supplier),
    name: data.name ?? "",
    description: data.description ?? "",
    unit_price: data.unit_price ?? "",
    cost_price: data.cost_price ?? "",
  }
}

export function useWorkServiceEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useDetailForm({
    schema: serviceSchema,
    defaultValues: serviceDefaults,
    queryKey: workServiceKeys.detail(id),
    queryFn: () => WorkServiceService.getWorkServiceById(id),
    toForm: toServiceForm,
    submit: (values) => WorkServiceService.updateWorkService(id, toServicePayload(values)),
    redirectTo: "/servicos",
    invalidate: domainEvents.workServiceChanged(),
    errorFallback: "Erro ao atualizar serviço",
  })

  const remove = useResourceAction({
    mutationFn: () => WorkServiceService.deleteWorkService(id),
    confirm: {
      title: "Excluir serviço?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: domainEvents.workServiceChanged(),
    onSuccess: () => navigate("/servicos"),
    errorFallback: "Erro ao excluir serviço",
  })

  return { form, onSubmit, loading, handleDelete: remove.run }
}
