import { Link } from "@tanstack/react-router";

import { getCreator, money, type Product } from "@/lib/data";

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const creator = getCreator(product.creatorId);
  return (
    <Link
      to="/product/$id"
      params={{ id: product.id }}
      className="group block rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="aspect-square overflow-hidden rounded-md border bg-muted">
        <img
          src={product.image}
          alt={product.title}
          width={800}
          height={800}
          {...(eager ? {} : { loading: "lazy" as const })}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="mt-3 min-w-0">
        <p className="truncate text-sm font-medium">{product.title}</p>
        {creator && <p className="truncate text-xs text-muted-foreground">{creator.name}</p>}
        <p className="mt-1 text-sm font-semibold">{money(product.price)}</p>
      </div>
    </Link>
  );
}
