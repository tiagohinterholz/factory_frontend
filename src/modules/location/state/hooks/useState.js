import { StateService } from "@/modules/location/state/services/state"
import { stateKeys } from "@/modules/location/state/domain"
import { useResourceList } from "@/modules/core/hooks/useResourceList"

export function useStates() {
  const { items, ...list } = useResourceList({
    keyFactory: stateKeys,
    fetchPage: (params) => StateService.getStates(params),
  })
  return { ...list, states: items }
}
