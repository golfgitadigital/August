export interface ProductItem {
  id: string;
  name: string;
  cat: string;
  image: string;
}

export const PRODUCT_CATEGORIES = [
  "Food & Beverage",
  "Household",
  "Mining Supply",
  "Trade Goods",
];

export const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1757802868665-60b771aa399b?auto=format&fit=crop&w=1000&q=80";

/**
 * Resolves the authoritative list of products from CMS content.
 * Supports both the dynamic `Products.items.list` array and legacy `prod_1..prod_8` fields.
 */
export function getProductsList(content: Record<string, Record<string, any>>): ProductItem[] {
  const items = content?.Products?.items;
  if (items && Array.isArray(items.list)) {
    return items.list;
  }
  const list: ProductItem[] = [];
  if (items) {
    for (let i = 1; i <= 20; i++) {
      const name = items[`prod_${i}_name`];
      if (name !== undefined) {
        list.push({
          id: `prod_${i}`,
          name: String(name),
          cat: String(items[`prod_${i}_cat`] || "Trade Goods"),
          image: String(items[`prod_${i}_image`] || DEFAULT_PRODUCT_IMAGE),
        });
      }
    }
  }
  return list;
}
