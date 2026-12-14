import { parseApiError } from "./parse-api-error"

export function reportError(error, fallback) {
  console.error(error)
  return parseApiError(error, fallback)
}
