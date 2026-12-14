import { useParams, useNavigate } from "react-router-dom"
import FormField from "@/modules/core/components/FormField"
import BackLink from "@/modules/core/components/BackLink"
import PrimaryButton from "@/modules/core/components/PrimaryButton"
import RelatedDataCard from "@/modules/core/components/RelatedDataCard"
import { useStateEditForm } from "@/modules/location/state/hooks/useStateEditForm"
import { usePermissions } from "@/modules/auth/hooks/usePermissions"
import { useCityOptionsByState } from "@/modules/location/hooks/address-options"

import { MapPin, Globe, Edit2, Milestone } from "lucide-react"

export default function StateEdit() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading } = useStateEditForm()
  const { isSuperUser } = usePermissions()
  const {
    register,
    formState: { isSubmitting },
  } = form

  const { citiesByState, loading: loadingCities } = useCityOptionsByState(id)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <BackLink to="/estados" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight mb-2">
            {isSuperUser ? "Editar Estado" : "Estado"}
          </h1>
          <p className="text-slate-400 font-medium text-sm">Gestão de divisões territoriais</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Lado Esquerdo: Formulário */}
        <div className="lg:col-span-7">
          <div className="card-premium">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-50">
              <div className="w-10 h-10 bg-brand-subtle rounded-lg flex items-center justify-center text-brand border border-line">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-800 tracking-tight">Informações do Estado</h3>
            </div>

            <form className="space-y-6" onSubmit={onSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <FormField label="Nome do Estado" readOnly registration={register("name")} />
                </div>
                <FormField label="Sigla" readOnly registration={register("abbreviation")} />
              </div>

              <FormField
                label="Código IBGE"
                readOnly
                placeholder="Não cadastrado"
                registration={register("ibge_code")}
              />

              <p className="text-xs text-muted -mt-2">
                Nome, sigla e código IBGE são definidos pelo sistema e não podem ser editados.
              </p>

              <label className="flex items-center gap-3 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  disabled={!isSuperUser}
                  className="w-4 h-4 rounded border-line text-brand focus:ring-brand"
                  {...register("is_active")}
                />
                Estado ativo
              </label>

              {isSuperUser && (
                <div className="pt-4 flex justify-end">
                  <PrimaryButton
                    type="submit"
                    icon={Edit2}
                    fullWidth={false}
                    disabled={isSubmitting}
                  >
                    Salvar Alterações
                  </PrimaryButton>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Lado Direito: Cidades do Estado */}
        <div className="lg:col-span-5">
          <RelatedDataCard
            title="Cidades Vinculadas"
            icon={MapPin}
            items={citiesByState.map((city) => ({
              id: city.id,
              name: city.name,
              subtitle: "Município",
            }))}
            loading={loadingCities}
            emptyMessage="Este estado ainda não possui cidades cadastradas."
            onAddClick={() => navigate("/cidades/novo", { state: { stateId: id } })}
            renderItem={(item) => (
              <div
                onClick={() => navigate(`/cidades/${item.id}`)}
                className="p-4 bg-slate-50/50 rounded-xl border border-slate-100 flex items-center justify-between group cursor-pointer transition duration-300 hover:bg-white hover:border-line hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-400 group-hover:text-brand transition duration-300 shadow-sm border border-slate-100">
                    <Milestone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-700 text-sm group-hover:text-brand transition duration-300">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              </div>
            )}
          />
        </div>
      </div>
    </div>
  )
}
