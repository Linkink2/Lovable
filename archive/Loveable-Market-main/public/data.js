const assetIds = {
  "av-01": "2df5246a-8ce5-43a1-b14c-2efd3b4c27ce",
  "av-02": "96d49c0d-24b9-41fb-ae1c-9d5728f7c586",
  "av-03": "108fad09-afd9-43ae-9536-27bf9c2f8218",
  "av-04": "5a602175-31a5-491f-9fa8-23768971bcc7",
  "av-05": "6d27dc9a-a668-4af1-a949-ab46ac94dbca",
  "av-06": "85a2f186-6e5c-4184-a97f-345cd2eca146",
  "av-07": "26729deb-743b-4286-ad4f-bf9ac37b5609",
  "av-08": "b460f64f-e037-4dd4-8132-097c164a6a05",
  "av-09": "69f81bb6-2a00-4629-b375-666fa03ae984",
  "av-10": "dffc4ce2-0227-48f6-bde3-51e51d163b47",
  "av-11": "5481d553-c3bd-4ad2-8479-5b1779fea8eb",
  "av-12": "630da706-9655-4b44-a97b-0b32e25aea5a",
  "av-13": "c4cb1e7b-77f4-4eec-b1c7-4d22810ab829",
  "av-14": "72ccbb1e-f280-4cc6-8a51-377734c27aec",
  "av-15": "f6cce664-1961-4659-b248-e025638fdcee",
  "av-16": "bfc0166e-a675-46db-b870-00f939084c9c",
  "av-17": "f572ab2e-824e-4998-af3c-b469cc02cd38",
  "av-18": "ca1fe182-0031-412e-8cec-9f92fae11ccd",
  "av-19": "fbacf435-664f-4ebf-a7eb-02f250263a35",
  "av-20": "7ff88950-f009-4f82-9405-4bd2f1ea4c63",
  "av-21": "69cd5496-9ebb-4fe7-b1c4-765c63b88a0a",
  "av-22": "701df474-d922-43af-84cf-a51450947525",
  "av-23": "db22495b-8f15-4f00-8dfd-ec69fbbb7bcb",
  "av-24": "17c676f7-1098-445f-88db-9f207227f619",
  "av-25": "13b74e53-25db-4a79-b132-d974c79f7691",
  "av-26": "71652890-db71-4bc1-970d-c9455b5ed2cc",
  "av-27": "097e2e96-28a9-4bc4-80f6-27f0ff8c0a15",
  "av-28": "8eb66488-2143-4eeb-95a9-a022f70179ae",
  "av-29": "c407aba5-ac64-46c4-95a7-43fe803ca27f",
  "av-30": "98faa58d-0b84-4839-806a-5ffff1229004",
  "av-31": "dcdbad09-a80c-4d40-be2c-e585a213a5ff",
  "av-32": "47b5ee39-ac8b-47c0-b2d4-d1a549f38389",
  "av-33": "fa3215bc-026c-4f81-ae2a-b7ef6dbf63d7",
  "av-34": "03b5b386-f84e-419a-993c-a300c91d4760",
  "av-35": "4f789021-f521-42f5-b11c-94bee3d7d61c",
  "av-36": "a2f054ae-2ce8-49bd-8607-522aeca3c288",
  "av-37": "7ea78c01-4ed3-4aaf-8a62-2a6921f9091a",
  "av-38": "4a282645-33f6-4707-b678-0c1e115433dc",
  "av-39": "31ba967d-8386-4967-8637-86a788f84683",
  "av-40": "93168671-c4fe-4c11-a78e-2a18a79415e0",
  "av-41": "6c51912b-df1d-4099-b070-7827da8f9528",
  "av-42": "643deeca-548a-4dd8-bedf-517f66857683",
  "av-43": "3cd7846e-1e85-47c4-af85-5682bb33226c",
  "av-44": "53ab6288-7f8b-4b92-9a1d-506aadd1154d",
  "av-45": "67739cf7-e2d7-4e6c-9735-cff8b9e04891",
  "c-accessories": "5e295423-c61c-479e-98ca-cbc735bf1290",
  "c-apparel": "79869e02-6b4a-4566-aff3-6605c8319212",
  "c-art": "3fd8f0c2-ccc4-4082-b116-b9a278f6eec6",
  "c-home": "aeb1b2b3-d130-4f0b-bd8b-df5dd746dfb5",
  "p-beanie": "703cce5d-289a-4c47-88b0-6b3d2b1fd098",
  "p-bowls": "60ce8d46-cc03-469a-bc3f-153ff646cf6e",
  "p-candle": "44fb74b0-b38a-4e8f-803a-00318641cb74",
  "p-cardholder": "be1d7957-a1e0-4509-80be-eac49ff46890",
  "p-jacket": "a8032c9c-31a3-4a71-9871-0cb07b54b715",
  "p-mug": "92171354-e15b-4818-bca8-ac11a91b848b",
  "p-print-arch": "bfbd3934-e62e-4d18-829d-fc0bb585cf88",
  "p-print-geo": "b01f2ab1-69c2-48ca-ad04-1c84a0e7d1e0",
  "p-print-grain": "f5ecf73d-f804-4e0b-b43a-bd40b1e418a9",
  "p-print-line": "14757903-72d5-475c-aca7-093b0c5b6507",
  "p-ring": "d632fc6d-e57c-4d62-911f-0a2163afb70b",
  "p-sweat": "e100e169-1fd3-4261-8c68-0111452bac27",
  "p-tee": "fcaac468-567a-49a2-a1f7-a05aec8c1d19",
  "p-tote": "11e2573a-4f8d-4acc-bcef-fb34d8366d08",
  "p-trousers": "f53a5812-bf10-4c00-a9a9-60c1821c9274",
  "p-vase": "ed060e4f-0132-44fe-b267-632aaa8f70fa",
};

