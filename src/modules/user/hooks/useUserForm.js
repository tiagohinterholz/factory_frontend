import { useAuth } from "@/modules/auth/context/auth-context"
import { useResourceForm } from "@/modules/core/hooks/useResourceForm"
import { UserService } from "@/modules/user/services/user"
import { userKeys } from "../domain"
import { userSchema, userDefaults, toUserPayload } from "../domain/schema"

export function useUserForm() {
  const { businessId } = useAuth()

  return useResourceForm({
    schema: userSchema,
    defaultValues: { ...userDefaults, business_id: businessId ? String(businessId) : "" },
    submit: (values) => UserService.createUser(toUserPayload(values)),
    redirectTo: "/usuarios",
    invalidate: [userKeys.all],
    errorFallback: "Erro ao criar usuário",
  })
}
