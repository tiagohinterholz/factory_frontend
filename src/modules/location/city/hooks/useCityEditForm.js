import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { CityService } from "@/modules/location/city/services/city"
import { cityKeys } from "../domain"
import { citySchema, cityDefaults } from "../domain/schema"

export function useCityEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useDetailForm({
    schema: citySchema,
    defaultValues: cityDefaults,
    queryKey: cityKeys.detail(id),
    queryFn: () => CityService.getCity(id),
    toForm: (data) => ({
      name: data.name ?? "",
      state_id: String(data.state?.id ?? data.state ?? ""),
    }),
    submit: (values) => CityService.updateCity(id, values),
    redirectTo: "/cidades",
    invalidate: [cityKeys.all],
    errorFallback: "Erro ao atualizar cidade",
  })

  const remove = useResourceAction({
    mutationFn: () => CityService.deleteCity(id),
    confirm: {
      title: "Excluir cidade?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: [cityKeys.all],
    onSuccess: () => navigate("/cidades"),
    errorFallback: "Erro ao excluir cidade",
  })

  return { form, onSubmit, loading, handleDelete: remove.run }
}
