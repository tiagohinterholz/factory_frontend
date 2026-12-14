import { useEffect } from "react"
import { useResourceForm } from "@/modules/core/hooks/useResourceForm"
import { VehicleModelService } from "@/modules/vehiclemodel"
import { vehicleModelKeys } from "@/modules/vehiclemodel/domain"
import { vehicleModelSchema, vehicleModelDefaults } from "@/modules/vehiclemodel/domain/schema"
import { manufacturerKeys } from "@/modules/manufacturer/domain"
import { useManufacturerOptions } from "@/modules/manufacturer"
import Modal from "@/modules/core/components/Modal"
import FormField from "@/modules/core/components/FormField"
import PrimaryButton from "@/modules/core/components/PrimaryButton"
import { sameId } from "@/api/dto"

export default function ModelQuickCreateModal({ open, onClose, onCreated, manufacturerId }) {
  const canOpen = Boolean(open && manufacturerId)

  useEffect(() => {
    if (open && !manufacturerId) {
      console.warn(
        "ModelQuickCreateModal: recusando abrir sem manufacturerId — escolha a marca primeiro.",
      )
    }
  }, [open, manufacturerId])

  const { manufacturers } = useManufacturerOptions()
  const manufacturerName =
    manufacturers.find((manufacturer) => sameId(manufacturer.id, manufacturerId))?.name ?? ""

  const { form, onSubmit } = useResourceForm({
    schema: vehicleModelSchema,
    defaultValues: {
      ...vehicleModelDefaults,
      manufacturer_id: manufacturerId ? String(manufacturerId) : "",
    },
    submit: (values) => VehicleModelService.createVehicleModel(values),
    redirectTo: null,
    onSuccess: (model) => {
      onCreated?.(model)
      onClose?.()
      form.reset()
    },
    invalidate: [vehicleModelKeys.all, manufacturerKeys.modelsByManufacturer(manufacturerId)],
    errorFallback: "Erro ao criar modelo",
  })
  const {
    register,
    setValue,
    formState: { errors, isSubmitting },
  } = form

  useEffect(() => {
    setValue("manufacturer_id", manufacturerId ? String(manufacturerId) : "")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manufacturerId])

  function handleClose() {
    form.reset()
    onClose?.()
  }

  return (
    <Modal open={canOpen} onClose={handleClose} title="Cadastrar novo modelo">
      <form className="space-y-6" onSubmit={onSubmit}>
        <FormField label="Marca" value={manufacturerName} disabled readOnly onChange={() => {}} />

        <FormField
          label="Nome"
          placeholder="Ex: Corolla"
          error={errors.name?.message}
          registration={register("name")}
        />

        <div className="pt-2 flex justify-end">
          <PrimaryButton type="submit" fullWidth={false} disabled={isSubmitting}>
            Salvar Modelo
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  )
}
