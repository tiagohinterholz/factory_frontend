export const signupKeys = {
  all: ["public-signup"],
  status: (signupId) => [...signupKeys.all, "status", signupId],
}
