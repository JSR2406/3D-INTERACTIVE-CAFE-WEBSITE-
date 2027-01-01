import { DRINKS, PASTRIES, type MenuItem } from "./catalog.ts";
export type Basket = Record<string, number>;
export type CartLine = MenuItem & { quantity: number };
export const MAX_PER_ITEM = 9;
export const MAX_TOTAL_QUANTITY = 30;
const catalog = [...DRINKS, ...PASTRIES];
export function cartLines(cart: Basket): CartLine[] {
  return catalog.flatMap(item => {
    const quantity = cart[item.id];
    return Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_PER_ITEM
      ? [{ ...item, quantity }] : [];
  });
}
export function cartSummary(cart: Basket) {
  const lines = cartLines(cart);
  return lines.reduce((summary, item) => ({
    count: summary.count + item.quantity,
    cents: summary.cents + item.cents * item.quantity,
  }), { count: 0, cents: 0 });
}
export function canAdd(cart: Basket, id: string) {
  return catalog.some(item => item.id === id)
    && (cart[id] ?? 0) < MAX_PER_ITEM
    && cartSummary(cart).count < MAX_TOTAL_QUANTITY;
}
export function changeQuantity(cart: Basket, id: string, delta: number): Basket {
  if (!catalog.some(item => item.id === id) || (delta !== 1 && delta !== -1)) return cart;
  const current = cart[id] ?? 0;
  if (!Number.isInteger(current) || current < 0 || current > MAX_PER_ITEM) return cart;
  if (delta === 1 && !canAdd(cart, id)) return cart;
  const next = current + delta;
  if (next < 0) return cart;
  if (next === 0) return removeItem(cart, id);
  return { ...cart, [id]: next };
}
export function removeItem(cart: Basket, id: string): Basket {
  if (!catalog.some(item => item.id === id)) return cart;
  const next = { ...cart }; delete next[id]; return next;
}
export function formatPrice(cents: number) { return "$" + (cents / 100).toFixed(2); }
