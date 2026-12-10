// Shared sample catalogue: categories, creators and products.
type Pointer = { url: string };

const assets = import.meta.glob<Pointer>("../assets/*.asset.json", {
  eager: true,
  import: "default",
});

function img(name: string): string {
  const asset = assets[`../assets/${name}.webp.asset.json`];
  if (!asset) throw new Error(`Missing image asset: ${name}`);
  return asset.url;
}

export type Category = { slug: string; name: string; blurb: string; image: string };
export type Creator = {
  id: string;
  name: string;
  avatar: string;
  craft: string;
  location: string;
  specialty: string;
  bio: string;
  followers: number;
};
export type Product = {
  id: string;
  title: string;
  price: number;
  category: string;
  creatorId: string;
  image: string;
  description: string;
  variantLabel: string;
  variants: string[];
  added: string;
};

export const categories: Category[] = [
  { slug: "apparel", name: "Apparel", blurb: "Small-batch clothing", image: img("c-apparel") },
  { slug: "digital-art", name: "Digital Art", blurb: "Prints and editions", image: img("c-art") },
  {
    slug: "home-ceramics",
    name: "Home & Ceramics",
    blurb: "Objects for the table",
    image: img("c-home"),
  },
  {
    slug: "accessories",
    name: "Accessories",
    blurb: "Everyday carry",
    image: img("c-accessories"),
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// name, portrait number, craft, city, specialty
const creatorRows: [string, number, string, string, string][] = [
  ["Ada Lindqvist", 15, "home-ceramics", "Malmö", "wheel-thrown tableware"],
  ["Akira Mori", 13, "digital-art", "Osaka", "grain-heavy gradient prints"],
  ["Amara Okafor", 1, "accessories", "Lagos", "waxed canvas bags"],
  ["Anton Vesely", 2, "apparel", "Prague", "workwear jackets"],
  ["Balraj Sandhu", 23, "accessories", "Leicester", "hand-stitched leather belts"],
  ["Bao Tran", 21, "digital-art", "Hanoi", "risograph-style botanicals"],
  ["Basil Whitcombe", 8, "accessories", "Bristol", "vegetable-tanned leather goods"],
  ["Beatriz Solano", 32, "home-ceramics", "Valencia", "glazed serving plates"],
  ["Bela Kovacs", 31, "digital-art", "Budapest", "typographic posters"],
  ["Benedikt Haas", 26, "home-ceramics", "Graz", "turned wooden bowls"],
  ["Bianca Ferri", 25, "digital-art", "Milan", "bold geometric prints"],
  ["Birgit Aalto", 20, "accessories", "Tampere", "merino knit hats"],
  ["Blaise Mercier", 16, "apparel", "Marseille", "screen-printed tees"],
  ["Bodhi Raines", 10, "apparel", "Portland", "heavyweight cotton basics"],
  ["Bonnie Achebe", 11, "apparel", "Accra", "loopback sweatshirts"],
  ["Boris Lenk", 24, "home-ceramics", "Leipzig", "cast concrete planters"],
  ["Brielle Santos", 35, "accessories", "Lisbon", "recycled silver earrings"],
  ["Bruno Castell", 12, "home-ceramics", "Girona", "hand-poured candles"],
  ["Calla Romero", 9, "apparel", "Oaxaca", "naturally dyed linen shirts"],
  ["Chidi Eze", 6, "home-ceramics", "Enugu", "sculptural vases"],
  ["Cleo Marchetti", 33, "digital-art", "Bologna", "single-line portraits"],
  ["Cora Nyberg", 44, "accessories", "Bergen", "woven scarves"],
  ["Dara Singh", 7, "digital-art", "Jaipur", "block-print inspired patterns"],
  ["Dmitri Volkov", 43, "home-ceramics", "Tbilisi", "forged steel hooks"],
  ["Dune Halloran", 36, "apparel", "Galway", "boxy overshirts"],
  ["Elio Brandt", 18, "digital-art", "Hamburg", "collage editions"],
  ["Esme Farrow", 22, "home-ceramics", "Falmouth", "stoneware planters"],
  ["Farah Nasser", 14, "accessories", "Amman", "sterling silver rings"],
  ["Felix Odum", 45, "apparel", "Atlanta", "garment-dyed shorts"],
  ["Greta Holm", 5, "home-ceramics", "Aarhus", "speckled stoneware mugs"],
  ["Guo Lin", 17, "home-ceramics", "Jingdezhen", "porcelain nesting bowls"],
  ["Hana Sato", 3, "apparel", "Kyoto", "pleated trousers"],
  ["Hugo Leblanc", 34, "digital-art", "Lyon", "architectural photographs"],
  ["Jonas Weir", 40, "digital-art", "Glasgow", "ink landscapes"],
  ["Juno Abara", 27, "accessories", "Nairobi", "beaded eyewear chains"],
  ["Kaori Ishii", 30, "home-ceramics", "Fukuoka", "ash-glazed tea cups"],
  ["Kirra Dale", 29, "apparel", "Melbourne", "patchwork denim"],
  ["Leona Voss", 39, "accessories", "Rotterdam", "acetate hair clips"],
  ["Luca Bianchi", 4, "apparel", "Turin", "knit polos"],
  ["Mika Tanabe", 41, "home-ceramics", "Sapporo", "linen table cloths"],
  ["Milo Adeyemi", 19, "digital-art", "London", "album-cover style prints"],
  ["Noor Haddad", 28, "digital-art", "Beirut", "calligraphic abstracts"],
  ["Odile Granger", 38, "home-ceramics", "Nantes", "hand-blown glassware"],
  ["Rosa Delacroix", 37, "apparel", "Montréal", "quilted vests"],
  ["Selma Kihl", 42, "accessories", "Uppsala", "hand-bound notebooks"],
];

export const creators: Creator[] = creatorRows.map(([name, n, craft, location, specialty]) => {
  const first = name.split(" ")[0] ?? name;
  return {
    id: slugify(name),
    name,
    avatar: img(`av-${String(n).padStart(2, "0")}`),
    craft,
    location,
    specialty,
    bio: `${first} makes ${specialty} from a small studio in ${location}. Everything is produced in short runs and shipped directly by the maker.`,
    followers: 800 + ((n * 397) % 9000),
  };
});

export const getCreator = (id: string) => creators.find((c) => c.id === id);

const sizes = ["S", "M", "L", "XL"];
const paper = ["A4", "A3", "A2"];

export const products: Product[] = [
  {
    id: "heavyweight-tee",
    title: "Heavyweight Tee",
    price: 48,
    category: "apparel",
    creatorId: "bodhi-raines",
    image: img("p-tee"),
    description:
      "A dense 280gsm cotton tee with a tight ribbed collar and a boxy, slightly cropped fit. Washed once so it won't shrink on you.",
    variantLabel: "Size",
    variants: sizes,
    added: "2026-11-02",
  },
  {
    id: "canvas-chore-jacket",
    title: "Canvas Chore Jacket",
    price: 165,
    category: "apparel",
    creatorId: "anton-vesely",
    image: img("p-jacket"),
    description:
      "Three patch pockets, corozo buttons and undyed cotton canvas that softens and marks with wear. Cut roomy for layering.",
    variantLabel: "Size",
    variants: sizes,
    added: "2026-12-01",
  },
  {
    id: "loopback-crewneck",
    title: "Loopback Crewneck",
    price: 92,
    category: "apparel",
    creatorId: "bonnie-achebe",
    image: img("p-sweat"),
    description:
      "Heather grey loopback jersey with flatlock seams and a relaxed shoulder. Midweight enough to wear year-round.",
    variantLabel: "Size",
    variants: sizes,
    added: "2026-10-18",
  },
  {
    id: "pleated-wide-trousers",
    title: "Pleated Wide Trousers",
    price: 138,
    category: "apparel",
    creatorId: "hana-sato",
    image: img("p-trousers"),
    description:
      "Double-pleated trousers in a matte black wool blend with a high rise and a wide, straight leg.",
    variantLabel: "Size",
    variants: sizes,
    added: "2026-12-05",
  },
  {
    id: "arcs-no-4",
    title: "Arcs No. 4",
    price: 60,
    category: "digital-art",
    creatorId: "bianca-ferri",
    image: img("p-print-geo"),
    description:
      "Circles and arcs in solid black on warm white. Giclée printed on 230gsm cotton paper. Frame not included.",
    variantLabel: "Paper size",
    variants: paper,
    added: "2026-11-20",
  },
  {
    id: "one-line-portrait",
    title: "One Line Portrait",
    price: 45,
    category: "digital-art",
    creatorId: "cleo-marchetti",
    image: img("p-print-line"),
    description:
      "A face drawn without lifting the pen, printed in deep black ink on smooth white stock. Frame not included.",
    variantLabel: "Paper size",
    variants: paper,
    added: "2026-09-30",
  },
  {
    id: "soft-eclipse",
    title: "Soft Eclipse",
    price: 70,
    category: "digital-art",
    creatorId: "akira-mori",
    image: img("p-print-grain"),
    description:
      "A grainy sphere dissolving into pale grey. Printed with pigment inks that keep the grain crisp up close. Frame not included.",
    variantLabel: "Paper size",
    variants: paper,
    added: "2026-12-07",
  },
  {
    id: "stairwell",
    title: "Stairwell",
    price: 85,
    category: "digital-art",
    creatorId: "hugo-leblanc",
    image: img("p-print-arch"),
    description:
      "Hard light on poured concrete, photographed on medium format film and printed on baryta paper. Frame not included.",
    variantLabel: "Paper size",
    variants: paper,
    added: "2026-10-05",
  },
  {
    id: "speckled-mug",
    title: "Speckled Mug",
    price: 34,
    category: "home-ceramics",
    creatorId: "greta-holm",
    image: img("p-mug"),
    description:
      "Wheel-thrown stoneware with an iron-speckled oat glaze and a raw base. Holds a generous 350ml and is dishwasher safe.",
    variantLabel: "Set",
    variants: ["Single", "Pair"],
    added: "2026-11-11",
  },
  {
    id: "moon-vase",
    title: "Moon Vase",
    price: 120,
    category: "home-ceramics",
    creatorId: "chidi-eze",
    image: img("p-vase"),
    description:
      "A round-bellied vase in matte black stoneware, glazed inside so it holds water. Branch not included.",
    variantLabel: "Size",
    variants: ["Small", "Large"],
    added: "2026-12-03",
  },
  {
    id: "nesting-bowls",
    title: "Nesting Bowls",
    price: 78,
    category: "home-ceramics",
    creatorId: "guo-lin",
    image: img("p-bowls"),
    description:
      "Three porcelain bowls with a soft white glaze and slightly uneven rims, sized to stack inside one another.",
    variantLabel: "Set",
    variants: ["Set of 3"],
    added: "2026-09-14",
  },
  {
    id: "concrete-candle",
    title: "Concrete Candle",
    price: 42,
    category: "home-ceramics",
    creatorId: "bruno-castell",
    image: img("p-candle"),
    description:
      "Soy wax poured into a hand-cast concrete vessel. Burns for around 45 hours; the vessel makes a good planter afterwards.",
    variantLabel: "Scent",
    variants: ["Cedar", "Fig leaf", "Unscented"],
    added: "2026-11-27",
  },
  {
    id: "canvas-tote",
    title: "Canvas Tote",
    price: 56,
    category: "accessories",
    creatorId: "amara-okafor",
    image: img("p-tote"),
    description:
      "Heavy 18oz black canvas with reinforced handles and a flat base. Fits a laptop, a jumper and lunch.",
    variantLabel: "Size",
    variants: ["One size"],
    added: "2026-10-26",
  },
  {
    id: "card-holder",
    title: "Card Holder",
    price: 64,
    category: "accessories",
    creatorId: "basil-whitcombe",
    image: img("p-cardholder"),
    description:
      "Four card slots and a centre pocket in black vegetable-tanned leather, saddle-stitched by hand.",
    variantLabel: "Finish",
    variants: ["Plain", "Initials stamped"],
    added: "2026-11-15",
  },
  {
    id: "signet-ring",
    title: "Signet Ring",
    price: 145,
    category: "accessories",
    creatorId: "farah-nasser",
    image: img("p-ring"),
    description:
      "A cushion-faced signet in solid sterling silver, cast and polished by hand. Left blank on purpose.",
    variantLabel: "Ring size",
    variants: ["6", "7", "8", "9", "10"],
    added: "2026-12-08",
  },
  {
    id: "merino-beanie",
    title: "Merino Beanie",
    price: 52,
    category: "accessories",
    creatorId: "birgit-aalto",
    image: img("p-beanie"),
    description:
      "Chunky rib knit in undyed charcoal merino with a deep turn-up. Warm without the itch.",
    variantLabel: "Size",
    variants: ["One size"],
    added: "2026-11-30",
  },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const priceOf = (id: string) => getProduct(id)?.price;
export const productsByCreator = (creatorId: string) =>
  products.filter((p) => p.creatorId === creatorId);

const trendingOrder = [
  "speckled-mug",
  "heavyweight-tee",
  "arcs-no-4",
  "signet-ring",
  "canvas-chore-jacket",
  "moon-vase",
  "canvas-tote",
  "soft-eclipse",
  "merino-beanie",
  "loopback-crewneck",
  "concrete-candle",
  "one-line-portrait",
  "card-holder",
  "pleated-wide-trousers",
  "nesting-bowls",
  "stairwell",
];

export const trendingProducts: Product[] = trendingOrder.flatMap((id) => {
  const p = getProduct(id);
  return p ? [p] : [];
});

export const newestProducts: Product[] = [...products].sort((a, b) =>
  b.added.localeCompare(a.added),
);

/** Creators with something listed, in trending order. */
export const featuredCreators: Creator[] = trendingProducts.flatMap((p) => {
  const c = getCreator(p.creatorId);
  return c ? [c] : [];
});

export function searchAll(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return { products: [] as Product[], creators: [] as Creator[] };
  return {
    products: products.filter((p) => {
      const creator = getCreator(p.creatorId)?.name ?? "";
      const category = getCategory(p.category)?.name ?? "";
      return `${p.title} ${creator} ${category} ${p.description}`.toLowerCase().includes(q);
    }),
    creators: creators.filter((c) =>
      `${c.name} ${c.specialty} ${c.location}`.toLowerCase().includes(q),
    ),
  };
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = (n: number) => usd.format(n).replace(/\.00$/, "");

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
