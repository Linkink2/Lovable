import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { Page, PageHeading } from "@/components/page";
import { ProductCard } from "@/components/product-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories, getCategory, newestProducts, trendingProducts } from "@/lib/data";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  category: z.string().default("").catch(""),
  sort: z.string().default("featured").catch("featured"),
  price: z.string().default("any").catch("any"),
});

export const Route = createFileRoute("/products")({
  validateSearch: searchSchema,
  head: () =>
    pageHead(
      "All products",
      "Browse every product on Maker Row and filter by category or price.",
    ),
  component: ProductsPage,
});

const sorts = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const priceBands = [
  { value: "any", label: "Any price", test: () => true },
  { value: "under-50", label: "Under $50", test: (n: number) => n < 50 },
  { value: "50-100", label: "$50 to $100", test: (n: number) => n >= 50 && n <= 100 },
  { value: "over-100", label: "Over $100", test: (n: number) => n > 100 },
];

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const category = getCategory(search.category);
  const sort = sorts.some((s) => s.value === search.sort) ? search.sort : "featured";
  const band = priceBands.find((b) => b.value === search.price) ?? priceBands[0];

  let list = sort === "newest" ? [...newestProducts] : [...trendingProducts];
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (category) list = list.filter((p) => p.category === category.slug);
  if (band) list = list.filter((p) => band.test(p.price));

  const pill = (active: boolean) =>
    cn(
      "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
      active ? "border-primary bg-primary text-primary-foreground" : "hover:border-foreground",
    );
  const sideLink = (active: boolean) =>
    cn(
      "block rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
      active ? "bg-accent font-semibold" : "text-muted-foreground hover:text-foreground",
    );

  return (
    <Page>
      <PageHeading
        title={category ? category.name : "All products"}
        subtitle={`${list.length} ${list.length === 1 ? "product" : "products"} from independent makers`}
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar -mx-1 flex max-w-full gap-2 overflow-x-auto px-1 py-1">
          <Link
            from={Route.fullPath}
            to="."
            search={(prev) => ({ ...prev, category: "" })}
            className={pill(!category)}
          >
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              from={Route.fullPath}
              to="."
              search={(prev) => ({ ...prev, category: c.slug })}
              className={pill(category?.slug === c.slug)}
            >
              {c.name}
            </Link>
          ))}
        </div>
        <Select
          value={sort}
          onValueChange={(value) =>
            void navigate({ to: ".", search: (prev) => ({ ...prev, sort: value }) })
          }
        >
          <SelectTrigger className="w-48" aria-label="Sort products">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sorts.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <aside aria-label="Filters" className="lg:border-r lg:pr-6">
          <div className="hidden lg:block">
            <h2 className="px-3 text-xs font-semibold uppercase tracking-wide">Category</h2>
            <ul className="mt-2 space-y-0.5">
              <li>
                <Link
                  from={Route.fullPath}
                  to="."
                  search={(prev) => ({ ...prev, category: "" })}
                  className={sideLink(!category)}
                >
                  Everything
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    from={Route.fullPath}
                    to="."
                    search={(prev) => ({ ...prev, category: c.slug })}
                    className={sideLink(category?.slug === c.slug)}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <h2 className="px-3 text-xs font-semibold uppercase tracking-wide lg:mt-8">Price</h2>
          <ul className="mt-2 flex flex-wrap gap-x-1 gap-y-0.5 lg:block lg:space-y-0.5">
            {priceBands.map((b) => (
              <li key={b.value}>
                <Link
                  from={Route.fullPath}
                  to="."
                  search={(prev) => ({ ...prev, price: b.value })}
                  className={sideLink(band?.value === b.value)}
                >
                  {b.label}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        {list.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
            {list.map((p, i) => (
              <ProductCard key={p.id} product={p} eager={i < 4} />
            ))}
          </div>
        ) : (
          <div className="rounded-md border border-dashed px-4 py-16 text-center">
            <p className="text-sm text-muted-foreground">Nothing matches those filters.</p>
            <Link
              to="/products"
              className="mt-3 inline-block text-sm font-medium underline underline-offset-4"
            >
              Clear filters
            </Link>
          </div>
        )}
      </div>
    </Page>
  );
}
