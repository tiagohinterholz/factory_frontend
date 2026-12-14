import { describe, it, expect, beforeEach } from "vitest"
import { screen, fireEvent, waitFor } from "@testing-library/react"
import { useForm } from "react-hook-form"
import { http, HttpResponse } from "msw"
import { server } from "@/test/msw/server"
import { API } from "@/test/msw/handlers"
import { renderWithProviders } from "@/test/render"
import { useAddressOptions } from "../hooks/address-options"
import StateCityFields from "./StateCityFields"

function AddressForm({ defaultValues = { state_id: "", city_id: "" }, disabled = false }) {
  const form = useForm({ defaultValues })
  const address = useAddressOptions(form.control)
  if (!address.ready) return <p>carregando</p>
  return <StateCityFields form={form} address={address} required disabled={disabled} />
}

beforeEach(() => {
  server.use(
    http.get(`${API}/estados/`, () =>
      HttpResponse.json({
        results: [
          { id: 1, name: "Paraná" },
          { id: 2, name: "Santa Catarina" },
        ],
        count: 2,
      }),
    ),
    http.get(`${API}/estados/1/cidades/`, () =>
      HttpResponse.json({
        results: [
          { id: 11, name: "Londrina" },
          { id: 10, name: "Curitiba" },
        ],
        count: 2,
      }),
    ),
    http.get(`${API}/estados/2/cidades/`, () =>
      HttpResponse.json({ results: [{ id: 20, name: "Joinville" }], count: 1 }),
    ),
  )
})

describe("<StateCityFields>", () => {
  it("só libera a cidade depois do estado e lista as cidades em ordem alfabética", async () => {
    renderWithProviders(<AddressForm />)

    const [stateSelect, city] = await screen.findAllByRole("combobox")
    expect(screen.getByText("Estado *")).toBeInTheDocument()
    expect(city).toBeDisabled()
    expect(city).toHaveDisplayValue("Selecione o estado primeiro")

    fireEvent.change(stateSelect, { target: { value: "1" } })

    await waitFor(() => expect(city).toBeEnabled())
    const names = Array.from(city.options).map((option) => option.textContent)
    expect(names).toEqual(["Selecione o(a) cidade *", "Curitiba", "Londrina"])
  })

  it("trocar o estado limpa a cidade escolhida", async () => {
    renderWithProviders(<AddressForm defaultValues={{ state_id: "1", city_id: "10" }} />)

    const [stateSelect, city] = await screen.findAllByRole("combobox")
    expect(city).toHaveValue("10")

    fireEvent.change(stateSelect, { target: { value: "2" } })

    await waitFor(() => expect(city).toHaveValue(""))
  })

  it("desabilitado mostra o valor sem dica de carregamento", async () => {
    renderWithProviders(<AddressForm defaultValues={{ state_id: "1", city_id: "10" }} disabled />)

    const [stateSelect, city] = await screen.findAllByRole("combobox")
    expect(stateSelect).toBeDisabled()
    expect(city).toBeDisabled()
    expect(city).toHaveDisplayValue("Curitiba")
  })
})
