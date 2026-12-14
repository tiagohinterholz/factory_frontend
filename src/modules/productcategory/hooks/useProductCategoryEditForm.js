import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { ProductCategoryService } from "@/modules/productcategory/services/productcategory"
import { productCategoryKeys } from "../domain"
import { productCategorySchema, productCategoryDefaults } from "../domain/schema"

export function useProductCategoryEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useDetailForm({
    schema: productCategorySchema,
    defaultValues: productCategoryDefaults,
    queryKey: productCategoryKeys.detail(id),
    queryFn: () => ProductCategoryService.getProductCategory(id),
    toForm: (data) => ({ name: data.name ?? "", is_active: data.is_active ?? true }),
    submit: (values) => ProductCategoryService.updateProductCategory(id, values),
    redirectTo: "/categorias-produto",
    invalidate: [productCategoryKeys.all],
    errorFallback: "Erro ao atualizar categoria",
  })

  const remove = useResourceAction({
    mutationFn: () => ProductCategoryService.deleteProductCategory(id),
    confirm: {
      title: "Excluir categoria?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: [productCategoryKeys.all],
    onSuccess: () => navigate("/categorias-produto"),
    errorFallback: "Erro ao excluir categoria",
  })

  return { form, onSubmit, loading, handleDelete: remove.run }
}
