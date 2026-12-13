import { useState } from "react"
import { useQuery, keepPreviousData } from "@tanstack/react-query"
import LiveSelect from "@/modules/core/components/LiveSelect"
import { useDebouncedValue } from "@/modules/core/hooks/useDebouncedValue"
import { normalizeList } from "@/api/normalize-list"

export const LIVE_SEARCH_PAGE_SIZE = 20

export default function AsyncLiveSelect({
  queryKey,
  fetchList,
  fetchOne,
  toOption,
  params,
  value,
  onChange,
  extraOption,
  disabled = false,
  ...props
}) {
  const [term, setTerm] = useState("")
  const search = useDebouncedValue(term.trim(), 300)
  const selectedId = String(value ?? "")

  const list = useQuery({
    queryKey: [...queryKey, "live-search", params ?? {}, search],
    queryFn: () =>
      fetchList({ ...params, search: search || undefined, page_size: LIVE_SEARCH_PAGE_SIZE }),
    select: (data) => normalizeList(data).results,
    placeholderData: keepPreviousData,
    enabled: !disabled,
  })
  const records = list.data ?? []
  const inResults = records.some((record) => String(record.id) === selectedId)
  const extraMatches = Boolean(extraOption) && String(extraOption.id) === selectedId

  const selected = useQuery({
    queryKey: [...queryKey, "live-option", selectedId],
    queryFn: () => fetchOne(selectedId),
    enabled: Boolean(selectedId) && !inResults && !extraMatches && (disabled || !list.isPending),
  })
  const fetchedSelected =
    !inResults && !extraMatches && String(selected.data?.id ?? "") === selectedId
      ? selected.data
      : null

  function handleChange(id) {
    const record =
      records.find((item) => String(item.id) === String(id)) ??
      (String(fetchedSelected?.id ?? "") === String(id) ? fetchedSelected : undefined)
    onChange?.(id, record)
  }

  return (
    <LiveSelect
      {...props}
      disabled={disabled}
      options={records.map(toOption)}
      value={value}
      onChange={handleChange}
      extraOption={fetchedSelected ? toOption(fetchedSelected) : extraOption}
      onQueryChange={setTerm}
      loading={list.isFetching}
    />
  )
}
