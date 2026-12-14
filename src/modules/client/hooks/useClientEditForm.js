import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { clientKeys } from "@/modules/client/domain/query-keys"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf } from "@/api/dto"
import { ClientService } from "@/modules/client/services/client"
import { clientSchema, clientDefaults, toClientPayload } from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

// dto da API -> shape do form (ids como string)
function toClientForm(data) {
  return {
    business_id: idOf(data.business),
    client_type: data.client_type ?? "PF",
    first_name: data.first_name ?? "",
    last_name: data.last_name ?? "",
    cpf: data.cpf ?? "",
    cnpj: data.cnpj ?? "",
    corporate_name: data.corporate_name ?? "",
    trade_name: data.trade_name ?? "",
    state_id: idOf(data.state),
    city_id: idOf(data.city),
    address: data.address ?? "",
    number: data.number ?? "",
    complement: data.complement ?? "",
    neighborhood: data.neighborhood ?? "",
    postal_code: data.postal_code ?? "",
    phone: data.phone ?? "",
    email: data.email ?? "",
  }
}

export function useClientEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useDetailForm({
    schema: clientSchema,
    defaultValues: clientDefaults,
    queryKey: clientKeys.detail(id),
    queryFn: () => ClientService.getClientById(id),
    toForm: toClientForm,
    submit: (values) => ClientService.updateClient(id, toClientPayload(values)),
    redirectTo: null,
    invalidate: domainEvents.clientChanged(),
    errorFallback: "Erro ao atualizar cliente",
  })

  const remove = useResourceAction({
    mutationFn: () => ClientService.deleteClient(id),
    confirm: {
      title: "Excluir cliente?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: domainEvents.clientRemoved(),
    onSuccess: () => navigate("/clientes"),
    errorFallback: "Erro ao excluir cliente",
  })

  return { form, onSubmit, loading, handleDelete: remove.run }
}
