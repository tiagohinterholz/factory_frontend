import { useEffect } from "react"
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query"
import { AppointmentService } from "@/modules/appointment/services/appointment"
import { addDays, appointmentKeys, toIsoDate, weekRange } from "@/modules/appointment/domain"
import { fetchAllPages } from "@/api/fetch-all-pages"

function weekQuery(weekStart) {
  const range = weekRange(weekStart)
  return {
    queryKey: appointmentKeys.list(range),
    queryFn: () =>
      fetchAllPages((params) => AppointmentService.getAppointment({ ...params, ...range })),
  }
}

export function useAppointment(weekStart) {
  const queryClient = useQueryClient()
  const query = useQuery({ ...weekQuery(weekStart), placeholderData: keepPreviousData })
  const weekKey = toIsoDate(weekStart)
  const loaded = query.isSuccess

  useEffect(() => {
    if (!loaded) return
    const start = new Date(`${weekKey}T00:00:00`)
    queryClient.prefetchQuery(weekQuery(addDays(start, -7)))
    queryClient.prefetchQuery(weekQuery(addDays(start, 7)))
  }, [queryClient, weekKey, loaded])

  return {
    appointments: query.data ?? [],
    loading: query.isPending,
    updating: query.isPlaceholderData,
    error: query.error ?? null,
    refetch: query.refetch,
  }
}
