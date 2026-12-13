import { useParams, useNavigate } from "react-router-dom"
import { useClientEditForm } from "@/modules/client/hooks/useClientEditForm"
import { ClientService } from "@/modules/client/services/client"
import { clientKeys } from "@/modules/client/domain"
import { dashboardKeys } from "@/modules/dashboard/domain"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import BackLink from "@/modules/core/components/BackLink"
import { useClientVehicles } from "@/modules/client/hooks/useClientVehicles"
import { useClientRecords } from "@/modules/client/hooks/useClientRecords"
import { formatMoney } from "@/modules/core/utils/format"
import { useStateOptions } from "@/modules/core/hooks/options"
import { useCityOptionsByState } from "@/modules/core/hooks/options"
import { usePermissions } from "@/modules/auth/hooks/usePermissions"

import FormField from "@/modules/core/components/FormField"
import { ADDRESS_COMPLEMENT_OPTIONS } from "@/modules/core/constants/address"
import SelectField from "@/modules/core/components/SelectField"
import MaskedField from "@/modules/core/components/MaskedField"
import PrimaryButton from "@/modules/core/components/PrimaryButton"
import RelatedDataCard from "@/modules/core/components/RelatedDataCard"
import ClientTypeToggle from "@/modules/client/components/ClientTypeToggle"
import { CPF_MASK, CNPJ_MASK, PHONE_MASK } from "@/modules/core/schemas/br-fields"

import {
  User,
  Car,
  Edit2,
  Trash2,
  Milestone,
  ChevronRight,
  ShieldOff,
  ClipboardList,
  FileText,
} from "lucide-react"

function capitalize(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value
}

function LinkedItem({ icon: Icon, name, subtitle, onOpen }) {
  return (
    <div
      onClick={onOpen}
      className="p-4 bg-slate-50/50 rounded-xl border border-slate-100 flex items-center justify-between group cursor-pointer transition duration-300 hover:bg-white hover:border-line hover:shadow-md"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-400 group-hover:text-brand transition duration-300 shadow-sm border border-slate-100">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="font-bold text-slate-700 text-sm group-hover:text-brand transition duration-300">
            {name}
          </p>
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>
      <div className="text-slate-300 group-hover:text-brand transition duration-300 translate-x-0 group-hover:translate-x-1">
        <ChevronRight className="w-5 h-5" />
      </div>
    </div>
  )
}

