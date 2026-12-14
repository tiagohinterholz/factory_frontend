import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { ManufacturerService } from "@/modules/manufacturer/services/manufacturer"
import { manufacturerKeys } from "../domain"
import { manufacturerSchema, manufacturerDefaults } from "../domain/schema"

export function useManufacturerEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useDetailForm({
    schema: manufacturerSchema,
    defaultValues: manufacturerDefaults,
    queryKey: manufacturerKeys.detail(id),
    queryFn: () => ManufacturerService.getManufacturer(id),
    toForm: (data) => ({ name: data.name ?? "", is_active: data.is_active ?? true }),
    submit: (values) => ManufacturerService.updateManufacturer(id, values),
    redirectTo: "/marcas",
    invalidate: [manufacturerKeys.all],
    errorFallback: "Erro ao atualizar marca",
  })

  const remove = useResourceAction({
    mutationFn: () => ManufacturerService.deleteManufacturer(id),
    confirm: {
      title: "Excluir marca?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: [manufacturerKeys.all],
    onSuccess: () => navigate("/marcas"),
    errorFallback: "Erro ao excluir marca",
  })

  return { form, onSubmit, loading, handleDelete: remove.run }
}
