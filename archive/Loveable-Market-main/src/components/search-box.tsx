import { Link, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { money, searchAll } from "@/lib/data";

export function SearchBox() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = searchAll(query);
  const productHits = results.products.slice(0, 4);
  const creatorHits = results.creators.slice(0, 3);
  const showPanel = open && query.trim().length > 0;
  const done = () => {
    setOpen(false);
    setQuery("");
  };

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const q = query.trim();
          if (!q) return;
          setOpen(false);
          void navigate({ to: "/search", search: { q } });
        }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Search products and creators"
          aria-label="Search products and creators"
          className="h-10 w-full rounded-full border bg-background pl-9 pr-4 text-sm outline-hidden transition-colors placeholder:text-muted-foreground focus:border-foreground"
        />
      </form>

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-md border bg-popover shadow-lg">
          {productHits.length === 0 && creatorHits.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted-foreground">
              No matches. Press Enter to search anyway.
            </p>
          ) : (
            <div className="py-1">
              {productHits.length > 0 && (
                <p className="px-4 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Products
                </p>
              )}
              {productHits.map((p) => (
                <Link
                  key={p.id}
                  to="/product/$id"
                  params={{ id: p.id }}
                  onClick={done}
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-hidden"
                >
                  <img
                    src={p.image}
                    alt=""
                    width={36}
                    height={36}
                    className="size-9 shrink-0 rounded-sm border object-cover"
                  />
                  <span className="min-w-0 flex-1 truncate">{p.title}</span>
                  <span className="shrink-0 text-muted-foreground">{money(p.price)}</span>
                </Link>
              ))}
              {creatorHits.length > 0 && (
                <p className="px-4 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Creators
                </p>
              )}
              {creatorHits.map((c) => (
                <Link
                  key={c.id}
                  to="/creator/$id"
                  params={{ id: c.id }}
                  onClick={done}
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-hidden"
                >
                  <img
                    src={c.avatar}
                    alt=""
                    width={36}
                    height={36}
                    className="size-9 shrink-0 rounded-full border object-cover"
                  />
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  <span className="shrink-0 text-muted-foreground">{c.location}</span>
                </Link>
              ))}
              <Link
                to="/search"
                search={{ q: query.trim() }}
                onClick={() => setOpen(false)}
                className="mt-1 block border-t px-4 py-2.5 text-sm font-medium hover:bg-accent focus-visible:bg-accent focus-visible:outline-hidden"
              >
                See all results for “{query.trim()}”
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
