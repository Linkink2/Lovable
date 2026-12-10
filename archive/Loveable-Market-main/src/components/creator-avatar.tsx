import { Link } from "@tanstack/react-router";

import type { Creator } from "@/lib/data";

export function CreatorAvatar({ creator }: { creator: Creator }) {
  return (
    <Link
      to="/creator/$id"
      params={{ id: creator.id }}
      className="group flex flex-col items-center gap-2 rounded-md p-1 text-center focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="block aspect-square w-full overflow-hidden rounded-full border bg-muted">
        <img
          src={creator.avatar}
          alt=""
          width={320}
          height={320}
          loading="lazy"
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </span>
      <span className="w-full truncate text-xs font-medium sm:text-sm">{creator.name}</span>
    </Link>
  );
}
