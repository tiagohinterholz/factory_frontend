import { Plus } from "lucide-react"
import EditableItemLine from "@/modules/core/components/EditableItemLine"
import ProductItemForm from "@/modules/core/components/ProductItemForm"
import ServiceItemForm from "@/modules/core/components/ServiceItemForm"
import { formatMoney } from "@/modules/core/utils/format"

function LinesCard({ title, form, children, empty, subtotalLabel, subtotal }) {
  return (
    <div className="card-premium">
      <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
        <Plus size={20} className="text-brand" /> {title}
      </h2>

      {form}

      <div className="divide-y divide-slate-100">
        {children}
        {empty && <p className="text-slate-400 py-4 text-center">{empty}</p>}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center text-sm">
        <span className="font-semibold text-slate-500">{subtotalLabel}</span>
        <span className="font-bold text-slate-800">{formatMoney(subtotal)}</span>
      </div>
    </div>
  )
}

export function ProductLinesCard({
  title,
  lines,
  items,
  editable,
  subtotal,
  stockForLine,
  shortageNote,
  allowCreateProduct = false,
}) {
  return (
    <LinesCard
      title={title}
      subtotalLabel="Subtotal produtos"
      subtotal={subtotal}
      empty={lines.length === 0 && "Nenhum produto adicionado."}
      form={
        editable && (
          <ProductItemForm
            saving={items.saving}
            allowCreateProduct={allowCreateProduct}
            shortageNote={shortageNote}
            onAdd={items.add}
          />
        )
      }
    >
      {lines.map((item) => (
        <EditableItemLine
          key={item.id}
          itemName={item.product?.name ?? "Produto"}
          quantity={item.quantity}
          unitPrice={item.unit_price}
          total={item.total}
          editable={editable}
          availableStock={stockForLine(item)}
          shortageNote={shortageNote}
          onSave={(payload) => items.update(item.id, payload)}
          onDelete={() => items.remove(item.id)}
        />
      ))}
    </LinesCard>
  )
}

export function ServiceLinesCard({ lines, items, editable, subtotal, services }) {
  return (
    <LinesCard
      title="Mão de Obra e Serviços"
      subtotalLabel="Subtotal serviços"
      subtotal={subtotal}
      empty={lines.length === 0 && "Nenhum serviço adicionado."}
      form={
        editable && <ServiceItemForm services={services} saving={items.saving} onAdd={items.add} />
      }
    >
      {lines.map((item) => (
        <EditableItemLine
          key={item.id}
          itemName={item.name ?? item.service?.name ?? "Serviço"}
          badge={
            !item.service && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                Personalizado
              </span>
            )
          }
          unitPrice={item.unit_price}
          editable={editable}
          onSave={(payload) => items.update(item.id, payload)}
          onDelete={() => items.remove(item.id)}
        />
      ))}
    </LinesCard>
  )
}
