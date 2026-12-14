import { useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf, toDateInput } from "@/api/dto"
import { FinancialEntryService } from "@/modules/financial-entry/services/financial-entry"
import { financialEntryIsAutomatic, financialEntryKeys } from "../domain"
import { financialEntryEditSchema, toFinancialEntryUpdatePayload } from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

// dto da API -> shape do form. entry_type nunca é editável (trocar de pagar
// pra receber depois de criado é sinal de erro, cancela e recria) — fica só
// no meta, pra exibição.
function toFinancialEntryForm(data) {
  return {
    category: data.category ?? "",
    financial_category_id: idOf(data.financial_category) || "",
    financial_subcategory_id: idOf(data.financial_subcategory) || "",
    tags: data.tags ?? [],
    description: data.description ?? "",
    amount: data.amount ?? "",
    due_date: toDateInput(data.due_date),
  }
}

export function useFinancialEntryEditForm() {
  const { id } = useParams()

  const { form, onSubmit, loading, data } = useDetailForm({
    queryKey: financialEntryKeys.detail(id),
    queryFn: () => FinancialEntryService.getFinancialEntryById(id),
    toForm: toFinancialEntryForm,
    schema: financialEntryEditSchema,
    defaultValues: {
      category: "",
      financial_category_id: "",
      financial_subcategory_id: "",
      tags: [],
      description: "",
      amount: "",
      due_date: "",
    },
    submit: (values) =>
      FinancialEntryService.updateFinancialEntry(
        id,
        toFinancialEntryUpdatePayload(values, financialEntryIsAutomatic(meta)),
      ),
    redirectTo: "/financeiro",
    invalidate: domainEvents.financialEntryChanged(),
    errorFallback: "Erro ao atualizar o lançamento",
  })

  const meta = {
    entryType: data?.entry_type ?? "",
    status: data?.status ?? "",
    paymentDate: data?.payment_date ?? null,
    paymentMethod: data?.payment_method ?? null,
    installments: data?.installments ?? null,
    cancelledAt: data?.cancelled_at ?? null,
    order: data?.order ?? null,
    supplier: data?.supplier ?? null,
    financialCategory: data?.financial_category ?? null,
  }
  const isAutomatic = financialEntryIsAutomatic(meta)

  const cancel = useResourceAction({
    mutationFn: () => FinancialEntryService.cancelFinancialEntry(id),
    confirm: {
      title: "Cancelar lançamento?",
      message: "O lançamento será marcado como cancelado — não pode ser desfeito.",
      confirmText: "Sim, cancelar",
      danger: true,
    },
    invalidate: domainEvents.financialEntryChanged(),
    errorFallback: "Erro ao cancelar o lançamento.",
  })

  return {
    form,
    onSubmit,
    loading,
    entryId: id,
    entryType: meta.entryType,
    status: meta.status,
    paymentDate: meta.paymentDate,
    paymentMethod: meta.paymentMethod,
    installments: meta.installments,
    cancelledAt: meta.cancelledAt,
    relatedOrder: meta.order,
    relatedSupplier: meta.supplier,
    financialCategory: meta.financialCategory,
    isAutomatic,
    handleCancel: cancel.run,
  }
}
