import { describe, it, expect, vi, beforeEach } from "vitest"
import { screen, fireEvent } from "@testing-library/react"
import { renderWithProviders } from "@/test/render"
import FiscalDocumentPanel from "./FiscalDocumentPanel"
import { useOrderFiscalDocument } from "@/modules/order/hooks/useOrderFiscalDocument"

vi.mock("@/modules/order/hooks/useOrderFiscalDocument", async (importOriginal) => ({
  ...(await importOriginal()),
  useOrderFiscalDocument: vi.fn(),
}))

beforeEach(() => {
  localStorage.setItem("user", JSON.stringify({ email: "a@a.com", business_id: 3, role: "admin" }))
})

describe('<FiscalDocumentPanel kind="product">', () => {
  it("nota falhou: mostra só a tag Falhou, sem o erro cru, com uma ação pra ver o motivo", async () => {
    useOrderFiscalDocument.mockReturnValue({
      note: { status: "failed", error_message: "Rejeição 539: duplicidade" },
      loading: false,
      emit: vi.fn(),
      emitting: false,
    })

    renderWithProviders(<FiscalDocumentPanel orderId="1" kind="product" />)

    expect(screen.getByText("Falhou")).toBeInTheDocument()
    expect(screen.queryByText("Rejeição 539: duplicidade")).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Ver motivo da falha na NF-e" }))

    expect(await screen.findByText("Rejeição 539: duplicidade")).toBeInTheDocument()
  })

  it("nota emitida não mostra ação de ver erro", async () => {
    useOrderFiscalDocument.mockReturnValue({
      note: { status: "issued", number: "123" },
      loading: false,
      emit: vi.fn(),
      emitting: false,
    })

    renderWithProviders(<FiscalDocumentPanel orderId="1" kind="product" />)

    expect(await screen.findByText("Emitida")).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: "Ver motivo da falha na NF-e" }),
    ).not.toBeInTheDocument()
  })

  it("nota emitida com XML guardado: oferece DANFE e XML pela rota autenticada", () => {
    useOrderFiscalDocument.mockReturnValue({
      note: {
        status: "issued",
        number: "15",
        access_key: "43261107181156000165550010000000151958695471",
        has_xml: true,
        danfe_url: "https://exemplo.test/danfe.pdf",
        xml_url: "https://exemplo.test/nota.xml",
      },
      loading: false,
      emit: vi.fn(),
      emitting: false,
    })

    renderWithProviders(<FiscalDocumentPanel orderId="1" kind="product" />)

    expect(screen.getByRole("button", { name: "DANFE" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /xml/i })).toBeInTheDocument()
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
  })

  it("nota antiga sem XML guardado: mantém os links externos", () => {
    useOrderFiscalDocument.mockReturnValue({
      note: {
        status: "issued",
        number: "9",
        has_xml: false,
        danfe_url: "https://exemplo.test/danfe.pdf",
        xml_url: "https://exemplo.test/nota.xml",
      },
      loading: false,
      emit: vi.fn(),
      emitting: false,
    })

    renderWithProviders(<FiscalDocumentPanel orderId="1" kind="product" />)

    expect(screen.getByRole("link", { name: /danfe/i })).toHaveAttribute(
      "href",
      "https://exemplo.test/danfe.pdf",
    )
    expect(screen.getByRole("link", { name: /xml/i })).toHaveAttribute(
      "href",
      "https://exemplo.test/nota.xml",
    )
    expect(screen.queryByRole("button", { name: "DANFE" })).not.toBeInTheDocument()
  })
})

describe('<FiscalDocumentPanel kind="service">', () => {
  it("nota falhou: mostra só a tag Falhou, sem o erro cru, com uma ação pra ver o motivo", async () => {
    useOrderFiscalDocument.mockReturnValue({
      note: { status: "failed", error_message: "cTribNac inválido" },
      loading: false,
      emit: vi.fn(),
      emitting: false,
    })

    renderWithProviders(<FiscalDocumentPanel orderId="1" kind="service" />)

    expect(screen.getByText("Falhou")).toBeInTheDocument()
    expect(screen.queryByText("cTribNac inválido")).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Ver motivo da falha na NFS-e" }))

    expect(await screen.findByText("cTribNac inválido")).toBeInTheDocument()
  })

  it("nota emitida com XML guardado: oferece DANFSe e XML pela rota autenticada", () => {
    useOrderFiscalDocument.mockReturnValue({
      note: {
        status: "issued",
        number: "2",
        access_key: "43021052207181156000165000000000000226115702272762",
        has_xml: true,
        danfe_url: null,
        xml_url: null,
      },
      loading: false,
      emit: vi.fn(),
      emitting: false,
    })

    renderWithProviders(<FiscalDocumentPanel orderId="1" kind="service" />)

    expect(screen.getByRole("button", { name: /danfse/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /xml/i })).toBeInTheDocument()
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
  })

  it("nota antiga sem XML guardado: mantém os links externos", () => {
    useOrderFiscalDocument.mockReturnValue({
      note: {
        status: "issued",
        number: "9",
        has_xml: false,
        danfe_url: "https://exemplo.test/danfse.pdf",
        xml_url: "https://exemplo.test/nota.xml",
      },
      loading: false,
      emit: vi.fn(),
      emitting: false,
    })

    renderWithProviders(<FiscalDocumentPanel orderId="1" kind="service" />)

    expect(screen.getByRole("link", { name: /danfe/i })).toHaveAttribute(
      "href",
      "https://exemplo.test/danfse.pdf",
    )
    expect(screen.queryByRole("button", { name: /danfse/i })).not.toBeInTheDocument()
  })
})
