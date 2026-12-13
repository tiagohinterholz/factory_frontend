import { describe, it, expect } from "vitest"
import { QueryClient } from "@tanstack/react-query"
import { domainEvents, invalidateKeys } from "./domain-events"
import { dashboardKeys } from "@/modules/dashboard/domain/query-keys"
import { financialEntryKeys } from "@/modules/financial-entry/domain/query-keys"
import { orderKeys } from "@/modules/order/domain/query-keys"
import { productKeys } from "@/modules/product/domain/query-keys"
import { purchaseOrderKeys, stockMovementKeys } from "@/modules/purchase/domain/query-keys"
import { appointmentKeys } from "@/modules/appointment/domain/query-keys"
import { budgetKeys } from "@/modules/budget/domain/query-keys"

const SEEDED = {
  dashboard: dashboardKeys.all,
  financialMonth: dashboardKeys.financialMonth("a_receber", "pendente", "2026-12-01", "2026-12-31"),
  orderList: orderKeys.list({ page: 1 }),
  orderDetail: orderKeys.detail("1"),
  appointments: appointmentKeys.list({ date_from: "2026-12-13", date_to: "2026-12-19" }),
  budgetList: budgetKeys.list({ page: 1 }),
  productList: productKeys.list({ page: 1 }),
  productSearch: [...productKeys.lists(), "live-search", {}, "óleo"],
  product40: productKeys.detail("40"),
  product41: productKeys.detail("41"),
  productsBySupplier: productKeys.bySupplier("9"),
  stockMovements: stockMovementKeys.list({ productId: "40" }),
  financialEntries: financialEntryKeys.list({ page: 1 }),
  purchaseOrders: purchaseOrderKeys.list({ page: 1 }),
}

function invalidatedAfter(event) {
  const queryClient = new QueryClient()
  Object.values(SEEDED).forEach((queryKey) => queryClient.setQueryData(queryKey, {}))
  invalidateKeys(queryClient, event)
  return Object.entries(SEEDED)
    .filter(([, queryKey]) => queryClient.getQueryState(queryKey).isInvalidated)
    .map(([name]) => name)
    .sort()
}

describe("domainEvents", () => {
  it("item de OS com produto: só o detalhe daquele produto, listas/buscas de produto e movimentações", () => {
    expect(invalidatedAfter(domainEvents.orderItemChanged(40))).toEqual([
      "dashboard",
      "financialMonth",
      "orderDetail",
      "orderList",
      "product40",
      "productList",
      "productSearch",
      "stockMovements",
    ])
  })

  it("item de OS de serviço não mexe em produto nem estoque", () => {
    expect(invalidatedAfter(domainEvents.orderItemChanged())).toEqual([
      "dashboard",
      "financialMonth",
      "orderDetail",
      "orderList",
    ])
  })

  it("lançamento financeiro alterado atualiza o card do mês do dashboard", () => {
    expect(invalidatedAfter(domainEvents.financialEntryChanged())).toEqual([
      "dashboard",
      "financialEntries",
      "financialMonth",
    ])
  })

  it("faturar OS gera lançamento: invalida financeiro além de OS e agendamentos", () => {
    expect(invalidatedAfter(domainEvents.orderInvoiced())).toEqual([
      "appointments",
      "dashboard",
      "financialEntries",
      "financialMonth",
      "orderDetail",
      "orderList",
    ])
  })

  it("aprovar orçamento cria OS com os itens: invalida estoque e movimentações", () => {
    expect(invalidatedAfter(domainEvents.budgetApproved())).toEqual([
      "appointments",
      "budgetList",
      "dashboard",
      "financialMonth",
      "orderDetail",
      "orderList",
      "product40",
      "product41",
      "productList",
      "productSearch",
      "productsBySupplier",
      "stockMovements",
    ])
  })

  it("receber pedido de compra sobe estoque e gera conta a pagar", () => {
    expect(invalidatedAfter(domainEvents.purchaseOrderReceived())).toEqual([
      "dashboard",
      "financialEntries",
      "financialMonth",
      "product40",
      "product41",
      "productList",
      "productSearch",
      "productsBySupplier",
      "purchaseOrders",
      "stockMovements",
    ])
  })
})
