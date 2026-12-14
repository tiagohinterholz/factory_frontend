import { useOptions, useOptionsBy } from "@/modules/core/hooks/options"
import { ProductCategoryService } from "../services/productcategory"
import { productCategoryKeys } from "../domain"

export function useProductCategoryOptions() {
  const query = useOptions(productCategoryKeys, (params) =>
    ProductCategoryService.getProductCategories(params),
  )
  return { productCategories: query.data ?? [], loading: query.isPending }
}

export function useProductSubcategoryOptionsByCategory(categoryId) {
  const query = useOptionsBy(
    categoryId,
    productCategoryKeys.subcategoriesByCategory(categoryId),
    (params) => ProductCategoryService.getSubcategoriesByCategory(categoryId, params),
    { sorted: true },
  )
  return { subcategoriesByCategory: query.data ?? [], loading: query.isFetching }
}
