import { useLineItems } from "@/modules/core/hooks/useLineItems"
import { BudgetService } from "@/modules/budget/services/budgets"
import { domainEvents } from "@/modules/core/domain-events"

export function useBudgetLines(budgetId) {
  const productItems = useLineItems({
    create: (payload) =>
      BudgetService.budgetProductCreate(budgetId, { ...payload, budget_id: budgetId }),
    update: (itemId, payload) => BudgetService.budgetProductUpdate(budgetId, payload, itemId),
    remove: (itemId) => BudgetService.budgetProductDelete(budgetId, itemId),
    affected: () => domainEvents.budgetItemChanged(),
    errors: {
      create: "Erro ao adicionar produto",
      update: "Erro ao atualizar o produto",
      remove: "Erro ao remover produto",
    },
  })

  const serviceItems = useLineItems({
    create: (payload) =>
      BudgetService.budgetServiceCreate(budgetId, { ...payload, budget_id: budgetId }),
    update: (itemId, payload) => BudgetService.budgetServiceUpdate(budgetId, payload, itemId),
    remove: (itemId) => BudgetService.budgetServiceDelete(budgetId, itemId),
    affected: () => domainEvents.budgetItemChanged(),
    errors: {
      create: "Erro ao adicionar serviço",
      update: "Erro ao atualizar o serviço",
      remove: "Erro ao remover serviço",
    },
  })

  return { productItems, serviceItems }
}
