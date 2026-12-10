import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { Check, MapPin, Plus } from "lucide-react";

import { Page } from "@/components/page";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { getCategory, getCreator, products, productsByCreator } from "@/lib/data";
import { pageHead } from "@/lib/seo";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/creator/$id")({
  loader: ({ params }) => {
    const creator = getCreator(params.id);
    if (!creator) throw notFound();
    return creator;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(loaderData.name, `${loaderData.name} makes ${loaderData.specialty} in ${loaderData.location}.`)
      : { meta: [{ title: "Creator not found — Maker Row" }, { name: "robots", content: "noindex" }] },
  component: CreatorPage,
  notFoundComponent: () => (
    <Page className="py-20 text-center">
      <h1 className="text-2xl font-semibold">We couldn't find that creator</h1>
      <Button asChild className="mt-6">
        <Link to="/creators">Browse all creators</Link>
      </Button>
    </Page>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <Page className="py-20 text-center">
      <h1 className="text-2xl font-semibold">This storefront didn't load</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
    </Page>
  ),
});

function CreatorPage() {
  const creator = Route.useLoaderData();
  const { followed, toggleFollow } = useStore();
  const isFollowing = followed.includes(creator.id);
  const craft = getCategory(creator.craft);
  const own = productsByCreator(creator.id);
  const more = products.filter((p) => p.category === creator.craft && p.creatorId !== creator.id);

  return (
    <main>
      <div className="h-40 overflow-hidden border-b bg-muted sm:h-56">
        {craft && (
          <img
            src={craft.image}
            alt=""
            width={1200}
            height={800}
            fetchPriority="high"
            className="size-full object-cover"
          />
        )}
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-8 lg:px-6">
        <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <img
              src={creator.avatar}
              alt={`Portrait of ${creator.name}`}
              width={320}
              height={320}
              className="size-24 shrink-0 rounded-full border-4 border-background bg-muted object-cover sm:size-28"
            />
            <div className="min-w-0 pb-1">
              <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">
                {creator.name}
              </h1>
              <p className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-3.5" /> {creator.location}
                {craft && <span>· {craft.name}</span>}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {(creator.followers + (isFollowing ? 1 : 0)).toLocaleString("en-US")}
              </span>{" "}
              followers
            </p>
            <Button
              variant={isFollowing ? "outline" : "default"}
              onClick={() => toggleFollow(creator.id)}
              aria-pressed={isFollowing}
            >
              {isFollowing ? <Check /> : <Plus />}
              {isFollowing ? "Following" : "Follow"}
            </Button>
          </div>
        </div>

        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {creator.bio}
        </p>

        <section className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight">Products by {creator.name}</h2>
          {own.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {own.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-md border border-dashed px-4 py-6 text-sm text-muted-foreground">
              {creator.name} hasn't listed anything yet. Follow them to keep them in your saved
              creators.
            </p>
          )}
        </section>

        {craft && more.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-semibold tracking-tight">More in {craft.name}</h2>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {more.slice(0, 6).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
