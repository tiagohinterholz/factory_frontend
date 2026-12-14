import { describe, it, expect, vi, afterEach } from "vitest"
import { reportError } from "./report-error"

afterEach(() => vi.restoreAllMocks())

describe("reportError", () => {
  it("registra o erro e devolve a mensagem pronta para o usuário", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    const error = { response: { status: 400, data: { cpf: ["CPF inválido."] } } }

    const result = reportError(error, "Falhou.")

    expect(log).toHaveBeenCalledWith(error)
    expect(result).toEqual({ message: "CPF inválido.", fields: { cpf: "CPF inválido." } })
  })

  it("sem resposta do servidor cai na mensagem de conexão", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})

    expect(reportError(new Error("Network Error"), "Falhou.").message).toBe(
      "Sem conexão com o servidor. Verifique sua internet.",
    )
  })
})
