import { useNavigate, useParams } from "react-router-dom"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { supplierKeys } from "@/modules/supplier/domain/query-keys"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { idOf } from "@/api/dto"
import { SupplierService } from "@/modules/supplier/services/supplier"
import { supplierSchema, supplierDefaults } from "../domain/schema"
import { domainEvents } from "@/modules/core/domain-events"

// dto da API -> shape do form (ids como string)
function toSupplierForm(data) {
  return {
    business_id: idOf(data.business),
    corporate_name: data.corporate_name ?? "",
    trade_name: data.trade_name ?? "",
    cnpj: data.cnpj ?? "",
    state_id: idOf(data.state),
    city_id: idOf(data.city),
    address: data.address ?? "",
    number: data.number ?? "",
    complement: data.complement ?? "",
    phone: data.phone ?? "",
    email: data.email ?? "",
  }
}

export function useSupplierEditForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useDetailForm({
    schema: supplierSchema,
    defaultValues: supplierDefaults,
    queryKey: supplierKeys.detail(id),
    queryFn: () => SupplierService.getSupplierById(id),
    toForm: toSupplierForm,
    submit: (values) => SupplierService.updateSupplier(id, values),
    redirectTo: "/fornecedores",
    invalidate: domainEvents.supplierChanged(),
    errorFallback: "Erro ao atualizar fornecedor",
  })

  const remove = useResourceAction({
    mutationFn: () => SupplierService.deleteSupplier(id),
    confirm: {
      title: "Excluir fornecedor?",
      message: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      danger: true,
    },
    invalidate: domainEvents.supplierRemoved(),
    onSuccess: () => navigate("/fornecedores"),
    errorFallback: "Erro ao excluir fornecedor",
  })

  return { form, onSubmit, loading, handleDelete: remove.run }
}
