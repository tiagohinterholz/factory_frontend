import { describe, it, expect } from "vitest"
import { clientLabel, relatedClientOption } from "./labels"

describe("client labels", () => {
  it("usa o display_name e cai pro #id sem nome", () => {
    expect(clientLabel({ id: 5, display_name: "Ana Lima" })).toBe("Ana Lima")
    expect(clientLabel(7)).toBe("Cliente #7")
  })

  it("relatedClientOption monta a opção extra do select, ou null sem cliente", () => {
    expect(relatedClientOption({ id: 5, display_name: "Ana Lima" })).toEqual({
      id: "5",
      name: "Ana Lima",
    })
    expect(relatedClientOption(null)).toBeNull()
  })
})
