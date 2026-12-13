import { normalizeList } from "./normalize-list"

export const ALL_PAGES_PAGE_SIZE = 500

export class TooManyPagesError extends Error {
  constructor(total, limit) {
    super(`A lista tem ${total} registros e o limite para carregar tudo é ${limit}.`)
    this.name = "TooManyPagesError"
    this.total = total
    this.limit = limit
  }
}

// Puxa TODAS as páginas de um endpoint DRF paginado e devolve a lista
// inteira. É o que os <select> dos formulários precisam: com dados
// populados, o registro que se está editando costuma estar fora da 1ª
// página e a <option> não existiria.
//
// Uso: fetchAllPages((params) => StateService.getStates(params))
export async function fetchAllPages(
  fetchPage,
  { pageSize = ALL_PAGES_PAGE_SIZE, maxPages = 100 } = {},
) {
  const first = normalizeList(await fetchPage({ page: 1, page_size: pageSize }))
  let results = first.results
  const total = first.count ?? results.length
  const servedPageSize = results.length || 1
  const lastPage = Math.ceil(total / servedPageSize)

  if (lastPage > maxPages) {
    throw new TooManyPagesError(total, maxPages * servedPageSize)
  }

  if (lastPage > 1) {
    const rest = await Promise.all(
      Array.from({ length: lastPage - 1 }, (_, index) =>
        fetchPage({ page: index + 2, page_size: pageSize }),
      ),
    )
    for (const response of rest) {
      results = results.concat(normalizeList(response).results)
    }
  }

  return results
}
