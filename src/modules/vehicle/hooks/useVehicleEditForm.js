import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { vehicleKeys } from "@/modules/vehicle/domain/query-keys"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf } from "@/api/dto"
import { VehicleService } from "@/modules/vehicle/services/vehicle"
import { vehicleSchema, vehicleDefaults } from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

// dto da API -> shape do form (ids como string)
function toVehicleForm(data) {
  return {
    business_id: idOf(data.business),
    client_id: idOf(data.client),
    manufacturer_id: idOf(data.manufacturer),
    model_id: idOf(data.model),
    // vira <select> (ver constants/vehicle.js) — precisa bater com a string
    // do value da <option>, não o número cru que a API manda
    year: data.year != null ? String(data.year) : "",
    year_model: data.year_model != null ? String(data.year_model) : "",
    plate: data.plate ?? "",
    color: data.color ?? "",
    fuel: data.fuel ?? "",
    mileage: data.mileage ?? "",
  }
}

export function useVehicleEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useDetailForm({
    schema: vehicleSchema,
    defaultValues: vehicleDefaults,
    queryKey: vehicleKeys.detail(id),
    queryFn: () => VehicleService.getVehicleById(id),
    toForm: toVehicleForm,
    submit: (values) => VehicleService.updateVehicle(id, values),
    redirectTo: "/veiculos",
    invalidate: domainEvents.vehicleChanged(),
    errorFallback: "Erro ao atualizar veículo",
  })

  const remove = useResourceAction({
    mutationFn: () => VehicleService.deleteVehicle(id),
    confirm: {
      title: "Excluir veículo?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: domainEvents.vehicleChanged(),
    onSuccess: () => navigate("/veiculos"),
    errorFallback: "Erro ao excluir veículo",
  })

  return { form, onSubmit, loading, handleDelete: remove.run }
}
