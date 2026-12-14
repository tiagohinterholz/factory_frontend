import { useSupplier } from "../hooks/useSupplier"
import ListHeader from "@/modules/core/components/ListHeader"
import ListTable from "@/modules/core/components/ListTable"
import ListFilters from "@/modules/core/components/ListFilters"

const FILTER_FIELDS = [
  { name: "corporate_name", label: "Razão social", type: "text" },
  { name: "cnpj", label: "CNPJ", type: "text" },
]

export default function SupplierList() {
  const list = useSupplier()
  const { supplier, filters, applyFilters, remove, setSearch } = list

  const columns = [
    { header: "Razão Social", sortKey: "corporate_name", accessor: (item) => item.corporate_name },
    { header: "CNPJ", sortKey: "cnpj", accessor: (item) => item.cnpj },
    { header: "Telefone", accessor: (item) => item.phone },
  ]

  return (
    <div className="p-6 space-y-4">
      <ListHeader
        onSearch={setSearch}
        searchPlaceholder="Buscar por nome, CNPJ ou telefone"
        title="Fornecedores"
        buttonText="Novo Fornecedor"
        buttonLink="/fornecedores/novo"
        actions={<ListFilters fields={FILTER_FIELDS} value={filters} onApply={applyFilters} />}
      />
      <ListTable
        columns={columns}
        data={supplier}
        list={list}
        rowActions={{ editLinkPrefix: "/fornecedores", onDelete: remove }}
      />
    </div>
  )
}
