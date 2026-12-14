import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf } from "@/api/dto"
import { VehicleModelService } from "@/modules/vehiclemodel/services/vehiclemodel"
import { vehicleModelKeys } from "../domain"
import { vehicleModelSchema, vehicleModelDefaults } from "../domain/schema"

export function useVehicleModelEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useDetailForm({
    schema: vehicleModelSchema,
    defaultValues: vehicleModelDefaults,
    queryKey: vehicleModelKeys.detail(id),
    queryFn: () => VehicleModelService.getVehicleModel(id),
    toForm: (data) => ({ name: data.name ?? "", manufacturer_id: idOf(data.manufacturer) }),
    submit: (values) => VehicleModelService.updateVehicleModel(id, values),
    redirectTo: "/modelos",
    invalidate: [vehicleModelKeys.all],
    errorFallback: "Erro ao atualizar modelo",
  })

  const remove = useResourceAction({
    mutationFn: () => VehicleModelService.deleteVehicleModel(id),
    confirm: {
      title: "Excluir modelo?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: [vehicleModelKeys.all],
    onSuccess: () => navigate("/modelos"),
    errorFallback: "Erro ao excluir modelo",
  })

  return { form, onSubmit, loading, handleDelete: remove.run }
}
