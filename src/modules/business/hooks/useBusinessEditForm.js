import { useState } from "react"
import { useDetailForm } from "@/modules/core/hooks/useDetailForm"
import { idOf } from "@/api/dto"
import { BusinessService } from "@/modules/business/services/business"
import { businessKeys } from "../domain"
import { businessSchema, businessDefaults, toBusinessPayload } from "../domain/schema"
import { usePermissions } from "@/modules/auth/hooks/usePermissions"
import { domainEvents } from "@/modules/core/domain-events"

function toBusinessForm(data) {
  return {
    corporate_name: data.corporate_name ?? "",
    trade_name: data.trade_name ?? "",
    cnpj: data.cnpj ?? "",
    state_registration: data.state_registration ?? "",
    municipal_registration: data.municipal_registration ?? "",
    tax_regime: data.tax_regime || "simples_nacional",
    state_id: idOf(data.state),
    city_id: idOf(data.city),
    address: data.address ?? "",
    number: data.number ?? "",
    complement: data.complement ?? "",
    neighborhood: data.neighborhood ?? "",
    postal_code: data.postal_code ?? "",
    phone: data.phone ?? "",
    email: data.email ?? "",
    logo: "",
  }
}

// Sem mais lista nem exclusão por aqui (excluir quebraria dados
// dependentes — só o superusuário mexe nisso, em outro lugar). Sem ID:
// /configuracoes/ é sempre "o meu negócio", resolvido pelo token. A tela
// abre em modo visualização; "Editar Empreendimento" libera o form inteiro
// (edição em bloco, não campo a campo) e "Salvar" grava tudo de uma vez e
// volta pro modo visualização, sem navegar pra outra página.
export function useBusinessEditForm() {
  const [editing, setEditing] = useState(false)
  const { canEditBusinessIdentity } = usePermissions()

  const { form, onSubmit, loading } = useDetailForm({
    queryKey: businessKeys.self,
    queryFn: () => BusinessService.getSelf(),
    toForm: toBusinessForm,
    schema: businessSchema,
    defaultValues: businessDefaults,
    submit: (values) =>
      BusinessService.updateSelf(
        toBusinessPayload(values, { canEditIdentity: canEditBusinessIdentity }),
      ),
    invalidate: domainEvents.businessChanged(),
    onSuccess: () => setEditing(false),
    errorFallback: "Erro ao atualizar empreendimento",
  })

  function cancelEdit() {
    form.reset()
    setEditing(false)
  }

  return {
    form,
    onSubmit,
    loading,
    editing,
    startEdit: () => setEditing(true),
    cancelEdit,
  }
}
