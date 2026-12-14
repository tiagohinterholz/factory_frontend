import { useResourceForm } from "@/modules/core/hooks/useResourceForm"
import { FinancialEntryService } from "@/modules/financial-entry/services/financial-entry"
import {
  financialEntrySchema,
  financialEntryDefaults,
  toFinancialEntryPayload,
} from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

export function useFinancialEntryForm() {
  return useResourceForm({
    schema: financialEntrySchema,
    defaultValues: financialEntryDefaults,
    submit: (values) => FinancialEntryService.createFinancialEntry(toFinancialEntryPayload(values)),
    redirectTo: "/financeiro",
    invalidate: domainEvents.financialEntryChanged(),
    errorFallback: "Erro ao criar lançamento",
  })
}
