import { useOptionsBy } from "@/modules/core/hooks/options"
import { OrderService } from "../services/order"
import { orderKeys } from "../domain"

export function useOrderOptionsByVehicle(vehicleId) {
  const query = useOptionsBy(vehicleId, orderKeys.byVehicle(vehicleId), (params) =>
    OrderService.getOrder({ ...params, vehicle_id: vehicleId }),
  )
  return { orders: query.data ?? [], loading: Boolean(vehicleId) && query.isPending }
}
