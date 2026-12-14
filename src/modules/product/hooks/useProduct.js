import { ProductService } from "@/modules/product/services/product"
import { productKeys } from "@/modules/product/domain"
import { useResourceList } from "@/modules/core/hooks/useResourceList"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { domainEvents } from "@/modules/core/domain-events"

export function useProduct() {
  const list = useResourceList({
    keyFactory: productKeys,
    fetchPage: (params) => ProductService.getProduct(params),
    emptyFilters: { name: "", reference: "", supplier_id: "" },
  })

  const remove = useResourceAction({
    mutationFn: (item) => ProductService.deleteProduct(item.id),
    confirm: (item) => ({
      title: "Excluir produto?",
      message: `"${item.name}" será removido permanentemente.`,
      confirmText: "Excluir",
      danger: true,
    }),
    invalidate: domainEvents.productChanged(),
    errorFallback: "Erro ao excluir o produto.",
  })

  const { items, ...rest } = list
  return { ...rest, product: items, remove: remove.run }
}
