import { describe, it, expect } from "vitest"
import {
  purchaseOrderIsOpen,
  purchaseOrderStatusDate,
  purchaseOrderStatusTone,
  stockMovementTypeLabel,
} from "./status"

describe("purchaseOrderIsOpen", () => {
  it("só 'aberto' é considerado aberto", () => {
    expect(purchaseOrderIsOpen("aberto")).toBe(true)
    expect(purchaseOrderIsOpen("recebido")).toBe(false)
    expect(purchaseOrderIsOpen("cancelado")).toBe(false)
  })
})

describe("purchaseOrderStatusTone", () => {
  it("tem um tom por status conhecido e um fallback neutro", () => {
    expect(purchaseOrderStatusTone("aberto")).toContain("amber")
    expect(purchaseOrderStatusTone("recebido")).toContain("emerald")
    expect(purchaseOrderStatusTone("cancelado")).toContain("rose")
    expect(purchaseOrderStatusTone("xpto")).toContain("slate")
  })
})

describe("stockMovementTypeLabel", () => {
  it("traduz os tipos conhecidos", () => {
    expect(stockMovementTypeLabel("compra")).toBe("Compra")
    expect(stockMovementTypeLabel("cancelamento_venda")).toBe("Cancelamento de venda")
  })
})

describe("purchaseOrderStatusDate", () => {
  const dates = { received_at: "2026-12-01T10:00:00Z", cancelled_at: "2026-12-02T10:00:00Z" }

  it("recebido usa received_at e cancelado usa cancelled_at", () => {
    expect(purchaseOrderStatusDate({ ...dates, status: "recebido" })).toBe(dates.received_at)
    expect(purchaseOrderStatusDate({ ...dates, status: "cancelado" })).toBe(dates.cancelled_at)
  })

  it("aberto ou sem pedido não tem data", () => {
    expect(purchaseOrderStatusDate({ ...dates, status: "aberto" })).toBeNull()
    expect(purchaseOrderStatusDate(undefined)).toBeNull()
  })
})
