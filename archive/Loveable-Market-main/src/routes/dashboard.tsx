import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Page, PageHeading } from "@/components/page";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories, getCategory, money } from "@/lib/data";
import { getLocalMediaLibrary, type LocalMediaAsset } from "@/lib/local-media";
import { pageHead } from "@/lib/seo";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/dashboard")({
  head: () =>
    pageHead("Seller dashboard", "Your storefront at a glance: sales, orders and listings."),
  component: DashboardPage,
});

// Sample figures for the storefront overview.
const stats = [
  { label: "Revenue (30 days)", value: "$4,280", note: "+12% on last month" },
  { label: "Orders", value: "86", note: "+9 this week" },
  { label: "Store visits", value: "3,912", note: "+18% on last month" },
  { label: "Conversion", value: "2.2%", note: "Steady" },
];
const week = [
  { day: "Mon", sales: 120 },
  { day: "Tue", sales: 210 },
  { day: "Wed", sales: 95 },
  { day: "Thu", sales: 260 },
  { day: "Fri", sales: 180 },
  { day: "Sat", sales: 340 },
  { day: "Sun", sales: 230 },
];
const peak = Math.max(...week.map((d) => d.sales));
const sampleListings = [
  { id: "s1", title: "Stoneware Planter", price: 58, category: "home-ceramics", sold: 31 },
  { id: "s2", title: "Linen Apron", price: 72, category: "apparel", sold: 24 },
  { id: "s3", title: "Brass Key Loop", price: 28, category: "accessories", sold: 31 },
];

function DashboardPage() {
  const { listings, addListing } = useStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(categories[0]?.slug ?? "");
  const [mediaId, setMediaId] = useState("none");
  const [mediaAssets, setMediaAssets] = useState<LocalMediaAsset[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const loadMedia = async () => {
      try {
        const assets = await getLocalMediaLibrary().list();
        if (active) {
          setMediaAssets(
            assets.filter((asset) => asset.type.startsWith("image/")),
          );
        }
      } catch (error) {
        console.error(error);
        toast.error(
          error instanceof Error ? error.message : "Could not load saved media.",
        );
      }
    };
    void loadMedia();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    const mediaIds = [
      ...new Set(
        listings.flatMap((listing) =>
          listing.mediaId ? [listing.mediaId] : [],
        ),
      ),
    ];
    Promise.all(
      mediaIds.map(async (id) => {
        const asset = await getLocalMediaLibrary().get(id);
        return asset
          ? ([id, URL.createObjectURL(asset.blob)] as const)
          : null;
      }),
    )
      .then((entries) => {
        if (!active) {
          entries.forEach((entry) => {
            if (entry) URL.revokeObjectURL(entry[1]);
          });
          return;
        }
        const previews: Record<string, string> = {};
        entries.forEach((entry) => {
          if (!entry) return;
          previews[entry[0]] = entry[1];
          urls.push(entry[1]);
        });
        setMediaPreviews(previews);
      })
      .catch((error: unknown) => {
        console.error(error);
        toast.error(
          error instanceof Error ? error.message : "Could not load listing images.",
        );
      });
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [listings]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(price);
    if (!title.trim() || !Number.isFinite(amount) || amount <= 0) return;
    const selectedMedia = mediaAssets.find((asset) => asset.id === mediaId);
    addListing({
      title: title.trim(),
      price: amount,
      category,
      ...(selectedMedia ? { mediaId: selectedMedia.id } : {}),
    });
    toast.success(
      `${title.trim()} added to your listings${
        selectedMedia ? " with its saved image" : ""
      }`,
    );
    setTitle("");
    setPrice("");
    setMediaId("none");
    setOpen(false);
  };

  const rows = [
    ...listings.map((l) => ({ ...l, sold: 0, isNew: true })),
    ...sampleListings.map((l) => ({ ...l, mediaId: "", isNew: false })),
  ];

  return (
    <Page>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeading title="Seller dashboard" subtitle="Your storefront at a glance." />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus /> Add Product
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={submit}>
              <DialogHeader>
                <DialogTitle>Add a product</DialogTitle>
                <DialogDescription>
                  It will appear at the top of your listings. Attach an image
                  saved from the Editor.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-5">
                <div className="grid gap-2">
                  <Label htmlFor="listing-title">Product name</Label>
                  <Input
                    id="listing-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    maxLength={80}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="listing-price">Price (USD)</Label>
                  <Input
                    id="listing-price"
                    type="number"
                    min="1"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="listing-category">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="listing-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.slug} value={c.slug}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="listing-image">Listing image</Label>
                  <Select value={mediaId} onValueChange={setMediaId}>
                    <SelectTrigger id="listing-image">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No saved image</SelectItem>
                      {mediaAssets.map((asset) => (
                        <SelectItem key={asset.id} value={asset.id}>
                          {asset.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {mediaAssets.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      Save an image in the{" "}
                      <a className="underline" href="/editor/index.html">
                        Editor
                      </a>{" "}
                      first.
                    </p>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save product</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-md border p-5">
            <dt className="text-xs text-muted-foreground">{s.label}</dt>
            <dd className="mt-2 text-2xl font-semibold tracking-tight">
              {s.value}
            </dd>
            <dd className="mt-1 text-xs text-muted-foreground">{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <section className="rounded-md border p-5">
          <h2 className="text-sm font-semibold">Sales this week</h2>
          <div className="mt-6 flex h-44 items-end gap-3">
            {week.map((d) => (
              <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[11px] tabular-nums text-muted-foreground">${d.sales}</span>
                <div
                  className="w-full rounded-sm bg-primary"
                  style={{ height: `${(d.sales / peak) * 100}%` }}
                />
                <span className="text-xs text-muted-foreground">{d.day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border p-5">
          <h2 className="text-sm font-semibold">Your listings</h2>
          <ul className="mt-3 divide-y">
            {rows.map((l) => (
              <li
                key={l.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {l.mediaId && mediaPreviews[l.mediaId] && (
                    <img
                      src={mediaPreviews[l.mediaId]}
                      alt=""
                      className="size-12 shrink-0 rounded-sm object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {l.title}
                      {l.isNew && (
                        <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          New
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getCategory(l.category)?.name ?? "Uncategorised"} ·{" "}
                      {l.sold} sold
                    </p>
                  </div>
                </div>
                <p className="font-semibold">{money(l.price)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Page>
  );
}
