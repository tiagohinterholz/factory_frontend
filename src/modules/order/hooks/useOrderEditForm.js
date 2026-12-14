import { useNavigate, useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf, toDateTimeLocalInput, activeItems } from "@/api/dto"
import { OrderService } from "@/modules/order/services/order"
import { orderSchema, orderDefaults, toOrderPayload, orderIsBilled, orderKeys } from "../domain"
import { FinancialEntryService } from "@/modules/financial-entry"
import { financialEntryKeys } from "@/modules/financial-entry/domain"
import { domainEvents } from "@/modules/core/domain-events"

// dto da API -> shape do form (ids como string; service_date como
// "YYYY-MM-DDTHH:mm" local pro <input type="datetime-local">). billing_date e
// budget não entram no form — são só leitura no meta (billing_date o back grava
// ao faturar; o vínculo do orçamento não deve ser mexido pela edição da OS).
function toOrderForm(data) {
  return {
    business_id: idOf(data.business),
    client_id: idOf(data.client),
    vehicle_id: idOf(data.vehicle),
    service_date: toDateTimeLocalInput(data.service_date),
    notes: data.notes ?? "",
  }
}

function syncServerNotes(form, serverNotes) {
  const previous = form.formState.defaultValues?.notes ?? ""
  if (serverNotes === previous) return
  const current = form.getValues("notes") ?? ""
  form.resetField("notes", { defaultValue: serverNotes })
  if (current === previous) return
  const previousLines = new Set(previous.split("\n"))
  const added = serverNotes.split("\n").filter((line) => line && !previousLines.has(line))
  form.setValue("notes", [current, ...added].filter(Boolean).join("\n"), { shouldDirty: true })
}

export function useOrderEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading, data } = useDetailForm({
    queryKey: orderKeys.detail(id),
    queryFn: () => OrderService.getOrderById(id),
    toForm: toOrderForm,
    mergeServerChanges: (currentForm, order) => syncServerNotes(currentForm, order.notes ?? ""),
    schema: orderSchema,
    defaultValues: orderDefaults,
    submit: (values) => OrderService.updateOrder(id, toOrderPayload(values)),
    invalidate: domainEvents.orderChanged(),
    errorFallback: "Erro ao atualizar a ordem de serviço",
  })

  const financialEntry = useQuery({
    queryKey: financialEntryKeys.list({ order_id: id }),
    queryFn: () => FinancialEntryService.getFinancialEntry({ order_id: id }),
    enabled: orderIsBilled(data?.status),
    select: (entries) => idOf(entries.results?.[0]) || null,
  })

  const remove = useResourceAction({
    mutationFn: () => OrderService.deleteOrder(id),
    confirm: {
      title: "Excluir ordem de serviço?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: domainEvents.orderChanged(),
    onSuccess: () => navigate("/ordens"),
    errorFallback: "Erro ao excluir a ordem de serviço",
  })

  // em andamento -> a faturar. Marca o serviço como concluído; a partir daí os
  // itens ficam travados e libera o faturamento.
  const finish = useResourceAction({
    mutationFn: () => OrderService.finishService(id),
    confirm: {
      title: "Finalizar serviço?",
      message: "A OS vai para 'a faturar' e os itens não poderão mais ser editados.",
      confirmText: "Finalizar",
    },
    invalidate: domainEvents.orderChanged(),
    success: "Serviço finalizado. OS pronta para faturar.",
    errorFallback: "Erro ao finalizar o serviço",
  })

  return {
    form,
    onSubmit,
    loading,
    products: activeItems(data?.order_products),
    services: activeItems(data?.order_services),
    status: data?.status ?? "",
    total: data?.total ?? "0.00",
    productsTotal: data?.products_total ?? "0.00",
    servicesTotal: data?.services_total ?? "0.00",
    billingDate: data?.billing_date ?? null,
    payment: data?.payment ?? null,
    budgetId: idOf(data?.budget),
    relatedClient: data?.client ?? null,
    relatedVehicle: data?.vehicle ?? null,
    financialEntryId: financialEntry.data ?? null,
    handleDelete: remove.run,
    handleFinish: finish.run,
  }
}
