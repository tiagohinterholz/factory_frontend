import {
  LayoutDashboard,
  Users,
  Car,
  MapPin,
  ClipboardList,
  Boxes,
  FileText,
  Calendar,
  TrendingUp,
  Settings,
  Wallet,
} from "lucide-react"

export function buildSidebarNav(permissions) {
  const {
    businessId,
    userId,
    canViewDashboard,
    canViewClients,
    canViewAppointments,
    canViewVehicles,
    canViewLocations,
    canViewSupplies,
    canManagePurchases,
    canViewBudgets,
    canViewOrders,
    canViewFiscalNotes,
    canViewFinancial,
    canViewBusiness,
    canManageLicenses,
    canManageUsers,
  } = permissions
  const ownBusiness = Boolean(businessId && canViewBusiness)
  const licensePath = businessId ? "/configuracoes/licenca" : "/licencas"

  return {
    main: [
      [
        {
          path: "/dashboard",
          label: "Dashboard",
          icon: LayoutDashboard,
          visible: canViewDashboard,
        },
        { path: "/clientes", label: "Clientes", icon: Users, visible: canViewClients },
        {
          path: "/agendamentos",
          label: "Agendamentos",
          icon: Calendar,
          visible: canViewAppointments,
        },
      ],
      [
        {
          id: "vehicles",
          label: "Veículos",
          icon: Car,
          visible: canViewVehicles,
          children: [
            { path: "/marcas", label: "Marcas" },
            { path: "/modelos", label: "Modelos" },
            { path: "/veiculos", label: "Veículos" },
          ],
        },
      ],
      [
        {
          id: "locations",
          label: "Localização",
          icon: MapPin,
          visible: canViewLocations,
          children: [
            { path: "/estados", label: "Estados" },
            { path: "/cidades", label: "Cidades" },
          ],
        },
      ],
      [
        {
          id: "supplies",
          label: "Suprimentos",
          icon: Boxes,
          visible: canViewSupplies,
          children: [
            { path: "/fornecedores", label: "Fornecedores" },
            { path: "/produtos", label: "Produtos" },
            {
              id: "product-taxonomy",
              children: [
                { path: "/categorias-produto", label: "Categorias" },
                { path: "/subcategorias-produto", label: "Subcategorias" },
              ],
            },
            { path: "/servicos", label: "Serviços" },
            { path: "/compras", label: "Compras", visible: canManagePurchases },
          ],
        },
      ],
      [
        { path: "/orcamentos", label: "Orçamentos", icon: TrendingUp, visible: canViewBudgets },
        {
          path: "/ordens",
          label: "Ordens de Serviço",
          icon: ClipboardList,
          visible: canViewOrders,
        },
      ],
      [
        {
          id: "fiscal",
          label: "Notas Fiscais",
          icon: FileText,
          visible: canViewFiscalNotes,
          children: [
            { path: "/notas-fiscais/nfe", label: "NF-e" },
            { path: "/notas-fiscais/nfse", label: "NFS-e" },
          ],
        },
      ],
      [
        {
          id: "financial",
          label: "Financeiro",
          icon: Wallet,
          visible: canViewFinancial,
          children: [
            {
              path: "/financeiro",
              label: "Lançamentos",
              exclude: ["/financeiro/categorias", "/financeiro/tags", "/financeiro/relatorios"],
            },
            { path: "/financeiro/categorias", label: "Categorias" },
            { path: "/financeiro/tags", label: "Tags" },
            { path: "/financeiro/relatorios", label: "Relatórios" },
          ],
        },
      ],
    ],
    footer: {
      id: "settings",
      label: "Configurações",
      icon: Settings,
      children: [
        {
          path: "/configuracoes",
          label: "Gestão",
          visible: ownBusiness,
          exclude: ["/configuracoes/"],
        },
        { path: licensePath, label: "Licenças", visible: canManageLicenses },
        { path: "/configuracoes/certificado", label: "Certificado digital", visible: ownBusiness },
        { path: "/usuarios", label: "Usuários", visible: Boolean(canManageUsers && businessId) },
        {
          path: `/usuarios/${userId}`,
          label: "Usuário",
          visible: Boolean(!canManageUsers && businessId && userId),
        },
      ],
    },
  }
}

export function isVisible(node) {
  return node.visible === undefined || Boolean(node.visible)
}

export function isGroup(node) {
  return Array.isArray(node.children)
}

export function isLinkActive(link, pathname) {
  return (
    pathname.startsWith(link.path) &&
    !(link.exclude ?? []).some((prefix) => pathname.startsWith(prefix))
  )
}

export function isGroupActive(group, pathname) {
  return group.children.some((child) =>
    isGroup(child) ? isGroupActive(child, pathname) : pathname.startsWith(child.path),
  )
}

export function groupsOf(nav) {
  return [...nav.main.flat(), nav.footer].filter(isGroup)
}
