import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { usePurchaseOrderEditForm } from "../hooks/usePurchaseOrderEditForm"
import BackLink from "@/modules/core/components/BackLink"
import { idOf } from "@/api/dto"
import { SupplierLiveSelect, useSupplierRelations } from "@/modules/supplier"
import FormField from "@/modules/core/components/FormField"
import SelectField from "@/modules/core/components/SelectField"
import PrimaryButton from "@/modules/core/components/PrimaryButton"
import { Plus, Trash2, PackageCheck, XCircle, Eye } from "lucide-react"
import { formatDateTime, formatMoney } from "@/modules/core/utils/format"
import DocumentHeader, { HeaderAction } from "@/modules/core/components/DocumentHeader"
import { purchaseOrderStatusTone, purchaseOrderIsOpen, purchaseOrderStatusDate } from "../domain"
import { purchaseOrderItemDefaults } from "../domain/schema"

export default function PurchaseOrderEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    form,
    onSubmit,
    loading,
    purchaseOrder,
    addItem,
    savingItem,
    removeItem,
    handleReceive,
    receiving,
    handleCancel,
  } = usePurchaseOrderEditForm()
  const {
    register,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = form

  const [itemForm, setItemForm] = useState(purchaseOrderItemDefaults)

  const supplierId = watch("supplier_id")
  const { products: supplierProducts } = useSupplierRelations(supplierId)

  if (loading) return <div className="p-6 text-center">Carregando...</div>
  if (!purchaseOrder)
    return <div className="p-6 text-center">Não foi possível carregar o pedido de compra.</div>

  const open = purchaseOrderIsOpen(purchaseOrder.status)
  const statusDate = purchaseOrderStatusDate(purchaseOrder)
  const items = purchaseOrder.items ?? []

  const supplierLabel = (supplier) => supplier?.corporate_name || `Fornecedor #${idOf(supplier)}`
  const relatedSupplierOption = purchaseOrder.supplier && {
    id: idOf(purchaseOrder.supplier),
    name: supplierLabel(purchaseOrder.supplier),
  }

  const productOptions = supplierProducts.map((p) => ({
    id: p.id,
    name: `${p.name} (estoque: ${p.stock_quantity ?? 0})`,
  }))

  function handleProductChange(productId) {
    const product = supplierProducts.find((p) => String(p.id) === String(productId))
    setItemForm((current) => ({
      ...current,
      product_id: productId,
      unit_cost: product ? product.unit_price : "",
    }))
  }

  async function handleAddItem(event) {
    event.preventDefault()
    if (!itemForm.product_id || !itemForm.unit_cost || savingItem) return
    const added = await addItem({
      product_id: itemForm.product_id,
      quantity: itemForm.quantity,
      unit_cost: itemForm.unit_cost,
    })
    if (added) setItemForm(purchaseOrderItemDefaults)
  }

  return (
    <div className="p-6 space-y-8">
      <BackLink to="/compras" />
      <DocumentHeader
        title={`Pedido de Compra #${id}`}
        subtitle="Ajuste os detalhes e itens"
        status={purchaseOrder.status}
        statusTone={purchaseOrderStatusTone(purchaseOrder.status)}
        badges={[{ label: statusDate && formatDateTime(statusDate) }]}
      >
        {open && (
          <>
            <HeaderAction
              variant="success"
              icon={PackageCheck}
              onClick={handleReceive}
              disabled={receiving || items.length === 0}
              title={items.length === 0 ? "Adicione ao menos um item primeiro" : undefined}
            >
              Receber
            </HeaderAction>
            <HeaderAction icon={XCircle} onClick={handleCancel}>
              Cancelar
            </HeaderAction>
          </>
        )}
      </DocumentHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="card-premium">
            <h2 className="text-lg font-bold text-slate-800 mb-6">Informações Gerais</h2>
            {!open && (
              <p className="text-[13px] text-slate-500 -mt-4 mb-4">
                Pedido {purchaseOrder.status} — edição bloqueada, só exibindo os dados.
              </p>
            )}
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <SupplierLiveSelect
                    label="Fornecedor"
                    value={supplierId}
                    onChange={(value) => setValue("supplier_id", value)}
                    disabled={!open}
                    error={errors.supplier_id?.message}
                    extraOption={relatedSupplierOption}
                  />
                </div>
                <button
                  type="button"
                  title="Ver fornecedor vinculado"
                  disabled={!supplierId}
                  onClick={() => navigate(`/fornecedores/${supplierId}`)}
                  className="h-[46px] w-[46px] shrink-0 grid place-items-center rounded-xl border border-line text-muted hover:text-ink hover:bg-ground transition-colors disabled:opacity-40 disabled:pointer-events-none"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
              <FormField
                label="Observações"
                disabled={!open}
                error={errors.notes?.message}
                registration={register("notes")}
              />
              <PrimaryButton type="submit" disabled={isSubmitting || !open}>
                Salvar Alterações
              </PrimaryButton>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="card-premium">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Plus size={20} className="text-brand" /> Itens
            </h2>

            {open && (
              <form
                onSubmit={handleAddItem}
                className="flex flex-wrap gap-4 items-end mb-8 bg-slate-50 p-4 rounded-xl"
              >
                <div className="flex-1 min-w-[200px]">
                  <SelectField
                    label="Produto"
                    value={itemForm.product_id}
                    onChange={(event) => handleProductChange(event.target.value)}
                    options={productOptions}
                    disabled={!supplierId}
                    disabledHint="Selecione o fornecedor primeiro"
                  />
                </div>
                <div className="w-24">
                  <FormField
                    label="Qtd"
                    type="number"
                    value={itemForm.quantity}
                    onChange={(event) =>
                      setItemForm((current) => ({ ...current, quantity: event.target.value }))
                    }
                  />
                </div>
                <div className="w-32">
                  <FormField
                    label="Custo unit."
                    readOnly
                    disabled
                    type="number"
                    step="0.01"
                    value={itemForm.unit_cost}
                  />
                </div>
                <button
                  title="Adicionar item"
                  aria-label="Adicionar item"
                  type="submit"
                  disabled={savingItem}
                  className="p-3 bg-brand text-white rounded-xl hover:bg-brand-hover transition-colors disabled:opacity-50"
                >
                  <Plus size={24} />
                </button>
              </form>
            )}

            <div className="divide-y divide-slate-100">
              {items.map((item) => (
                <div key={item.id} className="py-3 flex justify-between items-center text-sm">
                  <span>
                    {item.product?.name} (x{item.quantity})
                  </span>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-slate-700">{formatMoney(item.total)}</span>
                    {open && (
                      <button
                        type="button"
                        title="Remover item"
                        aria-label="Remover item"
                        onClick={() => removeItem(item.id)}
                        className="text-rose-400 hover:text-danger"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <p className="text-slate-400 py-4 text-center">Nenhum item adicionado.</p>
              )}
            </div>
          </div>

          <div className="card-premium flex justify-between items-center">
            <span className="text-lg font-bold text-slate-800">Total geral</span>
            <span className="text-2xl font-extrabold text-brand">
              {formatMoney(purchaseOrder.total)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
