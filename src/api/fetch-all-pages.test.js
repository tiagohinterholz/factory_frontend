import { describe, it, expect, vi } from "vitest"
import { fetchAllPages, TooManyPagesError, ALL_PAGES_PAGE_SIZE } from "./fetch-all-pages"

function paginatedBackend(total, { defaultSize = 10, maxSize = 500, honorsPageSize = true } = {}) {
  const items = Array.from({ length: total }, (_, i) => ({ id: i + 1 }))
  return vi.fn(({ page, page_size: pageSize }) => {
    const size = honorsPageSize && pageSize ? Math.min(pageSize, maxSize) : defaultSize
    const start = (page - 1) * size
    return Promise.resolve({ count: total, results: items.slice(start, start + size) })
  })
}

describe("fetchAllPages", () => {
  it("pede a página 1 já com o page_size grande", async () => {
    const fetchPage = paginatedBackend(5)

    await fetchAllPages(fetchPage)

    expect(fetchPage).toHaveBeenCalledWith({ page: 1, page_size: ALL_PAGES_PAGE_SIZE })
  })

  it("lista que cabe numa página faz um request só", async () => {
    const fetchPage = paginatedBackend(480)

    const results = await fetchAllPages(fetchPage)

    expect(results).toHaveLength(480)
    expect(fetchPage).toHaveBeenCalledTimes(1)
  })

  it("busca as páginas restantes com o mesmo page_size e junta na ordem", async () => {
    const fetchPage = paginatedBackend(853)

    const results = await fetchAllPages(fetchPage)

    expect(results.map((r) => r.id)).toEqual(Array.from({ length: 853 }, (_, i) => i + 1))
    expect(fetchPage).toHaveBeenCalledTimes(2)
    expect(fetchPage).toHaveBeenLastCalledWith({ page: 2, page_size: ALL_PAGES_PAGE_SIZE })
  })

  it("back que ignora page_size continua funcionando com o tamanho que ele serviu", async () => {
    const fetchPage = paginatedBackend(23, { honorsPageSize: false })

    const results = await fetchAllPages(fetchPage)

    expect(results).toHaveLength(23)
    expect(fetchPage).toHaveBeenCalledTimes(3)
  })

  it("array cru (sem paginação) devolve ele mesmo", async () => {
    const fetchPage = vi.fn(() => Promise.resolve([{ id: 1 }, { id: 2 }]))

    const results = await fetchAllPages(fetchPage)

    expect(results).toEqual([{ id: 1 }, { id: 2 }])
    expect(fetchPage).toHaveBeenCalledTimes(1)
  })

  it("acima do limite de páginas lança erro em vez de devolver a lista cortada", async () => {
    const fetchPage = paginatedBackend(100, { honorsPageSize: false })

    await expect(fetchAllPages(fetchPage, { maxPages: 2 })).rejects.toBeInstanceOf(
      TooManyPagesError,
    )
    expect(fetchPage).toHaveBeenCalledTimes(1)
  })
})
