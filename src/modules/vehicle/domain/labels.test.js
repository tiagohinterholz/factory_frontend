import { describe, it, expect } from "vitest"
import { vehicleLabel, relatedVehicleOption } from "./labels"

describe("vehicle labels", () => {
  it("junta fabricante e modelo e cai pro #id sem os dois", () => {
    expect(vehicleLabel({ id: 9, manufacturer: "VW", model: "Gol" })).toBe("VW Gol")
    expect(vehicleLabel({ id: 9, model: "Gol" })).toBe("Gol")
    expect(vehicleLabel(9)).toBe("Veículo #9")
  })

  it("relatedVehicleOption monta a opção extra do select, ou null sem veículo", () => {
    expect(relatedVehicleOption({ id: 9, manufacturer: "VW", model: "Gol" })).toEqual({
      id: "9",
      name: "VW Gol",
    })
    expect(relatedVehicleOption(undefined)).toBeNull()
  })
})
