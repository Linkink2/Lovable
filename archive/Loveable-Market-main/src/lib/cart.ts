export type CartLine = { productId: string; variant: string; qty: number };

export const lineKey = (line: Pick<CartLine, "productId" | "variant">) =>
  `${line.productId}::${line.variant}`;

/** Adds an item; the same product and variant merges into one line. */
export function addLine(
  cart: CartLine[],
  productId: string,
  variant: string,
  qty = 1,
): CartLine[] {
  const key = lineKey({ productId, variant });
  if (cart.some((l) => lineKey(l) === key)) {
    return cart.map((l) => (lineKey(l) === key ? { ...l, qty: l.qty + qty } : l));
  }
  return [...cart, { productId, variant, qty }];
}

/** Sets a line's quantity; zero or less removes the line. */
export function setLineQty(cart: CartLine[], key: string, qty: number): CartLine[] {
  if (qty <= 0) return cart.filter((l) => lineKey(l) !== key);
  return cart.map((l) => (lineKey(l) === key ? { ...l, qty } : l));
}

export const cartCount = (cart: CartLine[]) => cart.reduce((n, l) => n + l.qty, 0);

export function cartSubtotal(
  cart: CartLine[],
  priceOf: (productId: string) => number | undefined,
): number {
  return cart.reduce((sum, l) => sum + (priceOf(l.productId) ?? 0) * l.qty, 0);
}
