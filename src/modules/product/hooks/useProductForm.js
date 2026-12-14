import { useLocation } from "react-router-dom"
import { useAuth } from "@/modules/auth/context/auth-context"
import { useResourceForm } from "@/modules/core/hooks/useResourceForm"
import { ProductService } from "@/modules/product/services/product"
import { productSchema, productDefaults, toProductPayload } from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

export function useProductForm({ redirectTo = "/produtos", onSuccess } = {}) {
  const location = useLocation()
  const { businessId } = useAuth()

  return useResourceForm({
    schema: productSchema,
    defaultValues: {
      ...productDefaults,
      business_id: businessId ? String(businessId) : "",
      supplier_id: location.state?.supplierId ? String(location.state.supplierId) : "",
    },
    submit: (values) => ProductService.createProduct(toProductPayload(values)),
    redirectTo,
    onSuccess,
    invalidate: domainEvents.productChanged(),
    errorFallback: "Erro ao criar produto",
  })
}
