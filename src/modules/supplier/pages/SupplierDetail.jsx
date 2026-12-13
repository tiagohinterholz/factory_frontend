import { useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useSupplierEditForm } from "@/modules/supplier/hooks/useSupplierEditForm"
import BackLink from "@/modules/core/components/BackLink"
import { useSupplierRelations } from "@/modules/supplier/hooks/useSupplierRelations"
import { useStateOptions } from "@/modules/core/hooks/options"
import { useCityOptionsByState } from "@/modules/core/hooks/options"

import FormField from "@/modules/core/components/FormField"
import { ADDRESS_COMPLEMENT_OPTIONS } from "@/modules/core/constants/address"
import SelectField from "@/modules/core/components/SelectField"
import MaskedField from "@/modules/core/components/MaskedField"
import PrimaryButton from "@/modules/core/components/PrimaryButton"
import RecordPdfButton from "@/modules/core/components/RecordPdfButton"
import RelatedDataCard from "@/modules/core/components/RelatedDataCard"
import WhatsAppButton from "@/modules/core/components/WhatsAppButton"
import { SupplierService } from "@/modules/supplier/services/supplier"
import { CNPJ_MASK, PHONE_MASK } from "@/modules/core/schemas/br-fields"
import { formatMoney } from "@/modules/core/utils/format"

import { Factory, Package, Hammer, Edit2, Trash2, Milestone } from "lucide-react"

