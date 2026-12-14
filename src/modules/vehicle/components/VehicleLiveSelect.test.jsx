import { describe, it, expect, vi, beforeEach } from "vitest"
import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { http, HttpResponse } from "msw"
import { server } from "@/test/msw/server"
import { API } from "@/test/msw/handlers"
import { renderWithProviders } from "@/test/render"
import VehicleLiveSelect from "./VehicleLiveSelect"

const CURRENT_YEAR = String(new Date().getFullYear())

beforeEach(() => {
  localStorage.setItem("user", JSON.stringify({ email: "a@a.com", business_id: 3, role: "admin" }))
})

const baseVehicles = [
  {
    id: 1,
    plate: "ABC-1234",
    manufacturer: { id: 1, name: "Volkswagen" },
    model: { id: 1, name: "Gol" },
    client: { id: 9 },
  },
  {
    id: 2,
    plate: "XYZ-9999",
    manufacturer: { id: 2, name: "Fiat" },
    model: { id: 2, name: "Uno" },
    client: { id: 20 },
  },
]

let vehicleRequests

function mockVehicles(all = baseVehicles) {
  vehicleRequests = []
  server.use(
    http.get(`${API}/veiculos/`, ({ request }) => {
      const params = new URL(request.url).searchParams
      vehicleRequests.push(params)
      const clientId = params.get("client_id")
      const search = (params.get("search") ?? "").toLowerCase()
      const results = all.filter(
        (vehicle) =>
          (!clientId || String(vehicle.client?.id) === clientId) &&
          (!search ||
            [vehicle.plate, vehicle.manufacturer?.name, vehicle.model?.name].some((text) =>
              text?.toLowerCase().includes(search),
            )),
      )
      return HttpResponse.json({ results, count: results.length })
    }),
  )
}

