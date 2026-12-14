import { useLocation } from "react-router-dom"
import { useResourceForm } from "@/modules/core/hooks/useResourceForm"
import { CityService } from "@/modules/location/city/services/city"
import { cityKeys } from "../domain"
import { citySchema, cityDefaults } from "../domain/schema"

export function useCityForm() {
  const location = useLocation()
  const preselectedState = location.state?.stateId

  return useResourceForm({
    schema: citySchema,
    defaultValues: {
      ...cityDefaults,
      state_id: preselectedState ? String(preselectedState) : "",
    },
    submit: (values) => CityService.createCity(values),
    redirectTo: "/cidades",
    invalidate: [cityKeys.all],
    errorFallback: "Erro ao criar cidade",
  })
}
