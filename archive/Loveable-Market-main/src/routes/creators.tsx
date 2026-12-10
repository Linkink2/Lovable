import { createFileRoute } from "@tanstack/react-router";

import { CreatorAvatar } from "@/components/creator-avatar";
import { Page, PageHeading } from "@/components/page";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { creators, type Creator } from "@/lib/data";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/creators")({
  head: () =>
    pageHead(
      "Creators",
      "An A–Z directory of every independent maker selling on Maker Row.",
    ),
  component: CreatorsPage,
});

const groups = new Map<string, Creator[]>();
for (const creator of [...creators].sort((a, b) => a.name.localeCompare(b.name))) {
  const letter = creator.name.charAt(0).toUpperCase();
  groups.set(letter, [...(groups.get(letter) ?? []), creator]);
}
const letters = [...groups.keys()];

function CreatorsPage() {
  return (
    <Page>
      <PageHeading
        title="Creators"
        subtitle={`${creators.length} independent makers, listed A to Z.`}
      />
      <Accordion type="multiple" defaultValue={["B"]} className="mt-8 border-t">
        {letters.map((letter) => (
          <AccordionItem key={letter} value={letter}>
            <AccordionTrigger className="cursor-pointer py-5 text-2xl font-semibold hover:no-underline [&>svg]:size-6">
              <span className="flex items-baseline gap-3">
                {letter}
                <span className="text-sm font-normal text-muted-foreground">
                  {groups.get(letter)?.length ?? 0}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-3 gap-x-4 gap-y-6 pb-4 pt-2 sm:grid-cols-5 lg:grid-cols-7 lg:gap-x-8">
                {(groups.get(letter) ?? []).map((c) => (
                  <CreatorAvatar key={c.id} creator={c} />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Page>
  );
}
