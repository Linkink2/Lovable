import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleUserRound } from "lucide-react";

import { CreatorAvatar } from "@/components/creator-avatar";
import { Page, PageHeading } from "@/components/page";
import { Button } from "@/components/ui/button";
import { formatDate, getCreator, getProduct, money, type Creator } from "@/lib/data";
import { pageHead } from "@/lib/seo";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("Your profile", "Your account, order history and saved creators."),
  component: ProfilePage,
});

function ProfilePage() {
  const { orders, followed } = useStore();
  const saved: Creator[] = followed.flatMap((id) => {
    const c = getCreator(id);
    return c ? [c] : [];
  });

  return (
    <Page>
      <PageHeading title="Your profile" />

      <section className="mt-6 flex items-center gap-4 rounded-md border p-5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-muted">
          <CircleUserRound className="size-7" />
        </span>
        <div className="min-w-0">
          <p className="font-semibold">Guest shopper</p>
          <p className="text-sm text-muted-foreground">
            Browsing without an account. Orders and saved creators are kept for this visit.
          </p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight">Order history</h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {orders.map((order) => (
              <li key={order.id} className="rounded-md border p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold">Order {order.id}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(order.date)}</p>
                </div>
                <ul className="mt-3 space-y-2">
                  {order.lines.map((line) => {
                    const product = getProduct(line.productId);
                    if (!product) return null;
                    return (
                      <li
                        key={`${line.productId}-${line.variant}`}
                        className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm"
                      >
                        <img
                          src={product.image}
                          alt=""
                          width={80}
                          height={80}
                          loading="lazy"
                          className="size-10 rounded-sm border object-cover"
                        />
                        <Link
                          to="/product/$id"
                          params={{ id: product.id }}
                          className="truncate underline-offset-4 hover:underline"
                        >
                          {product.title}{" "}
                          <span className="text-muted-foreground">
                            · {line.variant} × {line.qty}
                          </span>
                        </Link>
                        <span>{money(product.price * line.qty)}</span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 border-t pt-3 text-right text-sm">
                  Total <span className="ml-2 font-semibold">{money(order.total)}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight">Saved creators</h2>
        {saved.length === 0 ? (
          <div className="mt-3 rounded-md border border-dashed px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">
              Follow a creator and they'll be saved here.
            </p>
            <Button asChild variant="outline" className="mt-4">
              <Link to="/creators">Find creators</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-5 lg:grid-cols-8">
            {saved.map((c) => (
              <CreatorAvatar key={c.id} creator={c} />
            ))}
          </div>
        )}
      </section>
    </Page>
  );
}
