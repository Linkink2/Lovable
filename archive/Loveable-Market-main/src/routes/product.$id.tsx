import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";

import { Page } from "@/components/page";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { getCategory, getCreator, money, products, type Product } from "@/lib/data";
import { pageHead } from "@/lib/seo";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = products.find((p) => p.id === params.id);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(loaderData.title, loaderData.description)
      : { meta: [{ title: "Product not found — Maker Row" }, { name: "robots", content: "noindex" }] },
  component: ProductPage,
  notFoundComponent: () => (
    <Page className="py-20 text-center">
      <h1 className="text-2xl font-semibold">We couldn't find that product</h1>
      <Button asChild className="mt-6">
        <Link to="/products">Browse all products</Link>
      </Button>
    </Page>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <Page className="py-20 text-center">
      <h1 className="text-2xl font-semibold">This product didn't load</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
    </Page>
  ),
});

function ProductPage() {
  const product = Route.useLoaderData();
  return <ProductDetail key={product.id} product={product} />;
}

function ProductDetail({ product }: { product: Product }) {
  const { addToCart } = useStore();
  const [variant, setVariant] = useState(product.variants[0] ?? "One size");
  const creator = getCreator(product.creatorId);
  const category = getCategory(product.category);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id);

  return (
    <Page>
      <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
        <div className="aspect-square overflow-hidden rounded-md border bg-muted">
          <img
            src={product.image}
            alt={product.title}
            width={800}
            height={800}
            fetchPriority="high"
            className="size-full object-cover"
          />
        </div>

        <div className="md:py-4">
          {category && (
            <Link
              to="/products"
              search={{ category: category.slug }}
              className="text-xs font-medium uppercase tracking-wide text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {category.name}
            </Link>
          )}
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {product.title}
          </h1>
          <p className="mt-3 text-2xl font-semibold">{money(product.price)}</p>

          {creator && (
            <Link
              to="/creator/$id"
              params={{ id: creator.id }}
              className="mt-5 inline-flex items-center gap-3 rounded-full border py-1 pl-1 pr-4 text-sm transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={creator.avatar}
                alt=""
                width={64}
                height={64}
                className="size-8 rounded-full object-cover"
              />
              <span>
                Made by <span className="font-medium">{creator.name}</span>
              </span>
            </Link>
          )}

          <p className="mt-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {product.description}
          </p>

          <fieldset className="mt-8">
            <legend className="text-sm font-medium">{product.variantLabel}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVariant(v)}
                  aria-pressed={variant === v}
                  className={cn(
                    "min-w-11 cursor-pointer rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    variant === v
                      ? "border-primary bg-primary text-primary-foreground"
                      : "hover:border-foreground",
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
          </fieldset>

          <Button
            size="lg"
            className="mt-8 h-12 w-full sm:w-auto sm:px-12"
            onClick={() => addToCart(product.id, variant)}
          >
            <ShoppingCart /> Add to Cart
          </Button>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-lg font-semibold tracking-tight">You might also like</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </Page>
  );
}
