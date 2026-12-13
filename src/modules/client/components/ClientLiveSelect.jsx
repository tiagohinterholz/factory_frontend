import { useState } from "react"
import AsyncLiveSelect from "@/modules/core/components/AsyncLiveSelect"
import { ClientService } from "../services/client"
import { clientKeys } from "../domain"
import ClientQuickCreateModal from "./ClientQuickCreateModal"

const toClientOption = (client) => ({ id: client.id, name: client.display_name })

export default function ClientLiveSelect({
  label,
  value,
  onChange,
  error,
  disabled,
  extraOption,
  allowCreate = true,
}) {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <AsyncLiveSelect
        label={label}
        queryKey={clientKeys.all}
        fetchList={(params) => ClientService.getClient(params)}
        fetchOne={(id) => ClientService.getClientById(id)}
        toOption={toClientOption}
        value={value}
        onChange={(id) => onChange?.(id)}
        error={error}
        disabled={disabled}
        createLabel="Cadastrar novo cliente"
        onCreateNew={allowCreate ? () => setModalOpen(true) : undefined}
        extraOption={extraOption}
      />
      {allowCreate && (
        <ClientQuickCreateModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onCreated={(client) => onChange?.(String(client.id))}
        />
      )}
    </>
  )
}