const assetOrigin = "https://50b2dcb4-3b04-408d-97a6-b2c3a4de3a42.lovableproject.com";
const imageUrl = (name) => `${assetOrigin}/__l5e/assets-v1/${assetIds[name]}/${name}.webp`;

export const categories = [
  { slug: "apparel", name: "Apparel", blurb: "Small-batch clothing", image: imageUrl("c-apparel") },
  { slug: "digital-art", name: "Digital Art", blurb: "Prints and editions", image: imageUrl("c-art") },
  { slug: "home-ceramics", name: "Home & Ceramics", blurb: "Objects for the table", image: imageUrl("c-home") },
  { slug: "accessories", name: "Accessories", blurb: "Everyday carry", image: imageUrl("c-accessories") },
];

const creatorRows = [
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

const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const creators = creatorRows.map(([name, number, craft, location, specialty]) => {
  const firstName = name.split(" ")[0];
  return {
    id: slugify(name),
    name,
    avatar: imageUrl(`av-${String(number).padStart(2, "0")}`),
    craft,
    location,
    specialty,
    bio: `${firstName} makes ${specialty} from a small studio in ${location}. Everything is produced in short runs and shipped directly by the maker.`,
    followers: 800 + ((number * 397) % 9000),
  };
});

const sizes = ["S", "M", "L", "XL"];
const paper = ["A4", "A3", "A2"];
const productRows = [
  ["heavyweight-tee", "Heavyweight Tee", 48, "apparel", "bodhi-raines", "p-tee", "A dense 280gsm cotton tee with a tight ribbed collar and a boxy, slightly cropped fit. Washed once so it won't shrink on you.", "Size", sizes, "2026-11-02"],
  ["canvas-chore-jacket", "Canvas Chore Jacket", 165, "apparel", "anton-vesely", "p-jacket", "Three patch pockets, corozo buttons and undyed cotton canvas that softens and marks with wear. Cut roomy for layering.", "Size", sizes, "2026-12-01"],
  ["loopback-crewneck", "Loopback Crewneck", 92, "apparel", "bonnie-achebe", "p-sweat", "Heather grey loopback jersey with flatlock seams and a relaxed shoulder. Midweight enough to wear year-round.", "Size", sizes, "2026-10-18"],
  ["pleated-wide-trousers", "Pleated Wide Trousers", 138, "apparel", "hana-sato", "p-trousers", "Double-pleated trousers in a matte black wool blend with a high rise and a wide, straight leg.", "Size", sizes, "2026-12-05"],
  ["arcs-no-4", "Arcs No. 4", 60, "digital-art", "bianca-ferri", "p-print-geo", "Circles and arcs in solid black on warm white. Giclée printed on 230gsm cotton paper. Frame not included.", "Paper size", paper, "2026-11-20"],
  ["one-line-portrait", "One Line Portrait", 45, "digital-art", "cleo-marchetti", "p-print-line", "A face drawn without lifting the pen, printed in deep black ink on smooth white stock. Frame not included.", "Paper size", paper, "2026-09-30"],
  ["soft-eclipse", "Soft Eclipse", 70, "digital-art", "akira-mori", "p-print-grain", "A grainy sphere dissolving into pale grey. Printed with pigment inks that keep the grain crisp up close. Frame not included.", "Paper size", paper, "2026-12-07"],
  ["stairwell", "Stairwell", 85, "digital-art", "hugo-leblanc", "p-print-arch", "Hard light on poured concrete, photographed on medium format film and printed on baryta paper. Frame not included.", "Paper size", paper, "2026-10-05"],
  ["speckled-mug", "Speckled Mug", 34, "home-ceramics", "greta-holm", "p-mug", "Wheel-thrown stoneware with an iron-speckled oat glaze and a raw base. Holds a generous 350ml and is dishwasher safe.", "Set", ["Single", "Pair"], "2026-11-11"],
  ["moon-vase", "Moon Vase", 120, "home-ceramics", "chidi-eze", "p-vase", "A round-bellied vase in matte black stoneware, glazed inside so it holds water. Branch not included.", "Size", ["Small", "Large"], "2026-12-03"],
  ["nesting-bowls", "Nesting Bowls", 78, "home-ceramics", "guo-lin", "p-bowls", "Three porcelain bowls with a soft white glaze and slightly uneven rims, sized to stack inside one another.", "Set", ["Set of 3"], "2026-09-14"],
  ["concrete-candle", "Concrete Candle", 42, "home-ceramics", "bruno-castell", "p-candle", "Soy wax poured into a hand-cast concrete vessel. Burns for around 45 hours; the vessel makes a good planter afterwards.", "Scent", ["Cedar", "Fig leaf", "Unscented"], "2026-11-27"],
  ["canvas-tote", "Canvas Tote", 56, "accessories", "amara-okafor", "p-tote", "Heavy 18oz black canvas with reinforced handles and a flat base. Fits a laptop, a jumper and lunch.", "Size", ["One size"], "2026-10-26"],
  ["card-holder", "Card Holder", 64, "accessories", "basil-whitcombe", "p-cardholder", "Four card slots and a centre pocket in black vegetable-tanned leather, saddle-stitched by hand.", "Finish", ["Plain", "Initials stamped"], "2026-11-15"],
  ["signet-ring", "Signet Ring", 145, "accessories", "farah-nasser", "p-ring", "A cushion-faced signet in solid sterling silver, cast and polished by hand. Left blank on purpose.", "Ring size", ["6", "7", "8", "9", "10"], "2026-12-08"],
  ["merino-beanie", "Merino Beanie", 52, "accessories", "birgit-aalto", "p-beanie", "Chunky rib knit in undyed charcoal merino with a deep turn-up. Warm without the itch.", "Size", ["One size"], "2026-11-30"],
];

export const products = productRows.map(([id, title, price, category, creatorId, image, description, variantLabel, variants, added]) => ({
  id,
  title,
  price,
  category,
  creatorId,
  image: imageUrl(image),
  description,
  variantLabel,
  variants,
  added,
}));

export const trendingIds = [
  "speckled-mug", "heavyweight-tee", "arcs-no-4", "signet-ring",
  "canvas-chore-jacket", "moon-vase", "canvas-tote", "soft-eclipse",
  "merino-beanie", "loopback-crewneck", "concrete-candle", "one-line-portrait",
  "card-holder", "pleated-wide-trousers", "nesting-bowls", "stairwell",
];
export const getProduct = (id) => products.find((product) => product.id === id);
export const getCreator = (id) => creators.find((creator) => creator.id === id);
export const getCategory = (slug) => categories.find((category) => category.slug === slug);
export const trendingProducts = trendingIds.map(getProduct).filter(Boolean);
export const newestProducts = [...products].sort((a, b) => b.added.localeCompare(a.added));
export const featuredCreators = trendingProducts.map((product) => getCreator(product.creatorId)).filter(Boolean);
export const money = (amount) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount).replace(/\.00$/, "");
export const productsByCreator = (creatorId) => products.filter((product) => product.creatorId === creatorId);

export function searchAll(query) {
  const term = query.trim().toLowerCase();
  if (!term) return { products: [], creators: [] };
  return {
    products: products.filter((product) => {
      const creator = getCreator(product.creatorId)?.name ?? "";
      const category = getCategory(product.category)?.name ?? "";
      return `${product.title} ${creator} ${category} ${product.description}`.toLowerCase().includes(term);
    }),
    creators: creators.filter((creator) =>
      `${creator.name} ${creator.specialty} ${creator.location}`.toLowerCase().includes(term),
    ),
  };
}
