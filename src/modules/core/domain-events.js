export { invalidateKeys } from "@/api/invalidate-keys"
import { appointmentKeys } from "@/modules/appointment/domain/query-keys"
import { budgetKeys } from "@/modules/budget/domain/query-keys"
import { businessKeys } from "@/modules/business/domain/query-keys"
import { clientKeys } from "@/modules/client/domain/query-keys"
import { dashboardKeys } from "@/modules/dashboard/domain/query-keys"
import { financialEntryKeys } from "@/modules/financial-entry/domain/query-keys"
import { orderKeys } from "@/modules/order/domain/query-keys"
import { productKeys } from "@/modules/product/domain/query-keys"
import { purchaseOrderKeys, stockMovementKeys } from "@/modules/purchase/domain/query-keys"
import { supplierKeys } from "@/modules/supplier/domain/query-keys"
import { vehicleKeys } from "@/modules/vehicle/domain/query-keys"
import { workServiceKeys } from "@/modules/workservice/domain/query-keys"

const stockMoved = () => [productKeys.all, stockMovementKeys.all]

const productStockMoved = (productId) =>
  productId == null
    ? []
    : [productKeys.detail(String(productId)), productKeys.lists(), stockMovementKeys.all]

export const domainEvents = {
  clientChanged: () => [clientKeys.all, dashboardKeys.all],
  clientRemoved: () => [clientKeys.all, vehicleKeys.all, dashboardKeys.all],
  vehicleChanged: () => [vehicleKeys.all, dashboardKeys.all],
  productChanged: () => [...stockMoved(), dashboardKeys.all],
  supplierChanged: () => [supplierKeys.all, dashboardKeys.all],
  supplierRemoved: () => [
    supplierKeys.all,
    productKeys.all,
    workServiceKeys.all,
    dashboardKeys.all,
  ],
  workServiceChanged: () => [workServiceKeys.all, dashboardKeys.all],
  businessChanged: () => [businessKeys.all, dashboardKeys.all],
  appointmentChanged: () => [appointmentKeys.all, dashboardKeys.all],
  orderChanged: () => [orderKeys.all, appointmentKeys.all, dashboardKeys.all],
  orderItemChanged: (productId) => [
    orderKeys.all,
    dashboardKeys.all,
    ...productStockMoved(productId),
  ],
  orderInvoiced: () => [
    orderKeys.all,
    appointmentKeys.all,
    financialEntryKeys.all,
    dashboardKeys.all,
  ],
  budgetChanged: () => [budgetKeys.all, appointmentKeys.all, dashboardKeys.all],
  budgetItemChanged: () => [budgetKeys.all, dashboardKeys.all],
  budgetApproved: () => [
    budgetKeys.all,
    orderKeys.all,
    appointmentKeys.all,
    ...stockMoved(),
    dashboardKeys.all,
  ],
  financialEntryChanged: () => [financialEntryKeys.all, dashboardKeys.all],
  purchaseOrderReceived: () => [
    purchaseOrderKeys.all,
    ...stockMoved(),
    financialEntryKeys.all,
    dashboardKeys.all,
  ],
}
