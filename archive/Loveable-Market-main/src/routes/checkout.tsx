import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CartLines } from "@/components/cart-lines";
import { Page, PageHeading } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { money } from "@/lib/data";
import { pageHead } from "@/lib/seo";
import { useStore, type Order } from "@/lib/store";

export const Route = createFileRoute("/checkout")({
  head: () => pageHead("Checkout", "Review your cart and place your order."),
  component: CheckoutPage,
});

const fields = [
  { id: "name", label: "Full name", type: "text", autoComplete: "name", wide: true },
  { id: "email", label: "Email", type: "email", autoComplete: "email", wide: true },
  { id: "address", label: "Address", type: "text", autoComplete: "street-address", wide: true },
  { id: "city", label: "City", type: "text", autoComplete: "address-level2", wide: false },
  { id: "postcode", label: "Postcode", type: "text", autoComplete: "postal-code", wide: false },
];

function CheckoutPage() {
  const { cart, count, subtotal, placeOrder } = useStore();
  const [confirmed, setConfirmed] = useState<{ order: Order; email: string } | null>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    const order = placeOrder();
    if (order) {
      setConfirmed({ order, email });
      window.scrollTo({ top: 0 });
    }
  };

  if (confirmed) {
    return (
      <Page className="py-20 text-center">
        <CircleCheck className="mx-auto size-12" />
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Order confirmed</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Thanks — order <span className="font-semibold text-foreground">{confirmed.order.id}</span>{" "}
          for {money(confirmed.order.total)} is placed. This is a demo checkout, so no payment was
          taken and nothing will ship.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/profile">View order history</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/products">Keep shopping</Link>
          </Button>
        </div>
      </Page>
    );
  }

  if (cart.length === 0) {
    return (
      <Page className="py-20 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Your cart is empty</h1>
        <p className="mt-3 text-sm text-muted-foreground">Add something before checking out.</p>
        <Button asChild className="mt-8">
          <Link to="/products">Browse products</Link>
        </Button>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeading title="Checkout" subtitle={`${count} ${count === 1 ? "item" : "items"} in your cart`} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section>
          <h2 className="text-lg font-semibold tracking-tight">Your items</h2>
          <div className="mt-2 border-y">
            <CartLines />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Subtotal</span>
            <span className="text-lg font-semibold">{money(subtotal)}</span>
          </div>
        </section>

        <form onSubmit={submit} className="rounded-md border p-6">
          <h2 className="text-lg font-semibold tracking-tight">Delivery details</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.id} className={f.wide ? "grid gap-2 sm:col-span-2" : "grid gap-2"}>
                <Label htmlFor={f.id}>{f.label}</Label>
                <Input
                  id={f.id}
                  name={f.id}
                  type={f.type}
                  autoComplete={f.autoComplete}
                  required
                  maxLength={120}
                />
              </div>
            ))}
          </div>
          <p className="mt-5 text-xs text-muted-foreground">
            Demo checkout: no payment is taken and your details aren't stored.
          </p>
          <Button type="submit" size="lg" className="mt-5 w-full">
            Place order · {money(subtotal)}
          </Button>
        </form>
      </div>
    </Page>
  );
}
