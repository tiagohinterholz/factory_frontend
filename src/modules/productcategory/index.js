// Superfície pública do módulo productcategory. Ver comentário em order/index.js.
export { ProductCategoryService } from "./services/productcategory"
export { default as ProductCategoryLiveSelect } from "./components/ProductCategoryLiveSelect"
export { useProductCategoryOptions, useProductSubcategoryOptionsByCategory } from "./hooks/options"
