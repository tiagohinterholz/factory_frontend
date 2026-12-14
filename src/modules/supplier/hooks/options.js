import { useOptions } from "@/modules/core/hooks/options"
import { SupplierService } from "../services/supplier"
import { supplierKeys } from "../domain"

export function useSupplierOptions() {
  const query = useOptions(supplierKeys, (params) => SupplierService.getSupplier(params))
  return { supplier: query.data ?? [], loading: query.isPending }
}
