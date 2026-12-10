import { createFileRoute, Link } from "@tanstack/react-router";

import { CreatorAvatar } from "@/components/creator-avatar";
import { Page } from "@/components/page";
import { PagedRow } from "@/components/paged-row";
import { ProductCard } from "@/components/product-card";
import { categories, featuredCreators, newestProducts, trendingProducts } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Marketplace for independent makers",
      "Trending products, new arrivals and featured creators — apparel, prints, ceramics and accessories made in small runs.",
    ),
  component: Index,
});

function Index() {
  return (
    <Page className="py-4">
      <h1 className="sr-only">Maker Row marketplace</h1>

      <PagedRow
        title="Trending Products"
        columns="products"
        items={trendingProducts.slice(0, 12).map((p, i) => ({
          key: p.id,
          node: <ProductCard product={p} eager={i < 6} />,
        }))}
      />

      <PagedRow
        title="New Arrivals"
        columns="products"
        items={newestProducts.slice(0, 12).map((p) => ({
          key: p.id,
          node: <ProductCard product={p} />,
        }))}
      />

      <PagedRow
        title="Featured Creators"
        columns="creators"
        items={featuredCreators.map((c) => ({
          key: c.id,
          node: <CreatorAvatar creator={c} />,
        }))}
      />

      <section className="py-10">
        <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
          Shop by Category
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {categories.map((c) => (
            <Link
              key={c.slug}
              to="/products"
              search={{ category: c.slug }}
              className="group relative block overflow-hidden rounded-md border bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={c.image}
                alt=""
                width={1200}
                height={800}
                loading="lazy"
                className="aspect-3/2 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-4 left-4 rounded-md bg-background px-4 py-2.5 shadow-sm">
                <span className="block text-base font-semibold">{c.name}</span>
                <span className="block text-xs text-muted-foreground">{c.blurb}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </Page>
  );
}
