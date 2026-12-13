export function invalidateKeys(queryClient, keys) {
  keys.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }))
}
