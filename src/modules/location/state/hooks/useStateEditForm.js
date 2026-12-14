import { useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { StateService } from "../services/state"
import { stateKeys } from "../domain"
import { stateSchema, stateDefaults } from "../domain/schema"

export function useStateEditForm() {
  const { id } = useParams()

  return useDetailForm({
    schema: stateSchema,
    defaultValues: stateDefaults,
    queryKey: stateKeys.detail(id),
    queryFn: () => StateService.getState(id),
    toForm: (data) => ({
      name: data.name ?? "",
      abbreviation: data.abbreviation ?? "",
      ibge_code: data.ibge_code ?? null,
      is_active: data.is_active ?? true,
    }),
    // PATCH grava só is_active; name/abbreviation/ibge_code são somente-leitura no backend.
    submit: (values) => StateService.updateState(id, { is_active: values.is_active }),
    redirectTo: "/estados",
    invalidate: [stateKeys.all],
    errorFallback: "Erro ao atualizar estado",
  })
}
