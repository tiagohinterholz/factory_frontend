import { useOptions, useOptionsBy } from "@/modules/core/hooks/options"
import { ManufacturerService } from "../services/manufacturer"
import { manufacturerKeys } from "../domain"

export function useManufacturerOptions() {
  const query = useOptions(manufacturerKeys, (params) =>
    ManufacturerService.getManufacturers(params),
  )
  return { manufacturers: query.data ?? [], loading: query.isPending }
}

export function useModelOptionsByManufacturer(manufacturerId) {
  const query = useOptionsBy(
    manufacturerId,
    manufacturerKeys.modelsByManufacturer(manufacturerId),
    (params) => ManufacturerService.getModelsByManufacturer(manufacturerId, params),
    { sorted: true },
  )
  return { modelsByManufacturer: query.data ?? [], loading: query.isFetching }
}
