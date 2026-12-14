import { useResourceForm } from "@/modules/core/hooks/useResourceForm"
import { ManufacturerService } from "@/modules/manufacturer/services/manufacturer"
import { manufacturerKeys } from "../domain"
import { manufacturerSchema, manufacturerDefaults } from "../domain/schema"

export function useManufacturerForm() {
  return useResourceForm({
    schema: manufacturerSchema,
    defaultValues: manufacturerDefaults,
    submit: (values) => ManufacturerService.createManufacturer(values),
    redirectTo: "/marcas",
    invalidate: [manufacturerKeys.all],
    errorFallback: "Erro ao criar marca",
  })
}
