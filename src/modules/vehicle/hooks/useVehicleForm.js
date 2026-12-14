import { useAuth } from "@/modules/auth/context/auth-context"
import { useResourceForm } from "@/modules/core/hooks/useResourceForm"
import { VehicleService } from "@/modules/vehicle/services/vehicle"
import { vehicleSchema, vehicleDefaults } from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

export function useVehicleForm({ clientId, redirectTo = "/veiculos", onSuccess } = {}) {
  const { businessId } = useAuth()

  return useResourceForm({
    schema: vehicleSchema,
    defaultValues: {
      ...vehicleDefaults,
      business_id: businessId ? String(businessId) : "",
      client_id: clientId ? String(clientId) : "",
    },
    submit: (values) => VehicleService.createVehicle(values),
    redirectTo,
    onSuccess,
    invalidate: domainEvents.vehicleChanged(),
    errorFallback: "Erro ao criar veículo",
  })
}
