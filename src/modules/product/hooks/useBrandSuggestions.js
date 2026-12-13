import { useQuery, keepPreviousData } from "@tanstack/react-query"
import { ProductService } from "@/modules/product/services/product"
import { productKeys } from "@/modules/product/domain"
import { useDebouncedValue } from "@/modules/core/hooks/useDebouncedValue"
import { normalizeList } from "@/api/normalize-list"

export const BRAND_SUGGESTIONS_PAGE_SIZE = 100

export function useBrandSuggestions(typed) {
  const term = useDebouncedValue((typed ?? "").trim(), 300)

  const query = useQuery({
    queryKey: [...productKeys.all, "brand-suggestions", term],
    queryFn: () =>
      ProductService.getProduct({
        search: term || undefined,
        ordering: "brand",
        page_size: BRAND_SUGGESTIONS_PAGE_SIZE,
      }),
    select: (data) => {
      const needle = term.toLowerCase()
      const brands = normalizeList(data)
        .results.map((product) => product.brand)
        .filter((brand) => brand && brand.toLowerCase().includes(needle))
      return [...new Set(brands)].sort((a, b) => a.localeCompare(b))
    },
    placeholderData: keepPreviousData,
  })

  return query.data ?? []
}
