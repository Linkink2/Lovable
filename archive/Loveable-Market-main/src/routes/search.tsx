import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { CreatorAvatar } from "@/components/creator-avatar";
import { Page, PageHeading } from "@/components/page";
import { ProductCard } from "@/components/product-card";
import { searchAll } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/search")({
  validateSearch: z.object({ q: z.string().default("").catch("") }),
  head: () => pageHead("Search", "Search products and creators on Maker Row."),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const { products, creators } = searchAll(q);
  const total = products.length + creators.length;

  return (
    <Page>
      <PageHeading
        title={q ? `Results for “${q}”` : "Search"}
        subtitle={
          q
            ? `${total} ${total === 1 ? "match" : "matches"} across products and creators`
            : "Type in the search bar above to find products and creators."
        }
      />

      {q && total === 0 && (
        <div className="mt-8 rounded-md border border-dashed px-4 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            Nothing matched. Try a shorter word, or browse instead.
          </p>
          <div className="mt-4 flex justify-center gap-4 text-sm font-medium">
            <Link to="/products" className="underline underline-offset-4">
              All products
            </Link>
            <Link to="/creators" className="underline underline-offset-4">
              All creators
            </Link>
          </div>
        </div>
      )}

      {products.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold tracking-tight">Products ({products.length})</h2>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {creators.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-semibold tracking-tight">Creators ({creators.length})</h2>
          <div className="mt-4 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-5 lg:grid-cols-8">
            {creators.map((c) => (
              <CreatorAvatar key={c.id} creator={c} />
            ))}
          </div>
        </section>
      )}
    </Page>
  );
}
