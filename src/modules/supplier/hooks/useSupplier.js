import { SupplierService } from "@/modules/supplier/services/supplier"
import { supplierKeys } from "@/modules/supplier/domain"
import { useResourceList } from "@/modules/core/hooks/useResourceList"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { domainEvents } from "@/modules/core/domain-events"

export function useSupplier() {
  const list = useResourceList({
    keyFactory: supplierKeys,
    fetchPage: (params) => SupplierService.getSupplier(params),
    emptyFilters: { cnpj: "", corporate_name: "" },
  })

  const remove = useResourceAction({
    mutationFn: (item) => SupplierService.deleteSupplier(item.id),
    confirm: (item) => ({
      title: "Excluir fornecedor?",
      message: `"${item.corporate_name}" será removido permanentemente.`,
      confirmText: "Excluir",
      danger: true,
    }),
    invalidate: domainEvents.supplierRemoved(),
    errorFallback: "Erro ao excluir o fornecedor.",
  })

  const { items, ...rest } = list
  return { ...rest, supplier: items, remove: remove.run }
}
