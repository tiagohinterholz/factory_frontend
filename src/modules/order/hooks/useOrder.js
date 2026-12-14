import { OrderService } from "@/modules/order/services/order"
import { orderKeys } from "@/modules/order/domain"
import { useResourceList } from "@/modules/core/hooks/useResourceList"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { domainEvents } from "@/modules/core/domain-events"

const EMPTY_FILTERS = { status: "", client_id: "", plate: "", date_from: "", date_to: "" }
// excluir e finalizar mexem na OS, no card do board e nos números da Movimentação

export function useOrder() {
  const list = useResourceList({
    keyFactory: orderKeys,
    fetchPage: (params) => OrderService.getOrder(params),
    emptyFilters: EMPTY_FILTERS,
  })
  const remove = useResourceAction({
    mutationFn: (item) => OrderService.deleteOrder(item.id),
    confirm: (item) => ({
      title: "Excluir ordem de serviço?",
      message: `A OS #${item.id} será removida permanentemente.`,
      confirmText: "Excluir",
      danger: true,
    }),
    invalidate: domainEvents.orderChanged(),
    errorFallback: "Erro ao excluir a ordem de serviço.",
  })

  const finish = useResourceAction({
    mutationFn: (item) => OrderService.finishService(item.id),
    confirm: (item) => ({
      title: "Finalizar serviço?",
      message: `A OS #${item.id} vai para 'a faturar' e os itens não poderão mais ser editados.`,
      confirmText: "Finalizar",
    }),
    invalidate: domainEvents.orderChanged(),
    success: (item) => `Serviço da OS #${item.id} finalizado.`,
    errorFallback: "Erro ao finalizar o serviço.",
  })

  const { items, ...rest } = list
  return {
    ...rest,
    orders: items,
    remove: remove.run,
    finish: finish.run,
  }
}
