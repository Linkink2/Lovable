import { createFileRoute, Link } from "@tanstack/react-router";

import { Page, PageHeading } from "@/components/page";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("Terms & Privacy", "The terms of use and privacy notes for Maker Row."),
  component: TermsPage,
});

const sections = [
  {
    title: "Using Maker Row",
    body: "Maker Row is a marketplace that connects shoppers with independent creators. By browsing or buying you agree to use the site lawfully and to treat creators and other shoppers with respect.",
  },
  {
    title: "Buying",
    body: "Products are made and sold by the creator named on each listing. Prices are shown in US dollars. An order is placed when you complete checkout.",
  },
  {
    title: "Selling",
    body: "Creators are responsible for the accuracy of their listings and for the products they send. Listings must be the creator's own work.",
  },
  {
    title: "Privacy",
    body: "We only ask for the details needed to place an order. We do not sell personal information to anyone.",
  },
];

function TermsPage() {
  return (
    <Page className="max-w-3xl">
      <PageHeading title="Terms & Privacy" subtitle="The short version of how Maker Row works." />
      <div className="mt-8 divide-y border-y">
        {sections.map((s) => (
          <section key={s.title} className="py-6">
            <h2 className="text-base font-semibold">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
          </section>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        Questions?{" "}
        <Link to="/help" className="font-medium text-foreground underline underline-offset-4">
          Visit Help &amp; Support
        </Link>
        .
      </p>
    </Page>
  );
}
