import { useClientForm } from "@/modules/client/hooks/useClientForm"
import BackLink from "@/modules/core/components/BackLink"
import { useStateOptions } from "@/modules/core/hooks/options"
import { useCityOptionsByState } from "@/modules/core/hooks/options"
import FormField from "@/modules/core/components/FormField"
import { ADDRESS_COMPLEMENT_OPTIONS } from "@/modules/core/constants/address"
import SelectField from "@/modules/core/components/SelectField"
import MaskedField from "@/modules/core/components/MaskedField"
import PrimaryButton from "@/modules/core/components/PrimaryButton"
import ClientTypeToggle from "@/modules/client/components/ClientTypeToggle"
import { CPF_MASK, CNPJ_MASK, PHONE_MASK } from "@/modules/core/schemas/br-fields"

import { User, Save, Milestone } from "lucide-react"

function capitalize(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value
}

export default function ClientCreate() {
  const { form, onSubmit } = useClientForm({ redirectTo: (result) => `/clientes/${result.id}` })
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form

  const stateId = watch("state_id")
  const cityId = watch("city_id")
  const clientType = watch("client_type")
  const isPJ = clientType === "PJ"

  const { states, loading: loadingStates } = useStateOptions()
  const { citiesByState, loading: loadingCities } = useCityOptionsByState(stateId)

  if (loadingStates || (cityId && loadingCities)) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="max-w-2xl mx-auto">
        <BackLink to="/clientes" />
        <h1 className="text-xl font-semibold text-ink tracking-tight mb-2">Novo Cliente</h1>
        <p className="text-slate-400 font-medium text-sm mb-8">Gestão de clientes e parcerias</p>

        <div className="card-premium">
          <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-brand-subtle rounded-lg flex items-center justify-center text-brand border border-line">
              <User className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 tracking-tight">Dados Pessoais</h3>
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
                    placeholder="Ex: Frota Veloz Transportes Ltda"
                    error={errors.corporate_name?.message}
                    registration={register("corporate_name")}
                  />
                  <FormField
                    label="Nome Fantasia"
                    placeholder="Ex: Frota Veloz"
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
                    placeholder="00.000.000/0000-00"
                    error={errors.cnpj?.message}
                  />
                  <FormField
                    label="E-mail"
                    type="email"
                    placeholder="contato@empresa.com"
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
                    placeholder="Ex: João"
                    error={errors.first_name?.message}
                    registration={register("first_name", {
                      onChange: (event) => setValue("first_name", capitalize(event.target.value)),
                    })}
                  />
                  <FormField
                    label="Sobrenome *"
                    placeholder="Ex: Silva"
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
                    placeholder="000.000.000-00"
                    error={errors.cpf?.message}
                  />
                  <FormField
                    label="E-mail"
                    type="email"
                    placeholder="joao@email.com"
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
              placeholder="(00) 00000-0000"
              error={errors.phone?.message}
            />

            <div className="pt-6 pb-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 border border-slate-100 shadow-sm">
                  <Milestone className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-800 tracking-tight">Endereço e Localização</h3>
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
                  placeholder="Rua, Avenida, etc."
                  error={errors.address?.message}
                  registration={register("address", {
                    onChange: (event) => setValue("address", capitalize(event.target.value)),
                  })}
                />
              </div>
              <FormField
                label="Número"
                placeholder="123"
                error={errors.number?.message}
                registration={register("number")}
              />
            </div>

            <FormField
              label="Complemento"
              datalist={ADDRESS_COMPLEMENT_OPTIONS}
              placeholder="Apto, Casa, etc."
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
              <PrimaryButton type="submit" icon={Save} fullWidth={false} disabled={isSubmitting}>
                Salvar Cliente
              </PrimaryButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