export default function ClientDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading, handleDelete } = useClientEditForm()
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form

  const { canAnonymizeClient } = usePermissions()
  const stateId = watch("state_id")
  const cityId = watch("city_id")
  const clientType = watch("client_type")
  const isPJ = clientType === "PJ"

  const anonymize = useResourceAction({
    mutationFn: () => ClientService.anonymizeClient(id),
    confirm: {
      title: "Anonimizar cliente? (LGPD)",
      message:
        "Nome/Razão Social, CPF/CNPJ, telefone, e-mail e endereço serão apagados em " +
        "definitivo e o cliente ficará inativo. O histórico de veículos, orçamentos e " +
        "ordens é mantido. Esta ação NÃO pode ser desfeita.",
      confirmText: "Anonimizar",
      danger: true,
    },
    invalidate: [clientKeys.all, dashboardKeys.all],
    success: "Cliente anonimizado.",
    onSuccess: () => navigate("/clientes"),
    errorFallback: "Não foi possível anonimizar o cliente.",
  })

  const { states, loading: loadingStates } = useStateOptions()
  const { citiesByState, loading: loadingCities } = useCityOptionsByState(stateId)

  const { vehicles, loading: loadingVehicles } = useClientVehicles(id)
  const { orders, budgets } = useClientRecords(id)

  if (loading || loadingStates || (cityId && loadingCities)) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <BackLink to="/clientes" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight mb-2">
            Detalhes do Cliente
          </h1>
          <p className="text-slate-400 font-medium text-sm">
            Gestão completa e histórico do cliente
          </p>
        </div>
        <div className="flex gap-2">
          {canAnonymizeClient && (
            <button
              type="button"
              onClick={anonymize.run}
              className="flex items-center gap-2 px-4 py-2 text-muted hover:bg-ground hover:text-ink rounded-xl transition-colors font-bold text-sm border border-line"
            >
              <ShieldOff className="w-4 h-4" />
              Anonimizar (LGPD)
            </button>
          )}
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 text-danger hover:bg-danger-subtle rounded-xl transition duration-300 font-bold text-sm"
          >
            <Trash2 className="w-4 h-4" />
            Excluir Cliente
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Lado Esquerdo: Formulário de Edição */}
        <div className="lg:col-span-7 space-y-6">
          <div className="card-premium">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-50">
              <div className="w-10 h-10 bg-brand-subtle rounded-lg flex items-center justify-center text-brand border border-line">
                <User className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-800 tracking-tight">Informações Pessoais</h3>
            </div>

            <form className="space-y-6" onSubmit={onSubmit}>
              <ClientTypeToggle
                value={clientType}
                onChange={(nextType) => setValue("client_type", nextType)}
              />

              {isPJ ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      label="Razão Social *"
                      error={errors.corporate_name?.message}
                      registration={register("corporate_name")}
                    />
                    <FormField
                      label="Nome Fantasia"
                      error={errors.trade_name?.message}
                      registration={register("trade_name")}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <MaskedField
                      control={control}
                      name="cnpj"
                      label="CNPJ *"
                      mask={CNPJ_MASK}
                      error={errors.cnpj?.message}
                    />
                    <FormField
                      label="E-mail"
                      type="email"
                      error={errors.email?.message}
                      registration={register("email")}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      label="Nome *"
                      error={errors.first_name?.message}
                      registration={register("first_name", {
                        onChange: (event) => setValue("first_name", capitalize(event.target.value)),
                      })}
                    />
                    <FormField
                      label="Sobrenome *"
                      error={errors.last_name?.message}
                      registration={register("last_name", {
                        onChange: (event) => setValue("last_name", capitalize(event.target.value)),
                      })}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <MaskedField
                      control={control}
                      name="cpf"
                      label="CPF *"
                      mask={CPF_MASK}
                      error={errors.cpf?.message}
                    />
                    <FormField
                      label="E-mail"
                      type="email"
                      error={errors.email?.message}
                      registration={register("email")}
                    />
                  </div>
                </>
              )}

              <MaskedField
                control={control}
                name="phone"
                label="Telefone *"
                mask={PHONE_MASK}
                error={errors.phone?.message}
              />

              <div className="pt-6 pb-2">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 border border-slate-100 shadow-sm">
                    <Milestone className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-800 tracking-tight">
                    Endereço e Localização
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectField
                  label="Estado *"
                  options={states}
                  error={errors.state_id?.message}
                  registration={register("state_id", {
                    onChange: () => setValue("city_id", ""),
                  })}
                />
                <SelectField
                  label="Cidade *"
                  options={citiesByState}
                  disabled={!stateId || loadingCities}
                  disabledHint={stateId ? "Carregando cidades..." : "Selecione o estado primeiro"}
                  error={errors.city_id?.message}
                  registration={register("city_id")}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <FormField
                    label="Endereço"
                    error={errors.address?.message}
                    registration={register("address", {
                      onChange: (event) => setValue("address", capitalize(event.target.value)),
                    })}
                  />
                </div>
                <FormField
                  label="Número"
                  error={errors.number?.message}
                  registration={register("number")}
                />
              </div>

              <FormField
                label="Complemento"
                datalist={ADDRESS_COMPLEMENT_OPTIONS}
                error={errors.complement?.message}
                registration={register("complement")}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Bairro"
                  error={errors.neighborhood?.message}
                  registration={register("neighborhood", {
                    onChange: (event) => setValue("neighborhood", capitalize(event.target.value)),
                  })}
                />
                <FormField
                  label="CEP"
                  placeholder="00000-000"
                  error={errors.postal_code?.message}
                  registration={register("postal_code")}
                />
              </div>

              <div className="pt-4 flex justify-end">
                <PrimaryButton type="submit" icon={Edit2} fullWidth={false} disabled={isSubmitting}>
                  Salvar Alterações
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>

        {/* Lado Direito: Dados Relacionados (Veículos, etc) */}
        <div className="lg:col-span-5 space-y-8">
          <RelatedDataCard
            title="Veículos Vinculados"
            icon={Car}
            items={vehicles.map((v) => ({
              id: v.id,
              name: `${v.model?.name} ${v.year}`,
              subtitle: v.plate,
            }))}
            loading={loadingVehicles}
            hideEmptyState
            emptyMessage="Este cliente ainda não possui veículos cadastrados."
            onAddClick={() => navigate("/veiculos/novo", { state: { clientId: id } })}
            addLabel="Adicionar veículo"
            renderItem={(item) => (
              <LinkedItem
                icon={Car}
                name={item.name}
                subtitle={item.subtitle}
                onOpen={() => navigate(`/veiculos/${item.id}`)}
              />
            )}
          />
          {budgets.length > 0 && (
            <RelatedDataCard
              title="Orçamentos"
              icon={FileText}
              items={budgets.map((budget) => ({
                id: budget.id,
                name: `Orçamento #${budget.id}`,
                subtitle: `${budget.status} · ${formatMoney(budget.total)}`,
              }))}
              renderItem={(item) => (
                <LinkedItem
                  icon={FileText}
                  name={item.name}
                  subtitle={item.subtitle}
                  onOpen={() => navigate(`/orcamentos/${item.id}`)}
                />
              )}
            />
          )}
          {orders.length > 0 && (
            <RelatedDataCard
              title="Ordens de Serviço"
              icon={ClipboardList}
              items={orders.map((order) => ({
                id: order.id,
                name: `OS #${order.id}`,
                subtitle: `${order.status} · ${formatMoney(order.total)}`,
              }))}
              renderItem={(item) => (
                <LinkedItem
                  icon={ClipboardList}
                  name={item.name}
                  subtitle={item.subtitle}
                  onOpen={() => navigate(`/ordens/${item.id}`)}
                />
              )}
            />
          )}
        </div>
      </div>
    </div>
  )
}
