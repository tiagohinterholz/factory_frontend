import { useEffect, useEffectEvent, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useResourceForm } from "@/modules/core/hooks/useResourceForm"
import { useToast } from "@/modules/core/feedback/toast-context"
import { parseApiError } from "@/api/parse-api-error"

function sameValues(current, baseline) {
  const keys = new Set([...Object.keys(current ?? {}), ...Object.keys(baseline ?? {})])
  return [...keys].every((key) => (current?.[key] ?? "") === (baseline?.[key] ?? ""))
}

export function useDetailForm({ queryKey, queryFn, toForm, mergeServerChanges, ...formOptions }) {
  const toast = useToast()
  const detail = useQuery({ queryKey, queryFn })
  const { form, onSubmit } = useResourceForm(formOptions)
  const data = detail.data
  const [synced, setSynced] = useState(false)

  const syncForm = useEffectEvent((record) => {
    const untouched = sameValues(form.getValues(), form.formState.defaultValues)
    if (!synced || untouched) form.reset(toForm(record))
    else mergeServerChanges?.(form, record)
    setSynced(true)
  })

  const reportLoadError = useEffectEvent((error) => {
    toast.error(parseApiError(error, "Não foi possível carregar o registro.").message)
  })

  useEffect(() => {
    if (data) syncForm(data)
  }, [data])

  const loadFailed = detail.isError && !data
  useEffect(() => {
    if (loadFailed) reportLoadError(detail.error)
  }, [loadFailed, detail.error])

  return {
    form,
    onSubmit,
    loading: detail.isPending || (Boolean(data) && !synced),
    data,
    refetch: detail.refetch,
  }
}
