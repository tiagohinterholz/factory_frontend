import { useState } from "react"
import AsyncLiveSelect from "@/modules/core/components/AsyncLiveSelect"
import { VehicleService } from "../services/vehicle"
import { vehicleKeys } from "../domain"
import VehicleQuickCreateModal from "./VehicleQuickCreateModal"

const toVehicleOption = (vehicle) => ({
  id: vehicle.id,
  name: `${vehicle.manufacturer?.name ?? ""} ${vehicle.model?.name ?? ""}`.trim(),
})

export default function VehicleLiveSelect({
  label,
  value,
  onChange,
  clientId,
  error,
  disabled = false,
  disabledHint = "Escolha um cliente primeiro",
  extraOption,
  requireClient = true,
}) {
  const [modalOpen, setModalOpen] = useState(false)
  const hasClient = Boolean(clientId)

  return (
    <>
      <AsyncLiveSelect
        label={label}
        queryKey={vehicleKeys.all}
        fetchList={(params) => VehicleService.getVehicle(params)}
        fetchOne={(id) => VehicleService.getVehicleById(id)}
        toOption={toVehicleOption}
        params={hasClient ? { client_id: clientId } : undefined}
        value={value}
        onChange={(id) => onChange?.(id)}
        error={error}
        disabled={disabled || (requireClient && !hasClient)}
        disabledHint={disabledHint}
        createLabel="Cadastrar novo veículo"
        onCreateNew={hasClient ? () => setModalOpen(true) : undefined}
        extraOption={extraOption}
      />
      {hasClient && (
        <VehicleQuickCreateModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onCreated={(vehicle) => onChange?.(String(vehicle.id))}
          clientId={clientId}
        />
      )}
    </>
  )
}
