export const MANUAL_CATEGORY_CODES = ["aluguel", "folha", "outro"]

export const categoryUsableInManualEntry = (category) =>
  category.is_active !== false && (!category.code || MANUAL_CATEGORY_CODES.includes(category.code))

export const legacyCategoryFor = (category) =>
  category?.code && MANUAL_CATEGORY_CODES.includes(category.code) ? category.code : "outro"