describe("<VehicleLiveSelect>", () => {
  it("pede ao servidor só os veículos do clientId recebido", async () => {
    mockVehicles()
    const user = userEvent.setup()
    renderWithProviders(
      <VehicleLiveSelect label="Veículo" value="" onChange={vi.fn()} clientId={9} />,
    )

    const input = await screen.findByRole("combobox")
    await user.click(input)

    expect(await screen.findByRole("option", { name: "Volkswagen Gol" })).toBeInTheDocument()
    expect(screen.queryByRole("option", { name: /Fiat Uno/ })).not.toBeInTheDocument()
    expect(vehicleRequests.every((params) => params.get("client_id") === "9")).toBe(true)
  })

  it("a placa entra na busca mas não aparece no texto exibido da opção", async () => {
    mockVehicles([baseVehicles[0]])
    const user = userEvent.setup()
    renderWithProviders(
      <VehicleLiveSelect label="Veículo" value="" onChange={vi.fn()} clientId={9} />,
    )

    const input = await screen.findByRole("combobox")
    await user.click(input)

    const option = await screen.findByRole("option", { name: "Volkswagen Gol" })
    expect(option).not.toHaveTextContent("ABC-1234")

    await user.type(input, "ABC-1234")
    expect(await screen.findByRole("option", { name: "Volkswagen Gol" })).toBeInTheDocument()
  })

  it("o texto digitado vai pro servidor como search", async () => {
    mockVehicles([baseVehicles[0], { ...baseVehicles[1], client: { id: 9 } }])
    const user = userEvent.setup()
    renderWithProviders(
      <VehicleLiveSelect label="Veículo" value="" onChange={vi.fn()} clientId={9} />,
    )

    const input = await screen.findByRole("combobox")
    await user.click(input)
    await screen.findByRole("option", { name: /Volkswagen Gol/ })
    await user.type(input, "xyz-9999")

    await waitFor(() =>
      expect(screen.queryByRole("option", { name: /Volkswagen Gol/ })).not.toBeInTheDocument(),
    )
    expect(screen.getByRole("option", { name: /Fiat Uno/ })).toBeInTheDocument()
    expect(vehicleRequests.at(-1).get("search")).toBe("xyz-9999")
  })

  it("com requireClient=false busca em todos os veículos, sem atalho de criar", async () => {
    mockVehicles()
    const user = userEvent.setup()
    renderWithProviders(
      <VehicleLiveSelect label="Veículo" value="" onChange={vi.fn()} requireClient={false} />,
    )

    const input = await screen.findByRole("combobox")
    expect(input).toBeEnabled()
    await user.click(input)

    expect(await screen.findByRole("option", { name: "Volkswagen Gol" })).toBeInTheDocument()
    expect(screen.getByRole("option", { name: "Fiat Uno" })).toBeInTheDocument()
    expect(screen.queryByRole("option", { name: "Cadastrar novo veículo" })).not.toBeInTheDocument()
    expect(vehicleRequests[0].has("client_id")).toBe(false)
  })

  it("veículo selecionado fora da página atual é buscado pelo id pra mostrar o nome", async () => {
    mockVehicles([baseVehicles[1]])
    server.use(
      http.get(`${API}/veiculos/77/`, () =>
        HttpResponse.json({
          id: 77,
          plate: "OLD-0077",
          manufacturer: { id: 3, name: "Ford" },
          model: { id: 3, name: "Ka" },
          client: { id: 20 },
        }),
      ),
    )
    renderWithProviders(
      <VehicleLiveSelect label="Veículo" value="77" onChange={vi.fn()} clientId={20} />,
    )

    await waitFor(() => expect(screen.getByRole("combobox")).toHaveValue("Ford Ka"))
  })

  it("sem clientId, fica desabilitado com disabledHint e sem atalho de criar", async () => {
    mockVehicles()
    renderWithProviders(<VehicleLiveSelect label="Veículo" value="" onChange={vi.fn()} />)

    const input = await screen.findByRole("combobox")
    expect(input).toBeDisabled()
    expect(input).toHaveAttribute("placeholder", "Escolha um cliente primeiro")
  })

  it("com clientId e sem match, mostra 'Cadastrar novo veículo' que abre o modal com o cliente certo", async () => {
    mockVehicles()
    const user = userEvent.setup()
    renderWithProviders(
      <VehicleLiveSelect label="Veículo" value="" onChange={vi.fn()} clientId={9} />,
    )

    const input = await screen.findByRole("combobox")
    await user.click(input)
    await screen.findByRole("option", { name: /Volkswagen Gol/ })
    await user.type(input, "nenhum-veiculo-bate")

    await user.click(await screen.findByRole("option", { name: "Cadastrar novo veículo" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
  })

  it("modal criado com sucesso seleciona o veículo novo automaticamente e fecha", async () => {
    mockVehicles()
    server.use(
      http.get(`${API}/marcas/`, () =>
        HttpResponse.json({ results: [{ id: 1, name: "Volkswagen" }], count: 1 }),
      ),
      http.get(`${API}/marcas/1/modelos/`, () =>
        HttpResponse.json({ results: [{ id: 1, name: "Gol" }], count: 1 }),
      ),
      http.post(`${API}/veiculos/`, async ({ request }) => {
        const body = await request.json()
        return HttpResponse.json({ id: 55, plate: "NEW-0001", ...body }, { status: 201 })
      }),
    )
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(
      <VehicleLiveSelect label="Veículo" value="" onChange={onChange} clientId={9} />,
    )

    const input = await screen.findByRole("combobox")
    await user.click(input)
    await screen.findByRole("option", { name: /Volkswagen Gol/ })
    await user.type(input, "nenhum-veiculo-bate")
    await user.click(await screen.findByRole("option", { name: "Cadastrar novo veículo" }))

    const dialog = await screen.findByRole("dialog")
    await within(dialog).findByRole("option", { name: "Volkswagen" })
    const selects = within(dialog).getAllByRole("combobox")
    await user.selectOptions(selects[0], "1")
    await within(dialog).findByRole("option", { name: "Gol" })

    const selectsAfter = within(dialog).getAllByRole("combobox")
    await user.selectOptions(selectsAfter[1], "1")
    await user.selectOptions(selectsAfter[2], CURRENT_YEAR)
    await user.selectOptions(selectsAfter[3], CURRENT_YEAR)
    await user.selectOptions(selectsAfter[4], "gasolina")
    await user.type(within(dialog).getByPlaceholderText("ABC-1234"), "NEW-0001")
    await user.click(within(dialog).getByRole("button", { name: "Salvar Veículo" }))

    await waitFor(() => expect(onChange).toHaveBeenCalledWith("55"))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })
})
