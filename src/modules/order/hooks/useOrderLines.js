import { idOf } from "@/api/dto"
import { useLineItems } from "@/modules/core/hooks/useLineItems"
import { OrderService } from "@/modules/order/services/order"
import { domainEvents } from "@/modules/core/domain-events"

export function useOrderLines(orderId, products) {
  const productOfLine = (itemId) =>
    idOf(products.find((item) => String(item.id) === String(itemId))?.product)

  const productItems = useLineItems({
    create: (payload) =>
      OrderService.orderProductCreate(orderId, { ...payload, order_id: orderId }),
    update: (itemId, payload) => OrderService.orderProductUpdate(orderId, payload, itemId),
    remove: (itemId) => OrderService.orderProductDelete(orderId, itemId),
    affected: ({ payload, itemId }) =>
      domainEvents.orderItemChanged(payload?.product_id ?? productOfLine(itemId)),
    errors: {
      create: "Erro ao adicionar produto",
      update: "Erro ao atualizar o produto",
      remove: "Erro ao remover produto",
    },
  })

  const serviceItems = useLineItems({
    create: (payload) =>
      OrderService.orderServiceCreate(orderId, { ...payload, order_id: orderId }),
    update: (itemId, payload) => OrderService.orderServiceUpdate(orderId, payload, itemId),
    remove: (itemId) => OrderService.orderServiceDelete(orderId, itemId),
    affected: () => domainEvents.orderItemChanged(),
    errors: {
      create: "Erro ao adicionar serviço",
      update: "Erro ao atualizar o serviço",
      remove: "Erro ao remover serviço",
    },
  })

  return { productItems, serviceItems }
}
