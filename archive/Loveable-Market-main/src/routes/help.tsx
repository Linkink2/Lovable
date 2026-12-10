import { createFileRoute, Link } from "@tanstack/react-router";

import { Page, PageHeading } from "@/components/page";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help")({
  head: () => pageHead("Help & Support", "Answers to common questions about Maker Row."),
  component: HelpPage,
});

const faqs = [
  {
    q: "How do I buy something?",
    a: "Open a product, choose a size or option, and press Add to Cart. Your cart opens from the cart icon in the top bar, and Checkout takes you through the rest.",
  },
  {
    q: "Who am I buying from?",
    a: "Each product is made and sold by the creator named on its page. Tap their name to see their storefront and everything else they make.",
  },
  {
    q: "How do I follow a creator?",
    a: "Press Follow on any creator's storefront. Creators you follow are saved on your profile page.",
  },
  {
    q: "Where can I see my orders?",
    a: "Your profile page lists every order you have placed, newest first.",
  },
  {
    q: "How do I sell on Maker Row?",
    a: "Open the seller dashboard from the shop icon in the top bar and use Add Product to create a listing.",
  },
];

function HelpPage() {
  return (
    <Page className="max-w-3xl">
      <PageHeading title="Help & Support" subtitle="Answers to the questions we hear most." />
      <Accordion type="single" collapsible className="mt-8 border-t">
        {faqs.map((f) => (
          <AccordionItem key={f.q} value={f.q}>
            <AccordionTrigger className="cursor-pointer text-left text-base">{f.q}</AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="mt-8 text-sm text-muted-foreground">
        Looking for the rules?{" "}
        <Link to="/terms" className="font-medium text-foreground underline underline-offset-4">
          Read the terms and privacy notes
        </Link>
        .
      </p>
    </Page>
  );
}
