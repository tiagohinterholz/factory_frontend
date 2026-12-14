import { describe, it, expect } from "vitest"
import { buildSidebarNav, groupsOf, isGroupActive, isLinkActive } from "./sidebar-nav"

const admin = {
  businessId: 3,
  userId: 7,
  canViewDashboard: true,
  canViewClients: true,
  canViewAppointments: true,
  canViewVehicles: true,
  canViewLocations: true,
  canViewSupplies: true,
  canManagePurchases: true,
  canViewBudgets: true,
  canViewOrders: true,
  canViewFiscalNotes: true,
  canViewFinancial: true,
  canViewBusiness: true,
  canManageLicenses: true,
  canManageUsers: true,
}

function group(id, permissions = admin) {
  return groupsOf(buildSidebarNav(permissions)).find((node) => node.id === id)
}

function child(groupId, label, permissions = admin) {
  return group(groupId, permissions).children.find((node) => node.label === label)
}

describe("buildSidebarNav", () => {
  it("Lançamentos só fica ativo fora das subrotas do financeiro", () => {
    const entries = child("financial", "Lançamentos")

    expect(isLinkActive(entries, "/financeiro")).toBe(true)
    expect(isLinkActive(entries, "/financeiro/12")).toBe(true)
    expect(isLinkActive(entries, "/financeiro/categorias")).toBe(false)
    expect(isLinkActive(entries, "/financeiro/relatorios")).toBe(false)
  })

  it("Gestão só fica ativa na raiz de /configuracoes", () => {
    const business = child("settings", "Gestão")

    expect(isLinkActive(business, "/configuracoes")).toBe(true)
    expect(isLinkActive(business, "/configuracoes/licenca")).toBe(false)
  })

  it("grupo fica ativo por qualquer filho, inclusive os aninhados", () => {
    expect(isGroupActive(group("supplies"), "/subcategorias-produto/4")).toBe(true)
    expect(isGroupActive(group("supplies"), "/clientes")).toBe(false)
    expect(isGroupActive(group("financial"), "/financeiro/tags")).toBe(true)
  })

  it("Licenças aponta para a própria licença ou para a lista geral", () => {
    expect(child("settings", "Licenças").path).toBe("/configuracoes/licenca")
    expect(child("settings", "Licenças", { ...admin, businessId: null }).path).toBe("/licencas")
  })
})
