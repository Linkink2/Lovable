import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  CircleUserRound,
  Clapperboard,
  Image,
  Shirt,
  ShoppingCart,
  Smile,
  Store,
} from "lucide-react";

import { LogoMark } from "@/components/logo";
import { SearchBox } from "@/components/search-box";
import { useStore } from "@/lib/store";

const item =
  "relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-[status=active]:bg-accent";

export function SiteHeader() {
  const { count, setCartOpen } = useStore();

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-2 gap-y-2 px-4 py-3 lg:gap-x-4 lg:px-6">
        <Link
          to="/"
          aria-label="Maker Row home"
          className="mr-1 flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LogoMark className="size-8" />
          <span className="hidden text-base font-semibold tracking-tight sm:inline">Maker Row</span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-0.5">
          <button
            type="button"
            className={item}
            onClick={() => setCartOpen(true)}
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <span className="relative">
              <ShoppingCart className="size-5" />
              {count > 0 && (
                <span
                  data-testid="cart-badge"
                  className="absolute -right-2 -top-2 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground"
                >
                  {count}
                </span>
              )}
            </span>
            <span className="hidden xl:inline">Cart</span>
          </button>
          <Link to="/creators" className={item} aria-label="Creators">
            <BadgeCheck className="size-5" />
            <span className="hidden xl:inline">Creators</span>
          </Link>
          <Link to="/products" className={item} aria-label="Products">
            <Shirt className="size-5" />
            <span className="hidden xl:inline">Products</span>
          </Link>
          <Link to="/explore" className={item} aria-label="Explore">
            <Smile className="size-5" />
            <span className="hidden xl:inline">Explore</span>
          </Link>
          <a
            href="/editor/index.html"
            className={item}
            aria-label="Image and video editor"
          >
            <Image className="size-5" />
            <span className="hidden xl:inline">Editor</span>
          </a>
          <a
            href="/studio/index.html"
            className={item}
            aria-label="Creative studio"
          >
            <Clapperboard className="size-5" />
            <span className="hidden xl:inline">Studio</span>
          </a>
        </nav>

        <div className="order-last w-full md:order-none md:mx-auto md:w-auto md:max-w-md md:flex-1">
          <SearchBox />
        </div>

        <div className="ml-auto flex items-center gap-0.5 border-l pl-2 md:ml-0 lg:pl-4">
          <Link to="/dashboard" className={item} aria-label="Seller dashboard">
            <Store className="size-5" />
          </Link>
          <Link to="/profile" className={item} aria-label="Your profile">
            <CircleUserRound className="size-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
