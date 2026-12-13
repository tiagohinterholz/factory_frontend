import { useQuery } from "@tanstack/react-query"
import { fetchAllPages } from "@/api/fetch-all-pages"
import { SupplierService } from "@/modules/supplier"
import { supplierKeys } from "@/modules/supplier/domain"
import { OrderService } from "@/modules/order"
import { orderKeys } from "@/modules/order/domain"
import { WorkServiceService } from "@/modules/workservice"
import { workServiceKeys } from "@/modules/workservice/domain"
import { StateService } from "@/modules/location"
import { stateKeys } from "@/modules/location/state/domain"
import { cityKeys } from "@/modules/location/city/domain"
import { ManufacturerService } from "@/modules/manufacturer"
import { manufacturerKeys } from "@/modules/manufacturer/domain"
import { ProductCategoryService } from "@/modules/productcategory"
import { productCategoryKeys } from "@/modules/productcategory/domain"

// Listas completas (todas as páginas) pra popular os <select> dos formulários.
// Os hooks de lista (useClient, useVehicle, ...) só trazem a 1ª página — bom pra
// tabela, ruim pro select de edição. `staleTime` alto porque opção muda pouco.
const OPTIONS_STALE = 5 * 60_000

// `keyFactory` sempre a factory do módulo (nunca array na mão) — assim um
// rename futuro de um `.all` não quebra a invalidação silenciosamente.
function useOptions(keyFactory, fetchPage) {
  return useQuery({
    queryKey: [...keyFactory.all, "options"],
    queryFn: () => fetchAllPages(fetchPage),
    staleTime: OPTIONS_STALE,
  })
}

export function useSupplierOptions() {
  const query = useOptions(supplierKeys, (params) => SupplierService.getSupplier(params))
  return { supplier: query.data ?? [], loading: query.isPending }
}

export function useWorkServiceOptions() {
  const query = useOptions(workServiceKeys, (params) => WorkServiceService.getWorkService(params))
  return { workservice: query.data ?? [], loading: query.isPending }
}

export function useOrderOptionsByVehicle(vehicleId) {
  const query = useQuery({
    queryKey: [...orderKeys.byVehicle(vehicleId), "options"],
    queryFn: () =>
      fetchAllPages((params) => OrderService.getOrder({ ...params, vehicle_id: vehicleId })),
    enabled: Boolean(vehicleId),
    staleTime: OPTIONS_STALE,
  })
  return { orders: query.data ?? [], loading: Boolean(vehicleId) && query.isPending }
}

export function useStateOptions() {
  const query = useOptions(stateKeys, (params) => StateService.getStates(params))
  return { states: query.data ?? [], loading: query.isPending }
}

export function useCityOptionsByState(stateId) {
  const query = useQuery({
    queryKey: [...cityKeys.byState(stateId), "options"],
    queryFn: () => fetchAllPages((params) => StateService.getCitiesByState(stateId, params)),
    enabled: Boolean(stateId),
    staleTime: Infinity,
    gcTime: Infinity,
    select: (list) => [...list].sort((a, b) => (a.name || "").localeCompare(b.name || "")),
  })
  return { citiesByState: query.data ?? [], loading: Boolean(stateId) && query.isPending }
}

export function useManufacturerOptions() {
  const query = useOptions(manufacturerKeys, (params) =>
    ManufacturerService.getManufacturers(params),
  )
  return { manufacturers: query.data ?? [], loading: query.isPending }
}

export function useModelOptionsByManufacturer(manufacturerId) {
  const query = useQuery({
    queryKey: [...manufacturerKeys.modelsByManufacturer(manufacturerId), "options"],
    queryFn: () =>
      fetchAllPages((params) =>
        ManufacturerService.getModelsByManufacturer(manufacturerId, params),
      ),
    enabled: Boolean(manufacturerId),
    staleTime: OPTIONS_STALE,
    select: (list) => [...list].sort((a, b) => (a.name || "").localeCompare(b.name || "")),
  })
  return { modelsByManufacturer: query.data ?? [], loading: query.isFetching }
}

export function useProductCategoryOptions() {
  const query = useOptions(productCategoryKeys, (params) =>
    ProductCategoryService.getProductCategories(params),
  )
  return { productCategories: query.data ?? [], loading: query.isPending }
}

export function useProductSubcategoryOptionsByCategory(categoryId) {
  const query = useQuery({
    queryKey: [...productCategoryKeys.subcategoriesByCategory(categoryId), "options"],
    queryFn: () =>
      fetchAllPages((params) =>
        ProductCategoryService.getSubcategoriesByCategory(categoryId, params),
      ),
    enabled: Boolean(categoryId),
    staleTime: OPTIONS_STALE,
    select: (list) => [...list].sort((a, b) => (a.name || "").localeCompare(b.name || "")),
  })
  return { subcategoriesByCategory: query.data ?? [], loading: query.isFetching }
}
