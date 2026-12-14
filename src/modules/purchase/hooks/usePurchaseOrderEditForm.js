import { useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { useLineItems } from "@/modules/core/hooks/useLineItems"
import { idOf } from "@/api/dto"
import { PurchaseOrderService } from "@/modules/purchase/services/purchase-orders"
import {
  purchaseOrderSchema,
  purchaseOrderDefaults,
  toPurchaseOrderPayload,
  purchaseOrderKeys,
} from "../domain"
import { domainEvents } from "@/modules/core/domain-events"

function toPurchaseOrderForm(data) {
  return {
    supplier_id: idOf(data.supplier),
    notes: data.notes ?? "",
  }
}

export function usePurchaseOrderEditForm() {
  const { id } = useParams()

  const { form, onSubmit, loading, data } = useDetailForm({
    queryKey: purchaseOrderKeys.detail(id),
    queryFn: () => PurchaseOrderService.getPurchaseOrderById(id),
    toForm: toPurchaseOrderForm,
    schema: purchaseOrderSchema,
    defaultValues: purchaseOrderDefaults,
    submit: (values) =>
      PurchaseOrderService.updatePurchaseOrder(id, toPurchaseOrderPayload(values)),
    redirectTo: "/compras",
    invalidate: [purchaseOrderKeys.all],
    errorFallback: "Erro ao atualizar o pedido de compra",
  })

  const items = useLineItems({
    create: (payload) => PurchaseOrderService.purchaseOrderItemCreate(id, payload),
    remove: (itemId) => PurchaseOrderService.purchaseOrderItemDelete(id, itemId),
    affected: () => [purchaseOrderKeys.all],
    errors: { create: "Erro ao adicionar item", remove: "Erro ao remover o item" },
  })

  const receive = useResourceAction({
    mutationFn: () => PurchaseOrderService.receivePurchaseOrder(id, {}),
    confirm: {
      title: "Receber pedido de compra?",
      message:
        "O estoque de cada item sobe e uma cobrança 'a pagar' é gerada pro fornecedor. Não pode ser desfeito.",
      confirmText: "Confirmar recebimento",
    },
    invalidate: domainEvents.purchaseOrderReceived(),
    success: "Pedido de compra recebido — estoque atualizado.",
    errorFallback: "Erro ao receber o pedido de compra",
  })

  const cancel = useResourceAction({
    mutationFn: () => PurchaseOrderService.cancelPurchaseOrder(id),
    confirm: {
      title: "Cancelar pedido de compra?",
      message: "O pedido será marcado como cancelado.",
      confirmText: "Sim, cancelar",
      danger: true,
    },
    invalidate: [purchaseOrderKeys.all],
    errorFallback: "Erro ao cancelar o pedido de compra",
  })

  return {
    form,
    onSubmit,
    loading,
    items: data?.items ?? [],
    status: data?.status ?? "",
    total: data?.total ?? "0.00",
    receivedAt: data?.received_at ?? null,
    cancelledAt: data?.cancelled_at ?? null,
    relatedSupplier: data?.supplier ?? null,
    addItem: items.add,
    savingItem: items.saving,
    removeItem: items.remove,
    handleReceive: receive.run,
    receiving: receive.pending,
    handleCancel: cancel.run,
  }
}
