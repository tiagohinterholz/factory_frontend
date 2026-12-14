import { z } from "zod"
import { requiredText, requiredId } from "@/modules/core/schemas/br-fields"

export const financialCategorySchema = z.object({
  name: requiredText("Informe o nome da categoria"),
  is_active: z.boolean(),
})

export const financialCategoryDefaults = { name: "", is_active: true }

export const financialSubcategorySchema = z.object({
  name: requiredText("Informe o nome da subcategoria"),
  category_id: requiredId("Selecione a categoria"),
})

export const financialSubcategoryDefaults = {
  name: "",
  category_id: "",
}
