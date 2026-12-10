import { createFileRoute, Link } from "@tanstack/react-router";

import { Page, PageHeading } from "@/components/page";
import { Button } from "@/components/ui/button";
import { creators, products } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead("About", "Maker Row is a marketplace where independent makers sell directly."),
  component: AboutPage,
});

function AboutPage() {
  return (
    <Page className="max-w-3xl">
      <PageHeading title="About Maker Row" subtitle="A marketplace where makers sell directly." />
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <p>
          Maker Row brings together people who make things in small runs — clothing, prints,
          ceramics and everyday accessories — and the people who want to buy from them without a
          middleman in between.
        </p>
        <p>
          Every creator has their own storefront. You can follow the ones you like, see what they
          are working on in Explore, and buy straight from their page.
        </p>
      </div>
      <dl className="mt-10 grid grid-cols-2 gap-4">
        <div className="rounded-md border p-5">
          <dt className="text-xs text-muted-foreground">Creators</dt>
          <dd className="mt-1 text-3xl font-semibold">{creators.length}</dd>
        </div>
        <div className="rounded-md border p-5">
          <dt className="text-xs text-muted-foreground">Products listed</dt>
          <dd className="mt-1 text-3xl font-semibold">{products.length}</dd>
        </div>
      </dl>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/creators">Meet the creators</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/products">Browse products</Link>
        </Button>
      </div>
    </Page>
  );
}
