import { idOf } from "@/api/dto"

export function clientLabel(client) {
  return client?.display_name || `Cliente #${idOf(client)}`
}

export function relatedClientOption(client) {
  return client ? { id: idOf(client), name: clientLabel(client) } : null
}
