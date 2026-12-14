import { useAuth } from "@/modules/auth/context/auth-context"
import { useResourceForm } from "@/modules/core/hooks/useResourceForm"
import { SupplierService } from "@/modules/supplier/services/supplier"
import { supplierSchema, supplierDefaults } from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

export function useSupplierForm({ redirectTo = "/fornecedores", onSuccess } = {}) {
  const { businessId } = useAuth()

  return useResourceForm({
    schema: supplierSchema,
    defaultValues: {
      ...supplierDefaults,
      business_id: businessId ? String(businessId) : "",
    },
    submit: (values) => SupplierService.createSupplier(values),
    redirectTo,
    onSuccess,
    invalidate: domainEvents.supplierChanged(),
    errorFallback: "Erro ao criar fornecedor",
  })
}
