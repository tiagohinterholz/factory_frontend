import { idOf } from "@/api/dto"

export function vehicleLabel(vehicle) {
  return vehicle?.manufacturer || vehicle?.model
    ? `${vehicle.manufacturer ?? ""} ${vehicle.model ?? ""}`.trim()
    : `Veículo #${idOf(vehicle)}`
}

export function relatedVehicleOption(vehicle) {
  return vehicle ? { id: idOf(vehicle), name: vehicleLabel(vehicle) } : null
}
