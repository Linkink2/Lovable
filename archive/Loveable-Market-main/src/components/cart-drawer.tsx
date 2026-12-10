import { Link } from "@tanstack/react-router";

import { CartLines } from "@/components/cart-lines";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { money } from "@/lib/data";
import { useStore } from "@/lib/store";

export function CartDrawer() {
  const { cart, count, subtotal, cartOpen, setCartOpen } = useStore();
  const close = () => setCartOpen(false);

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="left" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-6 py-5 text-left">
          <SheetTitle>Your cart</SheetTitle>
          <SheetDescription>
            {count === 0 ? "Nothing in here yet." : `${count} ${count === 1 ? "item" : "items"}`}
          </SheetDescription>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-sm text-muted-foreground">
              Add something from a maker and it will show up here.
            </p>
            <Button asChild variant="outline" onClick={close}>
              <Link to="/products">Browse products</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <CartLines onNavigate={close} />
            </div>
            <div className="border-t px-6 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-base font-semibold" data-testid="cart-subtotal">
                  {money(subtotal)}
                </span>
              </div>
              <Button asChild size="lg" className="mt-4 w-full" onClick={close}>
                <Link to="/checkout">Checkout</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