export default function SupplierDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { form, onSubmit, loading, handleDelete } = useSupplierEditForm()
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form

  const stateId = watch("state_id")
  const cityId = watch("city_id")
  const phone = watch("phone")

  const { states, loading: loadingStates } = useStateOptions()
  const { citiesByState, loading: loadingCities } = useCityOptionsByState(stateId)

  const [activeTab, setActiveTab] = useState("products")
  const { products, services, loading: loadingRelated } = useSupplierRelations(id)

  if (loading || loadingStates || (cityId && loadingCities)) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <BackLink to="/fornecedores" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight mb-2">
            Detalhes do Fornecedor
          </h1>
          <p className="text-slate-400 font-medium text-sm">Gestão de parcerias e catálogos</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RecordPdfButton
            request={() => SupplierService.getSupplierProductsPdf(id)}
            label="Gerar relatório de produtos"
          />
          <RecordPdfButton
            request={() => SupplierService.getSupplierServicesPdf(id)}
            label="Gerar relatório de serviços"
          />
          <WhatsAppButton phone={phone} label="WhatsApp" />
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 text-danger hover:bg-danger-subtle rounded-xl transition duration-300 font-bold text-sm"
          >
            <Trash2 className="w-4 h-4" />
            Excluir Fornecedor
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Lado Esquerdo: Formulário */}
        <div className="lg:col-span-7 space-y-6">
          <div className="card-premium">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-50">
              <div className="w-10 h-10 bg-brand-subtle rounded-lg flex items-center justify-center text-brand border border-line">
                <Factory className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-800 tracking-tight">Dados Cadastrais</h3>
            </div>

            <form className="space-y-6" onSubmit={onSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  label="Razão Social *"
                  placeholder="Ex: Fornecedora de Insumos LTDA"
                  error={errors.corporate_name?.message}
                  registration={register("corporate_name")}
                />
                <FormField
                  label="Nome Fantasia"
                  placeholder="Ex: Insumos Brasil"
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
                  label="E-mail *"
                  type="email"
                  placeholder="contato@fornecedor.com"
                  error={errors.email?.message}
                  registration={register("email")}
                />
              </div>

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
                  registration={register("state_id", { onChange: () => setValue("city_id", "") })}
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
                    label="Endereço *"
                    placeholder="Rua, Avenida, etc."
                    error={errors.address?.message}
                    registration={register("address")}
                  />
                </div>
                <FormField
                  label="Número *"
                  placeholder="123"
                  error={errors.number?.message}
                  registration={register("number")}
                />
              </div>

              <FormField
                label="Complemento"
                datalist={ADDRESS_COMPLEMENT_OPTIONS}
                placeholder="Sala, Bloco, etc."
                error={errors.complement?.message}
                registration={register("complement")}
              />

              <div className="pt-4 flex justify-end">
                <PrimaryButton type="submit" icon={Edit2} fullWidth={false} disabled={isSubmitting}>
                  Salvar Alterações
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>

        {/* Lado Direito: Produtos e Serviços com Abas */}
        <div className="lg:col-span-5 h-full">
          <div className="card-premium h-full flex flex-col p-4">
            <div className="flex p-1 bg-slate-50/80 rounded-2xl border border-slate-100 mb-6 shadow-inner">
              <button
                type="button"
                onClick={() => setActiveTab("products")}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${
                  activeTab === "products"
                    ? "bg-white text-brand shadow-sm border border-line"
                    : "text-slate-400 hover:text-slate-500"
                }`}
              >
                <Package className="w-4 h-4" />
                Produtos
                {products.length > 0 && (
                  <span
                    className={`ml-1.5 text-[10px] px-2 py-0.5 rounded-full ${
                      activeTab === "products"
                        ? "bg-brand-subtle text-brand"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {products.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("services")}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${
                  activeTab === "services"
                    ? "bg-white text-brand shadow-sm border border-line"
                    : "text-slate-400 hover:text-slate-500"
                }`}
              >
                <Hammer className="w-4 h-4" />
                Serviços
                {services.length > 0 && (
                  <span
                    className={`ml-1.5 text-[10px] px-2 py-0.5 rounded-full ${
                      activeTab === "services"
                        ? "bg-brand-subtle text-brand"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {services.length}
                  </span>
                )}
              </button>
            </div>

            <div className="flex-1 min-h-[400px]">
              {activeTab === "products" ? (
                <RelatedDataCard
                  title="Produtos Fornecidos"
                  icon={Package}
                  items={products.map((p) => ({
                    id: p.id,
                    name: p.name,
                    subtitle: formatMoney(p.unit_price),
                    stockQuantity: p.stock_quantity,
                  }))}
                  loading={loadingRelated}
                  emptyMessage="Nenhum produto cadastrado para este fornecedor."
                  onAddClick={() => navigate("/produtos/novo", { state: { supplierId: id } })}
                  addLabel="Adicionar produto"
                  renderItem={(item) => (
                    <div
                      onClick={() => navigate(`/produtos/${item.id}`)}
                      className="p-3 bg-ground rounded-lg border border-line flex items-center justify-between group cursor-pointer transition-colors hover:bg-surface hover:border-brand/30"
                    >
                      <p className="font-medium text-ink text-sm">{item.name}</p>
                      <div className="text-right">
                        <p className="text-[12px] text-muted">{item.subtitle}</p>
                        <p className="text-[11px] text-muted/80">
                          Estoque: {item.stockQuantity ?? 0}
                        </p>
                      </div>
                    </div>
                  )}
                />
              ) : (
                <RelatedDataCard
                  title="Serviços Oferecidos"
                  icon={Hammer}
                  items={services.map((s) => ({
                    id: s.id,
                    name: s.name,
                    subtitle: formatMoney(s.unit_price),
                  }))}
                  loading={loadingRelated}
                  emptyMessage="Nenhum serviço cadastrado para este fornecedor."
                  onAddClick={() => navigate("/servicos/novo", { state: { supplierId: id } })}
                  addLabel="Adicionar serviço"
                  renderItem={(item) => (
                    <div
                      onClick={() => navigate(`/servicos/${item.id}`)}
                      className="p-3 bg-ground rounded-lg border border-line flex items-center justify-between group cursor-pointer transition-colors hover:bg-surface hover:border-brand/30"
                    >
                      <p className="font-medium text-ink text-sm">{item.name}</p>
                      <p className="text-[12px] text-muted">{item.subtitle}</p>
                    </div>
                  )}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
