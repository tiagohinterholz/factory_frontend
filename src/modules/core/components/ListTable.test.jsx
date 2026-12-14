import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import ListTable from "./ListTable"

const columns = [
  { header: "Nome", sortKey: "name", accessor: (item) => item.name },
  { header: "Telefone", accessor: (item) => item.phone },
]
const data = [{ id: 1, name: "Ana", phone: "999" }]

const listState = (overrides = {}) => ({
  loading: false,
  error: null,
  refetch: vi.fn(),
  currentPage: 1,
  setCurrentPage: vi.fn(),
  totalItems: 1,
  pageSize: 10,
  ordering: "",
  toggleSort: vi.fn(),
  ...overrides,
})

const renderTable = (list, props = {}) =>
  render(
    <MemoryRouter>
      <ListTable columns={columns} data={data} list={list} {...props} />
    </MemoryRouter>,
  )

describe("<ListTable> — ordenação", () => {
  it("coluna com sortKey vira botão; sem sortKey fica texto", () => {
    renderTable(listState())
    expect(screen.getByRole("button", { name: /nome/i })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /telefone/i })).not.toBeInTheDocument()
  })

  it("clicar no cabeçalho chama toggleSort com o sortKey", () => {
    const list = listState()
    renderTable(list)
    fireEvent.click(screen.getByRole("button", { name: /nome/i }))
    expect(list.toggleSort).toHaveBeenCalledWith("name")
  })

  it("sem toggleSort, o cabeçalho não é clicável mesmo com sortKey", () => {
    renderTable(listState({ toggleSort: undefined }))
    expect(screen.queryByRole("button", { name: /nome/i })).not.toBeInTheDocument()
    expect(screen.getByText("Nome")).toBeInTheDocument()
  })
})

describe("<ListTable> — paginação", () => {
  it("usa o pageSize da listagem para a faixa e o total de páginas", () => {
    renderTable(listState({ currentPage: 2, totalItems: 37, pageSize: 20 }))
    expect(screen.getByText("21")).toBeInTheDocument()
    expect(screen.getAllByText("37")).toHaveLength(2)
    expect(screen.getByText("2 / 2")).toBeInTheDocument()
  })

  it("os botões de página chamam setCurrentPage", () => {
    const list = listState({ currentPage: 2, totalItems: 37 })
    renderTable(list)
    const [previous, next] = screen.getAllByRole("button").slice(-2)
    fireEvent.click(previous)
    fireEvent.click(next)
    expect(list.setCurrentPage).toHaveBeenNthCalledWith(1, 1)
    expect(list.setCurrentPage).toHaveBeenNthCalledWith(2, 3)
  })
})

describe("<ListTable> — ações da linha", () => {
  it("rowActions monta o link de edição e o botão de excluir", () => {
    const onDelete = vi.fn()
    renderTable(listState(), { rowActions: { editLinkPrefix: "/clientes", onDelete } })
    expect(screen.getByRole("link", { name: "Editar" })).toHaveAttribute("href", "/clientes/1")
    fireEvent.click(screen.getByRole("button", { name: "Excluir" }))
    expect(onDelete).toHaveBeenCalledWith(data[0])
  })

  it("readOnly troca editar por ver", () => {
    renderTable(listState(), { rowActions: { editLinkPrefix: "/estados", readOnly: true } })
    expect(screen.getByRole("link", { name: "Ver" })).toHaveAttribute("href", "/estados/1")
  })

  it("erro mostra o tentar de novo ligado ao refetch", () => {
    const list = listState({ error: new Error("x") })
    renderTable(list)
    fireEvent.click(screen.getByRole("button", { name: /tentar de novo/i }))
    expect(list.refetch).toHaveBeenCalled()
  })
})
