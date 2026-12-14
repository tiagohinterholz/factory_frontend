import { useState } from "react"
import { useParams } from "react-router-dom"
import { useBudgetEditForm } from "../hooks/useBudgetEditForm"
import { useBudgetLines } from "../hooks/useBudgetLines"
import { BudgetService } from "../services/budgets"
import BackLink from "@/modules/core/components/BackLink"
import RecordPdfButton from "@/modules/core/components/RecordPdfButton"
import WhatsAppButton from "@/modules/core/components/WhatsAppButton"
import ApproveBudgetModal from "../components/ApproveBudgetModal"
import { useWorkServiceOptions } from "@/modules/core/hooks/options"
import { idOf } from "@/api/dto"
import FormField from "@/modules/core/components/FormField"
import { ClientLiveSelect } from "@/modules/client"
import { relatedClientOption } from "@/modules/client/domain"
import { useProductsStock } from "@/modules/product"
import { VehicleLiveSelect } from "@/modules/vehicle"
import { relatedVehicleOption } from "@/modules/vehicle/domain"
import PrimaryButton from "@/modules/core/components/PrimaryButton"
import { ProductLinesCard, ServiceLinesCard } from "@/modules/core/components/LineItemCards"
import { usePermissions } from "@/modules/auth/hooks/usePermissions"
import { CheckCircle, XCircle, Copy } from "lucide-react"
import { formatDateTime, formatMoney } from "@/modules/core/utils/format"
import { budgetStatusTone, budgetIsPending, budgetCanDuplicate, budgetStatusDate } from "../domain"

export default function BudgetEdit() {
  const { id } = useParams()
  const {
    form,
    onSubmit,
    loading,
    products,
    services,
    status,
    total,
    productsTotal,
    servicesTotal,
    approvedAt,
    cancelledAt,
    validUntil,
    relatedClient,
    relatedVehicle,
    handleDelete,
    handleApprove,
    approving,
    handleCancel,
    handleDuplicate,
  } = useBudgetEditForm()
  const { productItems, serviceItems } = useBudgetLines(id)
  const {
    register,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = form

  const clientId = watch("client_id")
  const vehicleId = watch("vehicle_id")

  const stockByProduct = useProductsStock(products.map((item) => idOf(item.product)))
  const { canCreateProduct } = usePermissions()
  const { workservice: allServices } = useWorkServiceOptions()
  const [approveOpen, setApproveOpen] = useState(false)

  function stockForLine(item) {
    return stockByProduct.get(idOf(item.product))
  }

  // handleApprove faz o toast/erro; retorno truthy = ok -> fecha o modal,
  // falsy -> mantém aberto pro usuário tentar de novo.
  async function onApproveConfirm(serviceDate) {
    if (await handleApprove(serviceDate)) setApproveOpen(false)
  }

  if (loading) return <div className="p-6 text-center">Carregando...</div>

  const extraClientOption = relatedClientOption(relatedClient)
  const extraVehicleOption = relatedVehicleOption(relatedVehicle)

  const isPending = budgetIsPending(status)
  const canDuplicate = budgetCanDuplicate(status)
  // aprovado/cancelado/expirado: back já barra a edição, aqui só reflete isso
  // na tela — campos gerais e submit ficam travados, só exibindo o valor.
  const locked = !isPending
  // data da situação: aprovado -> approved_at, cancelado -> cancelled_at,
  // expirado -> valid_until (quando expirou). Pendente não tem data.
  const actionDateLabel = formatDateTime(
    budgetStatusDate(status, { approvedAt, cancelledAt, validUntil }),
  )

  return (
    <div className="p-6 space-y-8">
      <BackLink to="/orcamentos" />
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight">Editar Orçamento</h1>
          <div className="flex items-center gap-3 mt-1 text-sm uppercase font-bold tracking-wider">
            <p className="text-slate-400">Ajuste os detalhes e itens</p>
            <span className={`px-2 py-0.5 rounded-md ${budgetStatusTone(status)}`}>{status}</span>
            {actionDateLabel && (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 font-medium normal-case tracking-normal">
                {actionDateLabel}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <WhatsAppButton
            phone={relatedClient?.phone}
            label="Informar cliente"
            message={`Olá${relatedClient?.first_name ? `, ${relatedClient.first_name}` : ""}! Seu orçamento #${id} está ${status} no valor de ${formatMoney(total)}.`}
          />
          <RecordPdfButton request={() => BudgetService.getBudgetPdf(id)} label="Gerar orçamento" />
          {canDuplicate && (
            <button
              type="button"
              onClick={handleDuplicate}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-brand rounded-xl hover:bg-brand-subtle font-bold text-sm shadow-sm transition-all"
            >
              <Copy size={18} /> Duplicar
            </button>
          )}
          {isPending && (
            <>
              <button
                type="button"
                onClick={() => setApproveOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-bold text-sm shadow-sm transition-all"
              >
                <CheckCircle size={18} /> Aprovar
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold text-sm shadow-sm transition-all"
              >
                <XCircle size={18} /> Cancelar
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleDelete}
            className="p-3 bg-danger-subtle text-danger rounded-xl hover:bg-rose-100 font-bold text-sm"
          >
            Deletar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="card-premium">
            <h2 className="text-lg font-bold text-slate-800 mb-6">Informações Gerais</h2>
            {locked && (
              <p className="text-[13px] text-slate-500 -mt-4 mb-4">
                Orçamento {status} — edição bloqueada, só exibindo os dados.
              </p>
            )}
            <form onSubmit={onSubmit} className="space-y-4">
              <ClientLiveSelect
                label="Cliente"
                value={clientId}
                onChange={(value) => {
                  if (value === clientId) return
                  setValue("client_id", value, { shouldDirty: true })
                  setValue("vehicle_id", "", { shouldDirty: true })
                }}
                disabled={locked}
                error={errors.client_id?.message}
                extraOption={extraClientOption}
              />
              <VehicleLiveSelect
                label="Veículo"
                value={vehicleId}
                onChange={(value) => setValue("vehicle_id", value, { shouldDirty: true })}
                clientId={clientId}
                disabled={locked}
                disabledHint="Selecione o cliente primeiro"
                error={errors.vehicle_id?.message}
                extraOption={extraVehicleOption}
              />
              <FormField
                label="Validade"
                type="datetime-local"
                disabled={locked}
                error={errors.valid_until?.message}
                registration={register("valid_until")}
              />
              <PrimaryButton type="submit" disabled={isSubmitting || locked || !isDirty}>
                Salvar orçamento
              </PrimaryButton>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <ProductLinesCard
            title="Produtos e Peças"
            lines={products}
            items={productItems}
            editable={isPending}
            subtotal={productsTotal}
            stockForLine={stockForLine}
            shortageNote="O orçamento não reserva estoque; a falta é anotada na OS quando ele for aprovado."
            allowCreateProduct={canCreateProduct}
          />

          <ServiceLinesCard
            lines={services}
            items={serviceItems}
            editable={isPending}
            subtotal={servicesTotal}
            services={allServices}
          />

          <div className="card-premium flex justify-between items-center">
            <span className="text-lg font-bold text-slate-800">Total geral</span>
            <span className="text-2xl font-extrabold text-brand">{formatMoney(total)}</span>
          </div>
        </div>
      </div>

      <ApproveBudgetModal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        budgetId={id}
        onConfirm={onApproveConfirm}
        submitting={approving}
      />
    </div>
  )
}
