import { useWatch } from "react-hook-form"
import { ClientLiveSelect } from "@/modules/client"
import { relatedClientOption } from "@/modules/client/domain"
import { relatedVehicleOption } from "../domain"
import VehicleLiveSelect from "./VehicleLiveSelect"

export default function ClientVehicleFields({ form, record, disabled = false }) {
  const {
    control,
    setValue,
    formState: { errors },
  } = form
  const [clientId, vehicleId] = useWatch({ control, name: ["client_id", "vehicle_id"] })

  return (
    <>
      <ClientLiveSelect
        label="Cliente"
        value={clientId}
        onChange={(value) => {
          if (value === clientId) return
          setValue("client_id", value, { shouldDirty: true })
          setValue("vehicle_id", "", { shouldDirty: true })
        }}
        disabled={disabled}
        error={errors.client_id?.message}
        extraOption={relatedClientOption(record.client)}
      />
      <VehicleLiveSelect
        label="Veículo"
        value={vehicleId}
        onChange={(value) => setValue("vehicle_id", value, { shouldDirty: true })}
        clientId={clientId}
        disabled={disabled}
        disabledHint="Selecione o cliente primeiro"
        error={errors.vehicle_id?.message}
        extraOption={relatedVehicleOption(record.vehicle)}
      />
    </>
  )
}
