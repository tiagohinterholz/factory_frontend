import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { OrderService } from "@/modules/order/services/order"
import { orderKeys } from "@/modules/order/domain"
import { useToast } from "@/modules/core/feedback/toast-context"
import { parseApiError } from "@/api/parse-api-error"

const PENDING_STATES = ["pending", "processing"]

export const FISCAL_DOCUMENTS = {
  product: {
    label: "NF-e",
    queryKey: (orderId) => orderKeys.fiscalNote(orderId),
    get: (orderId) => OrderService.getFiscalNote(orderId),
    request: (orderId) => OrderService.requestFiscalNote(orderId),
  },
  service: {
    label: "NFS-e",
    queryKey: (orderId) => orderKeys.serviceFiscalNote(orderId),
    get: (orderId) => OrderService.getServiceFiscalNote(orderId),
    request: (orderId) => OrderService.requestServiceFiscalNote(orderId),
  },
}

export function useOrderFiscalDocument(orderId, kind, { enabled = true } = {}) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const document = FISCAL_DOCUMENTS[kind]
  const queryKey = document.queryKey(orderId)

  const query = useQuery({
    queryKey,
    enabled: enabled && Boolean(orderId),
    retry: false,
    queryFn: async () => {
      try {
        return await document.get(orderId)
      } catch (error) {
        if (error?.response?.status === 404) return null
        throw error
      }
    },
    refetchInterval: (currentQuery) =>
      PENDING_STATES.includes(currentQuery.state.data?.status) ? 3000 : false,
  })

  const emission = useMutation({
    mutationFn: () => document.request(orderId),
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
    onError: (error) =>
      toast.error(parseApiError(error, `Não foi possível solicitar a ${document.label}.`).message),
  })

  return {
    note: query.data ?? null,
    loading: query.isLoading,
    error: query.error ?? null,
    emit: emission.mutate,
    emitting: emission.isPending,
  }
}
