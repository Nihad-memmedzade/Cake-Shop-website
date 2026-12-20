import type { CartItem } from "../../types/cart";
import type { Product } from "../../types/product";

export function cartLine(
  product: Product,
  quantity = 1,
  size = product.sizes?.[0]?.label ?? null,
): CartItem {
  return {
    ...product,
    stock: product.stock ?? product.quantity,
    quantity,
    selectedSize: size,
  };
}

export const sameLine = (a: CartItem, b: CartItem) =>
  a.id === b.id && (a.selectedSize ?? null) === (b.selectedSize ?? null);
export type CartAction = "add" | "increase" | "decrease" | "remove";

export function changeLine(
  items: CartItem[],
  line: CartItem,
  action: CartAction,
) {
  const index = items.findIndex((item) => sameLine(item, line));
  const existing = items[index];
  if (action === "remove") return items.filter((item) => !sameLine(item, line));
  if (!existing && action !== "add") return items;
  const delta =
    action === "add" ? line.quantity : action === "increase" ? 1 : -1;
  const quantity = (existing?.quantity ?? 0) + delta;
  if (quantity < 1) return items;
  const otherCount = items.reduce(
    (sum, item, i) =>
      sum + (item.id === line.id && i !== index ? item.quantity : 0),
    0,
  );
  if (
    delta > 0 &&
    line.stock !== undefined &&
    quantity + otherCount > line.stock
  )
    return null;
  const next = { ...line, quantity };
  return existing
    ? items.map((item, i) => (i === index ? next : item))
    : [next, ...items];
}

export function cartTotals(items: CartItem[]) {
  const cents = items.reduce(
    (sum, item) =>
      sum +
      Math.round(
        (item.discountedPrice > 0 ? item.discountedPrice : item.price) * 100,
      ) *
        item.quantity,
    0,
  );
  const vat = Math.round(cents / 20);
  return {
    subtotal: cents / 100,
    vat: vat / 100,
    total: (cents + vat) / 100,
    shipping: 0,
    cartCount: items.reduce((count, item) => count + item.quantity, 0),
  };
}
