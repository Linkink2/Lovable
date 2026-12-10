import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useState } from "react";

import { Page, PageHeading } from "@/components/page";
import { ProductCard } from "@/components/product-card";
import { getCreator, getProduct, type Product } from "@/lib/data";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/explore")({
  head: () =>
    pageHead(
      "Explore",
      "Curated collections and updates from the makers on Maker Row.",
    ),
  component: ExplorePage,
});

const pick = (ids: string[]): Product[] =>
  ids.flatMap((id) => {
    const p = getProduct(id);
    return p ? [p] : [];
  });

const collections = [
  {
    title: "The monochrome wardrobe",
    note: "Black, grey and ecru pieces that all work together.",
    items: pick(["heavyweight-tee", "pleated-wide-trousers", "loopback-crewneck", "merino-beanie"]),
  },
  {
    title: "Slow mornings",
    note: "For the first coffee and a quiet table.",
    items: pick(["speckled-mug", "nesting-bowls", "concrete-candle", "moon-vase"]),
  },
  {
    title: "Wall space",
    note: "Four prints that sit well side by side.",
    items: pick(["arcs-no-4", "soft-eclipse", "one-line-portrait", "stairwell"]),
  },
];

const feed = [
  {
    id: "f1",
    creatorId: "greta-holm",
    productId: "speckled-mug",
    when: "2 hours ago",
    text: "Kiln opened this morning. Forty mugs out, three cracked, the rest are the best speckle I've had all year.",
    likes: 214,
  },
  {
    id: "f2",
    creatorId: "bianca-ferri",
    productId: "arcs-no-4",
    when: "Yesterday",
    text: "Arcs No. 4 is back from the printer. The A2 size finally does the black justice.",
    likes: 167,
  },
  {
    id: "f3",
    creatorId: "anton-vesely",
    productId: "canvas-chore-jacket",
    when: "2 days ago",
    text: "Cut the last of the ecru canvas today. Twelve jackets in this run, then it's a new cloth.",
    likes: 342,
  },
  {
    id: "f4",
    creatorId: "farah-nasser",
    productId: "signet-ring",
    when: "4 days ago",
    text: "Polishing day. Every ring gets about twenty minutes on the wheel before it leaves the bench.",
    likes: 98,
  },
];

function ExplorePage() {
  const [liked, setLiked] = useState<string[]>([]);
  const toggle = (id: string) =>
    setLiked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  return (
    <Page>
      <PageHeading title="Explore" subtitle="Curated collections and news from the studios." />

      <div className="mt-8 space-y-12">
        {collections.map((c) => (
          <section key={c.title}>
            <h2 className="text-lg font-semibold tracking-tight">{c.title}</h2>
            <p className="text-sm text-muted-foreground">{c.note}</p>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {c.items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-16">
        <h2 className="text-lg font-semibold tracking-tight">From the community</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {feed.map((post) => {
            const creator = getCreator(post.creatorId);
            const product = getProduct(post.productId);
            if (!creator || !product) return null;
            const isLiked = liked.includes(post.id);
            return (
              <li key={post.id} className="rounded-md border p-5">
                <div className="flex items-center gap-3">
                  <Link
                    to="/creator/$id"
                    params={{ id: creator.id }}
                    className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <img
                      src={creator.avatar}
                      alt=""
                      width={80}
                      height={80}
                      loading="lazy"
                      className="size-10 shrink-0 rounded-full border object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{creator.name}</span>
                      <span className="block text-xs text-muted-foreground">{post.when}</span>
                    </span>
                  </Link>
                </div>
                <p className="mt-4 text-sm leading-relaxed">{post.text}</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <Link
                    to="/product/$id"
                    params={{ id: product.id }}
                    className="flex min-w-0 items-center gap-3 rounded-md border py-1 pl-1 pr-3 text-sm transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <img
                      src={product.image}
                      alt=""
                      width={80}
                      height={80}
                      loading="lazy"
                      className="size-9 shrink-0 rounded-sm object-cover"
                    />
                    <span className="truncate font-medium">{product.title}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggle(post.id)}
                    aria-pressed={isLiked}
                    aria-label={`Like ${creator.name}'s post`}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm tabular-nums transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Heart className={cn("size-4", isLiked && "fill-foreground")} />
                    {post.likes + (isLiked ? 1 : 0)}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </Page>
  );
}
