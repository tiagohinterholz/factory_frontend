import { useQueryClient } from "@tanstack/react-query"
import { useResourceAction } from "@/modules/core/hooks/useResourceAction"
import { invalidateKeys } from "@/api/invalidate-keys"

export function useLineItems({ create, update, remove, affected, errors = {} }) {
  const queryClient = useQueryClient()

  async function runAndRefresh(call, target) {
    await call()
    await invalidateKeys(queryClient, affected(target))
    return true
  }

  const add = useResourceAction({
    mutationFn: (payload) => runAndRefresh(() => create(payload), { payload }),
    errorFallback: errors.create,
  })
  const edit = useResourceAction({
    mutationFn: ({ itemId, payload }) =>
      runAndRefresh(() => update(itemId, payload), { itemId, payload }),
    errorFallback: errors.update,
  })
  const drop = useResourceAction({
    mutationFn: (itemId) => runAndRefresh(() => remove(itemId), { itemId }),
    errorFallback: errors.remove,
  })

  return {
    add: async (payload) => Boolean(await add.run(payload)),
    update: async (itemId, payload) => Boolean(await edit.run({ itemId, payload })),
    remove: async (itemId) => Boolean(await drop.run(itemId)),
    saving: add.pending,
  }
}
