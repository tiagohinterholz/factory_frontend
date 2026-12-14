import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf, toDateTimeLocalInput, activeItems } from "@/api/dto"
import { BudgetService } from "@/modules/budget/services/budgets"
import { budgetSchema, budgetDefaults, toBudgetPayload, budgetKeys } from "../domain"
import { domainEvents } from "@/modules/core/domain-events"

// dto da API -> shape do form (ids como string, valid_until como
// "YYYY-MM-DDTHH:mm" local pro <input type="datetime-local">)
function toBudgetForm(data) {
  return {
    business_id: idOf(data.business),
    client_id: idOf(data.client),
    vehicle_id: idOf(data.vehicle),
    valid_until: toDateTimeLocalInput(data.valid_until),
  }
}

export function useBudgetEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading, data } = useDetailForm({
    queryKey: budgetKeys.detail(id),
    queryFn: () => BudgetService.getBudgetById(id),
    toForm: toBudgetForm,
    schema: budgetSchema,
    defaultValues: budgetDefaults,
    submit: (values) => BudgetService.updateBudget(id, toBudgetPayload(values)),
    invalidate: domainEvents.budgetChanged(),
    errorFallback: "Erro ao atualizar o orçamento",
  })

  const remove = useResourceAction({
    mutationFn: () => BudgetService.deleteBudget(id),
    confirm: {
      title: "Excluir orçamento?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: domainEvents.budgetChanged(),
    onSuccess: () => navigate("/orcamentos"),
    errorFallback: "Erro ao excluir orçamento",
  })

  // sem confirm: o ApproveBudgetModal é a confirmação. `serviceDate` (ISO 8601)
  // opcional cria a OS já com a data/hora do serviço. Sem rethrow: quem chama
  // olha o retorno (truthy = ok) pra fechar/manter o modal.
  const approve = useResourceAction({
    mutationFn: (serviceDate) =>
      BudgetService.approveBudget(id, serviceDate ? { service_date: serviceDate } : undefined),
    invalidate: domainEvents.budgetApproved(),
    success: (serviceDate) =>
      serviceDate ? "Orçamento aprovado com a data do serviço." : "Orçamento aprovado com sucesso!",
    errorFallback: "Erro ao aprovar orçamento",
  })

  const cancel = useResourceAction({
    mutationFn: () => BudgetService.cancelBudget(id),
    confirm: {
      title: "Cancelar orçamento?",
      message: "O orçamento será marcado como cancelado.",
      confirmText: "Sim, cancelar",
      danger: true,
    },
    invalidate: domainEvents.budgetChanged(),
    errorFallback: "Erro ao cancelar orçamento",
  })

  // duplicar: só cancelado/expirado. Abre o novo (pendente) na edição.
  const duplicate = useResourceAction({
    mutationFn: () => BudgetService.duplicateBudget(id),
    confirm: {
      title: "Duplicar orçamento?",
      message: "Cria um novo orçamento pendente com os itens ativos deste.",
      confirmText: "Duplicar",
    },
    invalidate: domainEvents.budgetChanged(),
    success: (_arg, created) => `Orçamento #${created.id} criado.`,
    onSuccess: (created) => navigate(`/orcamentos/${created.id}`),
    errorFallback: "Erro ao duplicar orçamento",
  })

  return {
    form,
    onSubmit,
    loading,
    products: activeItems(data?.budget_products),
    services: activeItems(data?.budget_services),
    status: data?.status ?? "",
    total: data?.total ?? "0.00",
    productsTotal: data?.products_total ?? "0.00",
    servicesTotal: data?.services_total ?? "0.00",
    approvedAt: data?.approved_at ?? null,
    cancelledAt: data?.cancelled_at ?? null,
    validUntil: data?.valid_until ?? null,
    relatedClient: data?.client ?? null,
    relatedVehicle: data?.vehicle ?? null,
    handleDelete: remove.run,
    handleApprove: approve.run,
    approving: approve.pending,
    handleCancel: cancel.run,
    handleDuplicate: duplicate.run,
  }
}
