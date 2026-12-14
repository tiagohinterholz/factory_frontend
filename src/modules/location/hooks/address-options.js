import { useQuery } from "@tanstack/react-query"
import { useWatch } from "react-hook-form"
import { fetchAllPages } from "@/api/fetch-all-pages"
import { StateService } from "../state/services/state"
import { stateKeys } from "../state/domain"
import { cityKeys } from "../city/domain"

const byName = (a, b) => (a.name || "").localeCompare(b.name || "")

export function useStateOptions() {
  const query = useQuery({
    queryKey: [...stateKeys.all, "options"],
    queryFn: () => fetchAllPages((params) => StateService.getStates(params)),
    staleTime: 5 * 60_000,
  })
  return { states: query.data ?? [], loading: query.isPending }
}

export function useCityOptionsByState(stateId) {
  const query = useQuery({
    queryKey: [...cityKeys.byState(stateId), "options"],
    queryFn: () => fetchAllPages((params) => StateService.getCitiesByState(stateId, params)),
    enabled: Boolean(stateId),
    staleTime: Infinity,
    gcTime: Infinity,
    select: (list) => [...list].sort(byName),
  })
  return { citiesByState: query.data ?? [], loading: Boolean(stateId) && query.isPending }
}

export function useAddressOptions(control) {
  const [stateId, cityId] = useWatch({ control, name: ["state_id", "city_id"] })
  const { states, loading: loadingStates } = useStateOptions()
  const { citiesByState, loading: loadingCities } = useCityOptionsByState(stateId)
  return {
    stateId,
    states,
    cities: citiesByState,
    loadingCities,
    ready: !loadingStates && !(cityId && loadingCities),
  }
}
