import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useOrderEditForm } from "../hooks/useOrderEditForm"
import { useOrderLines } from "../hooks/useOrderLines"
import { OrderService } from "../services/order"
import BackLink from "@/modules/core/components/BackLink"
import RecordPdfButton from "@/modules/core/components/RecordPdfButton"
import WhatsAppButton from "@/modules/core/components/WhatsAppButton"
import FiscalDocumentPanel from "@/modules/order/components/FiscalDocumentPanel"
import InvoiceOrderDialog from "@/modules/order/components/InvoiceOrderDialog"
import { useWorkServiceOptions } from "@/modules/core/hooks/options"
import { idOf } from "@/api/dto"
import { formatMoney, formatDate } from "@/modules/core/utils/format"
import FormField from "@/modules/core/components/FormField"
import { ClientLiveSelect } from "@/modules/client"
import { relatedClientOption } from "@/modules/client/domain"
import { useProductsStock } from "@/modules/product"
import { VehicleLiveSelect } from "@/modules/vehicle"
import { relatedVehicleOption } from "@/modules/vehicle/domain"
import PrimaryButton from "@/modules/core/components/PrimaryButton"
import { ProductLinesCard, ServiceLinesCard } from "@/modules/core/components/LineItemCards"
import { usePermissions } from "@/modules/auth/hooks/usePermissions"
import {
  paymentLabel,
  orderStatusTone,
  orderCanEditItems,
  orderCanFinish,
  orderCanInvoice,
  orderIsBilled,
} from "@/modules/order/domain"
import { CheckCircle2, Wallet } from "lucide-react"

export default function OrderEdit() {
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
    billingDate,
    payment,
    budgetId,
    relatedClient,
    relatedVehicle,
    financialEntryId,
    handleDelete,
    handleFinish,
  } = useOrderEditForm()
  const { productItems, serviceItems } = useOrderLines(id, products)

  const canEditItems = orderCanEditItems(status)
  // OS faturada: back já barra a edição, aqui só reflete isso na tela —
  // campos gerais e submit ficam travados, só exibindo o valor.
  const locked = orderIsBilled(status)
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
  const [invoiceOpen, setInvoiceOpen] = useState(false)

  function stockForLine(item) {
    const stock = stockByProduct.get(idOf(item.product))
    if (stock === undefined) return undefined
    return stock + Number(item.quantity)
  }

  if (loading) return <div className="p-6 text-center">Carregando...</div>

  const extraClientOption = relatedClientOption(relatedClient)
  const extraVehicleOption = relatedVehicleOption(relatedVehicle)

  return (
    <div className="p-6 space-y-8">
      <BackLink to="/ordens" />
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4">
        <div>
          <h1 className="text-xl font-semibold text-ink tracking-tight">Editar Ordem de Serviço</h1>
          <div className="flex items-center gap-3 mt-1 text-sm uppercase font-bold tracking-wider">
            <p className="text-slate-400">Gestão técnica e faturamento</p>
            <span className={`px-2 py-0.5 rounded-md ${orderStatusTone(status)}`}>{status}</span>
            {billingDate && (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 font-medium normal-case tracking-normal">
                Faturado em {formatDate(billingDate)}
              </span>
            )}
            {payment && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-medium normal-case tracking-normal">
                Pago: {paymentLabel(payment)}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <RecordPdfButton
            request={() => OrderService.getOrderPdf(id)}
            label="Gerar ordem de serviço"
          />
          <WhatsAppButton phone={relatedClient?.phone} label="WhatsApp" />
          {orderCanFinish(status) && (
            <button
              type="button"
              onClick={handleFinish}
              className="flex items-center gap-2 px-4 py-2 bg-brand text-brand-fg rounded-xl hover:bg-brand-hover font-bold text-sm shadow-sm transition-all"
            >
              <CheckCircle2 size={18} /> Finalizar serviço
            </button>
          )}
          {orderCanInvoice(status) && (
            <button
              type="button"
              onClick={() => setInvoiceOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-bold text-sm shadow-sm transition-all"
            >
              Faturar OS
            </button>
          )}
          <button
            type="button"
            onClick={handleDelete}
            className="p-3 bg-danger-subtle text-danger rounded-xl hover:bg-rose-100 font-bold text-sm"
          >
            Deletar OS
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="card-premium">
            <h2 className="text-lg font-bold text-slate-800 mb-6">Informações Gerais</h2>
            {locked && (
              <p className="text-[13px] text-slate-500 -mt-4 mb-4">
                OS faturada — edição bloqueada, só exibindo os dados.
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
              {budgetId && (
                <div className="flex flex-col">
                  <span className="label-premium">Orçamento de origem</span>
                  <p className="input-premium bg-ground text-muted cursor-not-allowed">
                    Orçamento #{budgetId}
                  </p>
                </div>
              )}
              <FormField
                label="Data e hora do serviço"
                type="datetime-local"
                disabled={locked}
                error={errors.service_date?.message}
                registration={register("service_date")}
              />
              <FormField
                label="Observações"
                multiline
                disabled={locked}
                error={errors.notes?.message}
                registration={register("notes")}
              />
              <PrimaryButton type="submit" disabled={isSubmitting || locked || !isDirty}>
                Salvar OS
              </PrimaryButton>
            </form>
          </div>

          {/* cada cartão só aparece se a OS faturada tiver pelo menos um item
          ativo do tipo correspondente — produto e serviço são rastreados
          (e emitidos) independentemente um do outro */}
          {orderIsBilled(status) && products.length > 0 && (
            <FiscalDocumentPanel orderId={id} kind="product" />
          )}
          {orderIsBilled(status) && services.length > 0 && (
            <FiscalDocumentPanel orderId={id} kind="service" />
          )}

          {financialEntryId && (
            <Link
              to={`/financeiro/${financialEntryId}`}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 text-brand rounded-xl hover:bg-brand-subtle font-bold text-sm shadow-sm transition-all"
            >
              <Wallet size={18} /> Ver lançamento financeiro
            </Link>
          )}
        </div>

        <div className="lg:col-span-2 space-y-8">
          {!canEditItems && (
            <p className="text-[13px] text-slate-500 -mb-4">
              Itens travados — a OS não está mais em andamento.
            </p>
          )}
          <ProductLinesCard
            title="Peças e Produtos"
            lines={products}
            items={productItems}
            editable={canEditItems}
            subtotal={productsTotal}
            stockForLine={stockForLine}
            allowCreateProduct={canCreateProduct}
          />

          <ServiceLinesCard
            lines={services}
            items={serviceItems}
            editable={canEditItems}
            subtotal={servicesTotal}
            services={allServices}
          />

          <div className="card-premium flex justify-between items-center">
            <span className="text-lg font-bold text-slate-800">Total geral</span>
            <span className="text-2xl font-extrabold text-brand">{formatMoney(total)}</span>
          </div>
        </div>
      </div>
      <InvoiceOrderDialog
        order={invoiceOpen ? { id, total } : null}
        onClose={() => setInvoiceOpen(false)}
      />
    </div>
  )
}
