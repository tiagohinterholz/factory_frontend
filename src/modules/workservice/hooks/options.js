import { useOptions } from "@/modules/core/hooks/options"
import { WorkServiceService } from "../services/workservice"
import { workServiceKeys } from "../domain"

export function useWorkServiceOptions() {
  const query = useOptions(workServiceKeys, (params) => WorkServiceService.getWorkService(params))
  return { workservice: query.data ?? [], loading: query.isPending }
}
