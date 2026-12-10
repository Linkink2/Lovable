import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const columnClasses = {
  products:
    "auto-cols-[calc((100%_-_1rem)/2)] sm:auto-cols-[calc((100%_-_2rem)/3)] lg:auto-cols-[calc((100%_-_5rem)/6)]",
  creators:
    "auto-cols-[calc((100%_-_2rem)/3)] sm:auto-cols-[calc((100%_-_4rem)/5)] lg:auto-cols-[calc((100%_-_7rem)/8)]",
};

export function PagedRow({
  title,
  columns,
  items,
}: {
  title: string;
  columns: keyof typeof columnClasses;
  items: { key: string; node: ReactNode }[];
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const page = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    // One full page plus the gap between pages.
    el.scrollBy({ left: direction * (el.clientWidth + 16), behavior: "smooth" });
  };

  const arrow =
    "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-background disabled:hover:text-foreground";

  return (
    <section aria-label={title} className="py-8">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div
        ref={scroller}
        onScroll={update}
        className={cn(
          "no-scrollbar -mx-1 mt-4 grid snap-x snap-mandatory grid-flow-col gap-4 overflow-x-auto scroll-smooth px-1 py-1",
          columnClasses[columns],
        )}
      >
        {items.map((item) => (
          <div key={item.key} className="min-w-0 snap-start">
            {item.node}
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          className={arrow}
          onClick={() => page(-1)}
          disabled={!canPrev}
          aria-label={`Previous ${title}`}
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          className={arrow}
          onClick={() => page(1)}
          disabled={!canNext}
          aria-label={`Next ${title}`}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </section>
  );
}
