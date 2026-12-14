import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf } from "@/api/dto"
import { ProductSubcategoryService } from "@/modules/productsubcategory/services/productsubcategory"
import { productSubcategoryKeys } from "../domain"
import { productSubcategorySchema, productSubcategoryDefaults } from "../domain/schema"

export function useProductSubcategoryEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useDetailForm({
    schema: productSubcategorySchema,
    defaultValues: productSubcategoryDefaults,
    queryKey: productSubcategoryKeys.detail(id),
    queryFn: () => ProductSubcategoryService.getProductSubcategory(id),
    toForm: (data) => ({ name: data.name ?? "", category_id: idOf(data.category) }),
    submit: (values) => ProductSubcategoryService.updateProductSubcategory(id, values),
    redirectTo: "/subcategorias-produto",
    invalidate: [productSubcategoryKeys.all],
    errorFallback: "Erro ao atualizar subcategoria",
  })

  const remove = useResourceAction({
    mutationFn: () => ProductSubcategoryService.deleteProductSubcategory(id),
    confirm: {
      title: "Excluir subcategoria?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: [productSubcategoryKeys.all],
    onSuccess: () => navigate("/subcategorias-produto"),
    errorFallback: "Erro ao excluir subcategoria",
  })

  return { form, onSubmit, loading, handleDelete: remove.run }
}
