import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useBrandSuggestions, BRAND_SUGGESTIONS_PAGE_SIZE } from "./useBrandSuggestions"
import { ProductService } from "@/modules/product/services/product"

function Wrapper({ children }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

describe("useBrandSuggestions", () => {
  beforeEach(() => vi.restoreAllMocks())

  it("pede ao servidor pelo termo e devolve marcas distintas que contêm o termo, ordenadas", async () => {
    vi.spyOn(ProductService, "getProduct").mockResolvedValue({
      results: [
        { id: 1, brand: "Pirelli" },
        { id: 2, brand: "Bosch" },
        { id: 3, brand: "pirelli sport" },
        { id: 4, brand: "Pirelli" },
        { id: 5, brand: null },
      ],
      count: 5,
    })

    const { result } = renderHook(() => useBrandSuggestions("pir"), { wrapper: Wrapper })

    await waitFor(() => expect(result.current).toEqual(["Pirelli", "pirelli sport"]))
    expect(ProductService.getProduct).toHaveBeenCalledWith({
      search: "pir",
      ordering: "brand",
      page_size: BRAND_SUGGESTIONS_PAGE_SIZE,
    })
  })

  it("campo vazio não manda search e lista todas as marcas da página", async () => {
    vi.spyOn(ProductService, "getProduct").mockResolvedValue({
      results: [
        { id: 1, brand: "Bosch" },
        { id: 2, brand: "Afal" },
      ],
      count: 2,
    })

    const { result } = renderHook(() => useBrandSuggestions(""), { wrapper: Wrapper })

    await waitFor(() => expect(result.current).toEqual(["Afal", "Bosch"]))
    expect(ProductService.getProduct).toHaveBeenCalledWith(
      expect.objectContaining({ search: undefined }),
    )
  })
})
