import { Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";

import { lineKey } from "@/lib/cart";
import { getProduct, money } from "@/lib/data";
import { useStore } from "@/lib/store";

const step =
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { cart, setQty } = useStore();
  return (
    <ul className="divide-y">
      {cart.map((line) => {
        const product = getProduct(line.productId);
        if (!product) return null;
        const key = lineKey(line);
        return (
          <li key={key} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 py-4">
            <Link
              to="/product/$id"
              params={{ id: product.id }}
              {...(onNavigate ? { onClick: onNavigate } : {})}
              className="block aspect-square overflow-hidden rounded-md border bg-muted"
            >
              <img
                src={product.image}
                alt={product.title}
                width={144}
                height={144}
                className="size-full object-cover"
              />
            </Link>
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{product.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {product.variantLabel}: {line.variant}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold">{money(product.price * line.qty)}</p>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className={step}
                    onClick={() => setQty(key, line.qty - 1)}
                    aria-label={`Decrease quantity of ${product.title}`}
                  >
                    <Minus className="size-3" />
                  </button>
                  <span className="w-5 text-center text-sm tabular-nums" aria-live="polite">
                    {line.qty}
                  </span>
                  <button
                    type="button"
                    className={step}
                    onClick={() => setQty(key, line.qty + 1)}
                    aria-label={`Increase quantity of ${product.title}`}
                  >
                    <Plus className="size-3" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setQty(key, 0)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-sm text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Remove ${product.title}`}
                >
                  <Trash2 className="size-3" /> Remove
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
