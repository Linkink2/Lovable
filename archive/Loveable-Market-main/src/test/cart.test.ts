import { describe, expect, it } from "vitest";

import { addLine, cartCount, cartSubtotal, setLineQty } from "@/lib/cart";

const prices: Record<string, number> = { tee: 48, mug: 34 };
const priceOf = (id: string) => prices[id];

describe("cart", () => {
  it("merges the same product and variant into one line", () => {
    const cart = addLine(addLine([], "tee", "M"), "tee", "M", 2);
    expect(cart).toEqual([{ productId: "tee", variant: "M", qty: 3 }]);
  });

  it("keeps different variants as separate lines", () => {
    const cart = addLine(addLine([], "tee", "M"), "tee", "L");
    expect(cart).toHaveLength(2);
    expect(cartCount(cart)).toBe(2);
  });

  it("removes a line when its quantity drops to zero", () => {
    const cart = setLineQty(addLine([], "mug", "Oat"), "mug::Oat", 0);
    expect(cart).toEqual([]);
  });

  it("totals price times quantity across lines", () => {
    const cart = addLine(addLine([], "tee", "M", 2), "mug", "Oat", 3);
    expect(cartSubtotal(cart, priceOf)).toBe(48 * 2 + 34 * 3);
  });
});
