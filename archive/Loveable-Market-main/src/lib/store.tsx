import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { addLine, cartCount, cartSubtotal, setLineQty, type CartLine } from "./cart";
import { priceOf } from "./data";

export type Order = { id: string; date: string; lines: CartLine[]; total: number };
export type Listing = { id: string; title: string; price: number; category: string; mediaId?: string };

type Store = {
  cart: CartLine[];
  count: number;
  subtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (productId: string, variant: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  placeOrder: () => Order | null;
  orders: Order[];
  followed: string[];
  toggleFollow: (creatorId: string) => void;
  listings: Listing[];
  addListing: (listing: Omit<Listing, "id">) => void;
};

const StoreContext = createContext<Store | null>(null);

// Sample history so the account page has something to show.
const sampleOrders: Order[] = [
  {
    id: "MR-20418",
    date: "2026-11-18",
    lines: [
      { productId: "speckled-mug", variant: "Pair", qty: 1 },
      { productId: "one-line-portrait", variant: "A3", qty: 1 },
    ],
    total: 79,
  },
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>(sampleOrders);
  const [followed, setFollowed] = useState<string[]>(["greta-holm", "bianca-ferri"]);
  const [listings, setListings] = useState<Listing[]>([]);

  const addToCart = useCallback((productId: string, variant: string, qty = 1) => {
    setCart((c) => addLine(c, productId, variant, qty));
    setCartOpen(true);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setCart((c) => setLineQty(c, key, qty));
  }, []);

  const placeOrder = useCallback(() => {
    if (cart.length === 0) return null;
    const order: Order = {
      id: `MR-${Math.floor(10000 + Math.random() * 90000)}`,
      date: new Date().toISOString().slice(0, 10),
      lines: cart,
      total: cartSubtotal(cart, priceOf),
    };
    setOrders((o) => [order, ...o]);
    setCart([]);
    return order;
  }, [cart]);

  const toggleFollow = useCallback((creatorId: string) => {
    setFollowed((f) =>
      f.includes(creatorId) ? f.filter((id) => id !== creatorId) : [...f, creatorId],
    );
  }, []);

  const addListing = useCallback((listing: Omit<Listing, "id">) => {
    setListings((l) => [{ ...listing, id: `listing-${l.length + 1}` }, ...l]);
  }, []);

  const value = useMemo<Store>(
    () => ({
      cart,
      count: cartCount(cart),
      subtotal: cartSubtotal(cart, priceOf),
      cartOpen,
      setCartOpen,
      addToCart,
      setQty,
      placeOrder,
      orders,
      followed,
      toggleFollow,
      listings,
      addListing,
    }),
    [cart, cartOpen, addToCart, setQty, placeOrder, orders, followed, toggleFollow, listings, addListing],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
