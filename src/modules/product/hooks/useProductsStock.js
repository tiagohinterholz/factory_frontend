import { useQueries } from "@tanstack/react-query"
import { ProductService } from "@/modules/product/services/product"
import { productKeys } from "@/modules/product/domain"

export function useProductsStock(productIds) {
  const ids = [...new Set(productIds.filter(Boolean).map(String))]

  return useQueries({
    queries: ids.map((id) => ({
      queryKey: productKeys.detail(id),
      queryFn: () => ProductService.getProductById(id),
    })),
    combine: (results) =>
      new Map(
        results
          .filter((result) => result.data)
          .map((result) => [String(result.data.id), result.data.stock_quantity ?? 0]),
      ),
  })
}
