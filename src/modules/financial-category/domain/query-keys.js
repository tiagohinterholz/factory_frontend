export const financialCategoryKeys = {
  all: ["financial-categories"],
  lists: () => [...financialCategoryKeys.all, "list"],
  list: (params) => [...financialCategoryKeys.lists(), params],
  detail: (id) => [...financialCategoryKeys.all, "detail", id],
  options: () => [...financialCategoryKeys.all, "options"],
  subcategories: (categoryId) => [...financialCategoryKeys.all, "subcategories", categoryId],
}

export const financialSubcategoryKeys = {
  all: ["financial-subcategories"],
  lists: () => [...financialSubcategoryKeys.all, "list"],
  list: (params) => [...financialSubcategoryKeys.lists(), params],
  detail: (id) => [...financialSubcategoryKeys.all, "detail", id],
}

export const financialTagKeys = {
  all: ["financial-tags"],
  lists: () => [...financialTagKeys.all, "list"],
  list: (params) => [...financialTagKeys.lists(), params],
  options: () => [...financialTagKeys.all, "options"],
}
