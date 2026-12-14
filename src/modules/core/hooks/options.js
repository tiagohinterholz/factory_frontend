import { useQuery } from "@tanstack/react-query"
import { fetchAllPages } from "@/api/fetch-all-pages"

// Listas completas (todas as páginas) pra popular os <select> dos formulários.
// Os hooks de lista (useClient, useVehicle, ...) só trazem a 1ª página — bom pra
// tabela, ruim pro select de edição. `staleTime` alto porque opção muda pouco.
// Cada módulo expõe o seu `use<X>Options` em cima destes dois.
const OPTIONS_STALE = 5 * 60_000

const sortByName = (list) => [...list].sort((a, b) => (a.name || "").localeCompare(b.name || ""))

// `keyFactory` sempre a factory do módulo (nunca array na mão) — assim um
// rename futuro de um `.all` não quebra a invalidação silenciosamente.
export function useOptions(keyFactory, fetchPage) {
  return useQuery({
    queryKey: [...keyFactory.all, "options"],
    queryFn: () => fetchAllPages(fetchPage),
    staleTime: OPTIONS_STALE,
  })
}

export function useOptionsBy(parentId, queryKey, fetchPage, { sorted = false } = {}) {
  return useQuery({
    queryKey: [...queryKey, "options"],
    queryFn: () => fetchAllPages(fetchPage),
    enabled: Boolean(parentId),
    staleTime: OPTIONS_STALE,
    select: sorted ? sortByName : undefined,
  })
}
