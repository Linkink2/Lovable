import "./media-library.js";

import {
  categories,
  creators,
  featuredCreators,
  getCategory,
  getCreator,
  getProduct,
  money,
  newestProducts,
  products,
  productsByCreator,
  searchAll,
  trendingProducts,
} from "./data.js";

const main = document.querySelector("#page-content");
const state = {
  cart: [],
  orders: [{
    id: "MR-20418",
    date: "2026-11-18",
    lines: [
      { productId: "speckled-mug", variant: "Pair", qty: 1 },
      { productId: "one-line-portrait", variant: "A3", qty: 1 },
    ],
    total: 79,
  }],
  followed: ["greta-holm", "bianca-ferri"],
  listings: [],
  likes: [],
  selectedVariants: {},
  cartOpen: false,
};

const sampleListings = [
  { id: "s1", title: "Stoneware Planter", price: 58, category: "home-ceramics", sold: 31 },
  { id: "s2", title: "Linen Apron", price: 72, category: "apparel", sold: 24 },
  { id: "s3", title: "Brass Key Loop", price: 28, category: "accessories", sold: 31 },
];

const feed = [
  { id: "f1", creatorId: "greta-holm", productId: "speckled-mug", when: "2 hours ago", text: "Kiln opened this morning. Forty mugs out, three cracked, the rest are the best speckle I've had all year.", likes: 214 },
  { id: "f2", creatorId: "bianca-ferri", productId: "arcs-no-4", when: "Yesterday", text: "Arcs No. 4 is back from the printer. The A2 size finally does the black justice.", likes: 167 },
  { id: "f3", creatorId: "anton-vesely", productId: "canvas-chore-jacket", when: "2 days ago", text: "Cut the last of the ecru canvas today. Twelve jackets in this run, then it's a new cloth.", likes: 342 },
  { id: "f4", creatorId: "farah-nasser", productId: "signet-ring", when: "4 days ago", text: "Polishing day. Every ring gets about twenty minutes on the wheel before it leaves the bench.", likes: 98 },
];

const collections = [
  { title: "The monochrome wardrobe", note: "Black, grey and ecru pieces that all work together.", ids: ["heavyweight-tee", "pleated-wide-trousers", "loopback-crewneck", "merino-beanie"] },
  { title: "Slow mornings", note: "For the first coffee and a quiet table.", ids: ["speckled-mug", "nesting-bowls", "concrete-candle", "moon-vase"] },
  { title: "Wall space", note: "Four prints that sit well side by side.", ids: ["arcs-no-4", "soft-eclipse", "one-line-portrait", "stairwell"] },
];

const priceBands = [
  { value: "any", label: "Any price", test: () => true },
  { value: "under-50", label: "Under $50", test: (price) => price < 50 },
  { value: "50-100", label: "$50 to $100", test: (price) => price >= 50 && price <= 100 },
  { value: "over-100", label: "Over $100", test: (price) => price > 100 },
];

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
})[character]);

const productHref = (id) => `product.html?id=${encodeURIComponent(id)}`;
const creatorHref = (id) => `creator.html?id=${encodeURIComponent(id)}`;
const productImage = (product, className = "") =>
  `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" class="${className}" loading="lazy">`;
const creatorImage = (creator, className = "") =>
  `<img src="${escapeHtml(creator.avatar)}" alt="Portrait of ${escapeHtml(creator.name)}" class="${className}" loading="lazy">`;
const heading = (title, subtitle = "") =>
  `<div class="page-heading"><h1>${escapeHtml(title)}</h1>${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}</div>`;
const page = (content, extraClass = "") =>
  `<main class="page ${extraClass}">${content}</main>`;
const cartCount = () => state.cart.reduce((total, line) => total + line.qty, 0);
const cartSubtotal = () => state.cart.reduce((total, line) => {
  const product = getProduct(line.productId);
  return total + (product ? product.price * line.qty : 0);
}, 0);

function productCard(product) {
  const creator = getCreator(product.creatorId);
  return `<a class="product-card" href="${productHref(product.id)}">
    <span class="product-card-image">${productImage(product)}</span>
    <span class="product-card-copy">
      <span class="product-title">${escapeHtml(product.title)}</span>
      ${creator ? `<span class="muted small">${escapeHtml(creator.name)}</span>` : ""}
      <span class="price">${money(product.price)}</span>
    </span>
  </a>`;
}

function creatorCard(creator) {
  return `<a class="creator-card" href="${creatorHref(creator.id)}">
    <span class="creator-card-image">${creatorImage(creator)}</span>
    <span class="creator-card-name">${escapeHtml(creator.name)}</span>
  </a>`;
}

function productGrid(list, className = "product-grid") {
  return `<div class="${className}">${list.map(productCard).join("")}</div>`;
}

function section(title, content, className = "") {
  return `<section class="section ${className}"><h2>${escapeHtml(title)}</h2>${content}</section>`;
}

function homePage() {
  const row = (title, items, type) => `<section class="section carousel-section" aria-label="${escapeHtml(title)}">
    <h2>${escapeHtml(title)}</h2>
    <div class="carousel-track ${type === "creator" ? "creator-track" : ""}" data-carousel>
      ${items.map((item) => type === "creator" ? creatorCard(item) : productCard(item)).join("")}
    </div>
    <div class="carousel-controls">
      <button class="icon-button" data-action="scroll-row" data-direction="-1" aria-label="Previous ${escapeHtml(title)}">‹</button>
      <button class="icon-button" data-action="scroll-row" data-direction="1" aria-label="Next ${escapeHtml(title)}">›</button>
    </div>
  </section>`;

  return page(`<h1 class="visually-hidden">Maker Row marketplace</h1>
    ${row("Trending Products", trendingProducts.slice(0, 12), "product")}
    ${row("New Arrivals", newestProducts.slice(0, 12), "product")}
    ${row("Featured Creators", featuredCreators, "creator")}
    ${section("Shop by Category", `<div class="category-grid">${categories.map((category) => `
      <a class="category-card" href="products.html?category=${encodeURIComponent(category.slug)}">
        <img src="${escapeHtml(category.image)}" alt="" loading="lazy">
        <span class="category-caption"><strong>${escapeHtml(category.name)}</strong><small>${escapeHtml(category.blurb)}</small></span>
      </a>`).join("")}</div>`)}`, "home-page");
}

function productsPage() {
  const params = new URLSearchParams(location.search);
  const categorySlug = params.get("category") ?? "";
  const sort = sortOptions.some((option) => option.value === params.get("sort")) ? params.get("sort") : "featured";
  const bandValue = priceBands.some((band) => band.value === params.get("price")) ? params.get("price") : "any";
  const category = getCategory(categorySlug);
  const band = priceBands.find((item) => item.value === bandValue) ?? priceBands[0];
  let list = sort === "newest" ? [...newestProducts] : [...trendingProducts];
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (category) list = list.filter((product) => product.category === category.slug);
  list = list.filter((product) => band.test(product.price));
  const filterLink = (changes) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    return `products.html${next.size ? `?${next}` : ""}`;
  };
  const filterClass = (active) => `filter-link${active ? " active" : ""}`;
  return page(`${heading(category?.name ?? "All products", `${list.length} ${list.length === 1 ? "product" : "products"} from independent makers`)}
    <div class="filter-toolbar">
      <nav class="category-filters" aria-label="Product categories">
        <a class="${filterClass(!category)}" href="${filterLink({ category: "" })}">All</a>
        ${categories.map((item) => `<a class="${filterClass(category?.slug === item.slug)}" href="${filterLink({ category: item.slug })}">${escapeHtml(item.name)}</a>`).join("")}
      </nav>
      <label class="sort-select">Sort
        <select data-action="sort-products" aria-label="Sort products">
          ${sortOptions.map((option) => `<option value="${option.value}"${sort === option.value ? " selected" : ""}>${escapeHtml(option.label)}</option>`).join("")}
        </select>
      </label>
    </div>
    <div class="catalog-layout">
      <aside class="filters" aria-label="Filters">
        <h2>Category</h2>
        <a class="${filterClass(!category)}" href="${filterLink({ category: "" })}">Everything</a>
        ${categories.map((item) => `<a class="${filterClass(category?.slug === item.slug)}" href="${filterLink({ category: item.slug })}">${escapeHtml(item.name)}</a>`).join("")}
        <h2>Price</h2>
        ${priceBands.map((item) => `<a class="${filterClass(bandValue === item.value)}" href="${filterLink({ price: item.value === "any" ? "" : item.value })}">${escapeHtml(item.label)}</a>`).join("")}
      </aside>
      ${list.length ? productGrid(list, "product-grid catalog-grid") : `<div class="empty-state"><p>Nothing matches those filters.</p><a href="products.html">Clear filters</a></div>`}
    </div>`);
}

function productPage() {
  const product = getProduct(new URLSearchParams(location.search).get("id"));
  if (!product) return page(`<div class="centered-page">${heading("We couldn't find that product")}<a class="button" href="products.html">Browse all products</a></div>`);
  const creator = getCreator(product.creatorId);
  const category = getCategory(product.category);
  const selected = state.selectedVariants[product.id] ?? product.variants[0];
  const related = products.filter((item) => item.category === product.category && item.id !== product.id);
  return page(`<div class="product-detail">
      <div class="detail-image">${productImage(product)}</div>
      <div class="detail-copy">
        ${category ? `<a class="eyebrow" href="products.html?category=${encodeURIComponent(category.slug)}">${escapeHtml(category.name)}</a>` : ""}
        <h1>${escapeHtml(product.title)}</h1>
        <p class="detail-price">${money(product.price)}</p>
        ${creator ? `<a class="maker-pill" href="${creatorHref(creator.id)}">${creatorImage(creator)}<span>Made by <strong>${escapeHtml(creator.name)}</strong></span></a>` : ""}
        <p class="description">${escapeHtml(product.description)}</p>
        <fieldset class="variant-picker"><legend>${escapeHtml(product.variantLabel)}</legend>
          <div class="variant-options">${product.variants.map((variant) => `<button class="variant-button${variant === selected ? " selected" : ""}" data-action="select-variant" data-product="${escapeHtml(product.id)}" data-variant="${escapeHtml(variant)}" aria-pressed="${variant === selected}">${escapeHtml(variant)}</button>`).join("")}</div>
        </fieldset>
        <button class="button button-large" data-action="add-cart" data-product="${escapeHtml(product.id)}" data-variant="${escapeHtml(selected)}">＋ Add to Cart</button>
      </div>
    </div>
    ${related.length ? section("You might also like", productGrid(related, "product-grid related-grid"), "related-section") : ""}`);
}

function creatorsPage() {
  const groups = new Map();
  for (const creator of [...creators].sort((a, b) => a.name.localeCompare(b.name))) {
    const letter = creator.name.charAt(0).toUpperCase();
    groups.set(letter, [...(groups.get(letter) ?? []), creator]);
  }
  return page(`${heading("Creators", `${creators.length} independent makers, listed A to Z.`)}
    <div class="creator-directory">${[...groups].map(([letter, items]) => `<details class="creator-group"${letter === "B" ? " open" : ""}>
      <summary><span>${letter}<small>${items.length}</small></span></summary>
      <div class="creator-grid">${items.map(creatorCard).join("")}</div>
    </details>`).join("")}</div>`);
}

function creatorPage() {
  const creator = getCreator(new URLSearchParams(location.search).get("id"));
  if (!creator) return page(`<div class="centered-page">${heading("We couldn't find that creator")}<a class="button" href="creators.html">Browse all creators</a></div>`);
  const category = getCategory(creator.craft);
  const own = productsByCreator(creator.id);
  const more = products.filter((product) => product.category === creator.craft && product.creatorId !== creator.id);
  const isFollowing = state.followed.includes(creator.id);
  return `<div class="creator-banner">${category ? `<img src="${escapeHtml(category.image)}" alt="">` : ""}</div>
    <main class="creator-page">
      <div class="creator-profile">
        <div class="creator-identity">${creatorImage(creator, "creator-portrait")}<div><h1>${escapeHtml(creator.name)}</h1><p>${escapeHtml(creator.location)}${category ? ` · ${escapeHtml(category.name)}` : ""}</p></div></div>
        <div class="follow-group"><span><strong>${(creator.followers + (isFollowing ? 1 : 0)).toLocaleString("en-US")}</strong> followers</span><button class="button${isFollowing ? " button-outline" : ""}" data-action="toggle-follow" data-creator="${escapeHtml(creator.id)}">${isFollowing ? "✓ Following" : "＋ Follow"}</button></div>
      </div>
      <p class="description creator-bio">${escapeHtml(creator.bio)}</p>
      ${section(`Products by ${creator.name}`, own.length ? productGrid(own, "product-grid related-grid") : `<p class="empty-note">${escapeHtml(creator.name)} hasn't listed anything yet. Follow them to keep them in your saved creators.</p>`)}
      ${category && more.length ? section(`More in ${category.name}`, productGrid(more.slice(0, 6), "product-grid related-grid")) : ""}
    </main>`;
}

function explorePage() {
  return page(`${heading("Explore", "Curated collections and news from the studios.")}
    <div class="collection-list">${collections.map((collection) => section(collection.title, `<p class="muted">${escapeHtml(collection.note)}</p>${productGrid(collection.ids.map(getProduct).filter(Boolean), "product-grid collection-grid")}`)).join("")}</div>
    ${section("From the community", `<ul class="feed-grid">${feed.map((post) => {
      const creator = getCreator(post.creatorId);
      const product = getProduct(post.productId);
      if (!creator || !product) return "";
      const liked = state.likes.includes(post.id);
      return `<li class="feed-card"><a class="feed-maker" href="${creatorHref(creator.id)}">${creatorImage(creator)}<span><strong>${escapeHtml(creator.name)}</strong><small>${escapeHtml(post.when)}</small></span></a>
        <p>${escapeHtml(post.text)}</p><div class="feed-footer"><a class="feed-product" href="${productHref(product.id)}">${productImage(product)}<span>${escapeHtml(product.title)}</span></a>
        <button class="like-button${liked ? " liked" : ""}" data-action="toggle-like" data-post="${post.id}" aria-pressed="${liked}">♥ ${post.likes + (liked ? 1 : 0)}</button></div></li>`;
    }).join("")}</ul>`, "community-section")}`);
}

function searchPage() {
  const query = new URLSearchParams(location.search).get("q") ?? "";
  const results = searchAll(query);
  const total = results.products.length + results.creators.length;
  return page(`${heading(query ? `Results for “${query}”` : "Search", query ? `${total} ${total === 1 ? "match" : "matches"} across products and creators` : "Type in the search bar above to find products and creators.")}
    ${query && total === 0 ? `<div class="empty-state"><p>Nothing matched. Try a shorter word, or browse instead.</p><a href="products.html">All products</a><a href="creators.html">All creators</a></div>` : ""}
    ${results.products.length ? section(`Products (${results.products.length})`, productGrid(results.products)) : ""}
    ${results.creators.length ? section(`Creators (${results.creators.length})`, `<div class="creator-grid">${results.creators.map(creatorCard).join("")}</div>`) : ""}`);
}

function aboutPage() {
  return page(`${heading("About Maker Row", "A marketplace where makers sell directly.")}
    <div class="prose"><p>Maker Row brings together people who make things in small runs — clothing, prints, ceramics and everyday accessories — and the people who want to buy from them without a middleman in between.</p>
    <p>Every creator has their own storefront. You can follow the ones you like, see what they are working on in Explore, and buy straight from their page.</p></div>
    <dl class="stats-grid"><div><dt>Creators</dt><dd>${creators.length}</dd></div><div><dt>Products listed</dt><dd>${products.length}</dd></div></dl>
    <div class="button-row"><a class="button" href="creators.html">Meet the creators</a><a class="button button-outline" href="products.html">Browse products</a></div>`, "narrow-page");
}

function helpPage() {
  const faqs = [
    ["How do I buy something?", "Open a product, choose a size or option, and press Add to Cart. Your cart opens from the cart icon in the top bar, and Checkout takes you through the rest."],
    ["Who am I buying from?", "Each product is made and sold by the creator named on its page. Tap their name to see their storefront and everything else they make."],
    ["How do I follow a creator?", "Press Follow on any creator's storefront. Creators you follow are saved on your profile page."],
    ["Where can I see my orders?", "Your profile page lists every order you have placed, newest first."],
    ["How do I sell on Maker Row?", "Open the seller dashboard from the shop icon in the top bar and use Add Product to create a listing."],
  ];
  return page(`${heading("Help & Support", "Answers to the questions we hear most.")}
    <div class="faq-list">${faqs.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join("")}</div>
    <p class="muted help-terms">Looking for the rules? <a href="terms.html">Read the terms and privacy notes</a>.</p>`, "narrow-page");
}

function termsPage() {
  const sections = [
    ["Using Maker Row", "Maker Row is a marketplace that connects shoppers with independent creators. By browsing or buying you agree to use the site lawfully and to treat creators and other shoppers with respect."],
    ["Buying", "Products are made and sold by the creator named on each listing. Prices are shown in US dollars. An order is placed when you complete checkout."],
    ["Selling", "Creators are responsible for the accuracy of their listings and for the products they send. Listings must be the creator's own work."],
    ["Privacy", "We only ask for the details needed to place an order. We do not sell personal information to anyone."],
  ];
  return page(`${heading("Terms & Privacy", "The short version of how Maker Row works.")}
    <div class="terms-list">${sections.map(([title, body]) => `<section><h2>${escapeHtml(title)}</h2><p>${escapeHtml(body)}</p></section>`).join("")}</div>
    <p class="muted help-terms">Questions? <a href="help.html">Visit Help &amp; Support</a>.</p>`, "narrow-page");
}

function checkoutPage() {
  const count = cartCount();
  if (!count) return page(`<div class="centered-page">${heading("Your cart is empty", "Add something before checking out.")}<a class="button" href="products.html">Browse products</a></div>`);
  return page(`${heading("Checkout", `${count} ${count === 1 ? "item" : "items"} in your cart`)}
    <div class="checkout-layout"><section><h2>Your items</h2><ul class="checkout-lines">${cartLines()}</ul><div class="subtotal"><span>Subtotal</span><strong>${money(cartSubtotal())}</strong></div></section>
    <form class="checkout-form" id="checkout-form"><h2>Delivery details</h2>
      <label class="wide">Full name<input name="name" autocomplete="name" required maxlength="120"></label>
      <label class="wide">Email<input name="email" type="email" autocomplete="email" required maxlength="120"></label>
      <label class="wide">Address<input name="address" autocomplete="street-address" required maxlength="120"></label>
      <label>City<input name="city" autocomplete="address-level2" required maxlength="120"></label>
      <label>Postcode<input name="postcode" autocomplete="postal-code" required maxlength="120"></label>
      <p class="fine-print wide">Demo checkout: no payment is taken and your details aren't stored.</p>
      <button class="button button-large wide" type="submit">Place order · ${money(cartSubtotal())}</button>
    </form></div>`);
}

function cartLines() {
  if (!state.cart.length) return `<li class="empty-note">Nothing in here yet.</li>`;
  return state.cart.map((line) => {
    const product = getProduct(line.productId);
    if (!product) return "";
    return `<li class="cart-line"><a class="cart-line-image" href="${productHref(product.id)}">${productImage(product)}</a>
      <div class="cart-line-copy"><div class="cart-line-top"><a href="${productHref(product.id)}"><strong>${escapeHtml(product.title)}</strong><small>${escapeHtml(product.variantLabel)}: ${escapeHtml(line.variant)}</small></a><strong>${money(product.price * line.qty)}</strong></div>
      <div class="cart-line-bottom"><div class="quantity-control"><button data-action="change-qty" data-product="${escapeHtml(product.id)}" data-variant="${escapeHtml(line.variant)}" data-delta="-1" aria-label="Decrease quantity of ${escapeHtml(product.title)}">−</button><span>${line.qty}</span><button data-action="change-qty" data-product="${escapeHtml(product.id)}" data-variant="${escapeHtml(line.variant)}" data-delta="1" aria-label="Increase quantity of ${escapeHtml(product.title)}">+</button></div>
      <button class="text-button" data-action="remove-cart" data-product="${escapeHtml(product.id)}" data-variant="${escapeHtml(line.variant)}">Remove</button></div></div></li>`;
  }).join("");
}

function profilePage() {
  const saved = state.followed.map(getCreator).filter(Boolean);
  const orderRows = state.orders.length ? state.orders.map((order) => `<li class="order-card"><div class="order-head"><strong>Order ${escapeHtml(order.id)}</strong><time>${new Date(`${order.date}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })}</time></div>
    <ul class="order-items">${order.lines.map((line) => {
      const product = getProduct(line.productId);
      return product ? `<li>${productImage(product)}<a href="${productHref(product.id)}">${escapeHtml(product.title)} · ${escapeHtml(line.variant)} × ${line.qty}</a><span>${money(product.price * line.qty)}</span></li>` : "";
    }).join("")}</ul><p class="order-total">Total <strong>${money(order.total)}</strong></p></li>`).join("") : `<li class="empty-note">No orders yet.</li>`;
  return page(`${heading("Your profile")}
    <section class="profile-intro"><span class="profile-icon">◉</span><div><strong>Guest shopper</strong><p>Browsing without an account. Orders and saved creators are kept for this visit.</p></div></section>
    ${section("Order history", `<ul class="order-list">${orderRows}</ul>`, "profile-section")}
    ${section("Saved creators", saved.length ? `<div class="creator-grid">${saved.map(creatorCard).join("")}</div>` : `<div class="empty-state"><p>Follow a creator and they'll be saved here.</p><a class="button button-outline" href="creators.html">Find creators</a></div>`, "profile-section")}`);
}

function dashboardPage() {
  const stats = [
    ["Revenue (30 days)", "$4,280", "+12% on last month"],
    ["Orders", "86", "+9 this week"],
    ["Store visits", "3,912", "+18% on last month"],
    ["Conversion", "2.2%", "Steady"],
  ];
  const week = [["Mon", 120], ["Tue", 210], ["Wed", 95], ["Thu", 260], ["Fri", 180], ["Sat", 340], ["Sun", 230]];
  const rows = [
    ...state.listings.map((listing) => ({ ...listing, sold: 0, isNew: true })),
    ...sampleListings.map((listing) => ({ ...listing, isNew: false })),
  ];
  return page(`<div class="dashboard-title">${heading("Seller dashboard", "Your storefront at a glance.")}<button class="button" data-action="open-listing">＋ Add Product</button></div>
    <dl class="dashboard-stats">${stats.map(([label, value, note]) => `<div><dt>${label}</dt><dd>${value}</dd><dd>${note}</dd></div>`).join("")}</dl>
    <div class="dashboard-grid"><section class="dashboard-panel"><h2>Sales this week</h2><div class="sales-chart">${week.map(([day, sales]) => `<div class="sales-bar"><span>$${sales}</span><i style="height:${(sales / 340) * 100}%"></i><small>${day}</small></div>`).join("")}</div></section>
      <section class="dashboard-panel"><h2>Your listings</h2><ul class="listing-list">${rows.map((listing) => `<li><div class="listing-main">${listing.mediaUrl ? `<img class="listing-thumbnail" src="${escapeHtml(listing.mediaUrl)}" alt="">` : ""}<div><strong>${escapeHtml(listing.title)}${listing.isNew ? '<span class="new-badge">New</span>' : ""}</strong><small>${escapeHtml(getCategory(listing.category)?.name ?? "Uncategorised")} · ${listing.sold} sold</small></div></div><strong>${money(listing.price)}</strong></li>`).join("")}</ul></section></div>
    <dialog class="listing-dialog" id="listing-dialog"><form id="listing-form"><div class="dialog-heading"><h2>Add a product</h2><p>It will appear at the top of your listings.</p></div>
      <label>Product name<input name="title" required maxlength="80"></label><label>Price (USD)<input name="price" type="number" min="1" step="0.01" required></label>
      <label>Category<select name="category">${categories.map((category) => `<option value="${category.slug}">${escapeHtml(category.name)}</option>`).join("")}</select></label>
      <label>Listing image<select name="mediaId"><option value="">No saved image</option></select></label>
      <p class="media-library-status" id="listing-media-status" role="status">Choose an image saved from the Editor.</p>
      <div class="dialog-actions"><button type="button" class="button button-outline" data-action="close-listing">Cancel</button><button type="submit" class="button">Save product</button></div>
    </form></dialog>`);
}

async function openListingDialog() {
  const dialog = document.querySelector("#listing-dialog");
  const select = dialog.querySelector('[name="mediaId"]');
  const status = document.querySelector("#listing-media-status");
  dialog.showModal();
  status.textContent = "Loading saved images…";

  try {
    const assets = (await window.MakerRowMedia.list()).filter((asset) =>
      asset.type.startsWith("image/"),
    );
    select.replaceChildren(new Option("No saved image", ""));
    for (const asset of assets) {
      select.add(new Option(asset.name, asset.id));
    }
    status.textContent = assets.length
      ? "Images saved in the Editor are stored only on this device."
      : "No saved images yet. Save an image in the Editor first.";
  } catch (error) {
    console.error(error);
    status.textContent =
      error instanceof Error ? `Could not load saved images: ${error.message}` : "Could not load saved images.";
  }
}

async function addListing(form) {
  const values = new FormData(form);
  const title = String(values.get("title")).trim();
  const price = Number(values.get("price"));
  const category = String(values.get("category"));
  const mediaId = String(values.get("mediaId") ?? "");
  if (!title || !Number.isFinite(price) || price <= 0) return;

  let mediaUrl = "";
  if (mediaId) {
    const asset = await window.MakerRowMedia.get(mediaId);
    if (!asset || !asset.type.startsWith("image/")) {
      throw new Error("The selected saved image is no longer available.");
    }
    mediaUrl = URL.createObjectURL(asset.blob);
  }

  state.listings.unshift({
    id: `listing-${state.listings.length + 1}`,
    title,
    price,
    category,
    mediaUrl,
  });
  render();
}

function pageContent() {
  const file = location.pathname.split("/").pop()?.replace(/\.html$/i, "") || "index";
  switch (file) {
    case "index": return { title: "Maker Row — a marketplace for independent makers", content: homePage() };
    case "products": return { title: "All products — Maker Row", content: productsPage() };
    case "product": return { title: "Product — Maker Row", content: productPage() };
    case "creators": return { title: "Creators — Maker Row", content: creatorsPage() };
    case "creator": return { title: "Creator — Maker Row", content: creatorPage() };
    case "explore": return { title: "Explore — Maker Row", content: explorePage() };
    case "search": return { title: "Search — Maker Row", content: searchPage() };
    case "about": return { title: "About — Maker Row", content: aboutPage() };
    case "help": return { title: "Help & Support — Maker Row", content: helpPage() };
    case "terms": return { title: "Terms & Privacy — Maker Row", content: termsPage() };
    case "checkout": return { title: "Checkout — Maker Row", content: checkoutPage() };
    case "profile": return { title: "Your profile — Maker Row", content: profilePage() };
    case "dashboard": return { title: "Seller dashboard — Maker Row", content: dashboardPage() };
    default: return { title: "Page not found — Maker Row", content: page(`<div class="centered-page">${heading("Page not found")}<a class="button" href="index.html">Go home</a></div>`) };
  }
}

function headerMarkup() {
  return `<header class="site-header"><div class="header-inner">
    <a class="brand" href="index.html" aria-label="Maker Row home"><span class="brand-mark">M</span><span>Maker Row</span></a>
    <nav class="main-nav" aria-label="Main"><button class="nav-button" data-action="open-cart" aria-label="Cart, ${cartCount()} items"><span aria-hidden="true">🛒</span><span class="nav-label">Cart</span><b class="cart-badge" id="cart-count">${cartCount()}</b></button>
      <a class="nav-button" href="creators.html"><span aria-hidden="true">✦</span><span class="nav-label">Creators</span></a>
      <a class="nav-button" href="products.html"><span aria-hidden="true">▤</span><span class="nav-label">Products</span></a>
      <a class="nav-button" href="explore.html"><span aria-hidden="true">◉</span><span class="nav-label">Explore</span></a>
      <a class="nav-button app-link" href="/editor/editor.html"><span aria-hidden="true">✎</span><span class="nav-label">Editor</span></a>
      <a class="nav-button app-link" href="/studio/studio.html"><span aria-hidden="true">▣</span><span class="nav-label">Studio</span></a></nav>
    <div class="search-wrap"><form class="site-search" id="site-search" role="search"><span aria-hidden="true">⌕</span><input type="search" name="q" placeholder="Search products and creators" aria-label="Search products and creators" autocomplete="off"></form><div class="search-suggestions" id="search-suggestions" hidden></div></div>
    <div class="account-nav"><a class="nav-button icon-only" href="dashboard.html" aria-label="Seller dashboard">▣</a><a class="nav-button icon-only" href="profile.html" aria-label="Your profile">♙</a></div>
  </div></header>`;
}

function footerMarkup() {
  return `<footer class="site-footer"><div class="footer-inner">
    <div><strong>Maker Row</strong><a href="about.html">About</a><a href="creators.html">Creators</a></div>
    <div><strong>Creative tools</strong><a href="/editor/editor.html">Image &amp; video editor</a><a href="/studio/studio.html">Studio</a></div>
    <div><strong>Support</strong><a href="help.html">Help &amp; Support</a><a href="dashboard.html">Sell on Maker Row</a></div>
    <div><strong>Legal</strong><a href="terms.html">Terms &amp; Privacy</a></div>
  </div></footer>`;
}

function cartDialogMarkup() {
  return `<dialog class="cart-dialog" id="cart-dialog"><div class="cart-dialog-inner">
    <div class="cart-dialog-header"><div><h2>Your cart</h2><p>${cartCount() === 0 ? "Nothing in here yet." : `${cartCount()} ${cartCount() === 1 ? "item" : "items"}`}</p></div><button class="icon-button" data-action="close-cart" aria-label="Close cart">×</button></div>
    ${state.cart.length ? `<ul class="cart-lines">${cartLines()}</ul><div class="cart-dialog-footer"><div class="subtotal"><span>Subtotal</span><strong>${money(cartSubtotal())}</strong></div><a class="button button-large" href="checkout.html">Checkout</a></div>` : `<div class="cart-empty"><p>Add something from a maker and it will show up here.</p><a class="button button-outline" href="products.html">Browse products</a></div>`}
  </div></dialog>`;
}

function render() {
  const result = pageContent();
  document.title = result.title;
  main.innerHTML = result.content;
  document.querySelector("#site-header").innerHTML = headerMarkup();
  document.querySelector("#site-footer").innerHTML = footerMarkup();
  document.querySelector("#cart-root").innerHTML = cartDialogMarkup();
  const dialog = document.querySelector("#cart-dialog");
  if (state.cartOpen) dialog.showModal();
  dialog.addEventListener("close", () => { state.cartOpen = false; });
}

document.addEventListener("error", (event) => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  const placeholder = document.createElement("span");
  placeholder.className = "image-placeholder";
  placeholder.textContent = img.alt || "Image unavailable";
  img.replaceWith(placeholder);
}, true);

function navigate(href, replace = false) {
  const url = new URL(href, location.href);
  if (replace) history.replaceState({}, "", url);
  else history.pushState({}, "", url);
  state.cartOpen = false;
  render();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function addToCart(productId, variant) {
  const line = state.cart.find((item) => item.productId === productId && item.variant === variant);
  if (line) line.qty += 1;
  else state.cart.push({ productId, variant, qty: 1 });
  state.cartOpen = true;
  render();
}

function updateProductFilter(value) {
  const url = new URL(location.href);
  url.searchParams.set("sort", value);
  navigate(url.href, true);
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (link && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && link.target !== "_blank") {
    const url = new URL(link.href, location.href);
    if (
      url.origin === location.origin &&
      /\.html$/i.test(url.pathname) &&
      !/\/(?:editor|studio)\//i.test(url.pathname)
    ) {
      event.preventDefault();
      navigate(url.href);
      return;
    }
  }

  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action } = button.dataset;
  if (action === "open-cart") {
    state.cartOpen = true;
    render();
  } else if (action === "close-cart") {
    state.cartOpen = false;
    document.querySelector("#cart-dialog")?.close();
  } else if (action === "add-cart") {
    addToCart(button.dataset.product, button.dataset.variant);
  } else if (action === "select-variant") {
    state.selectedVariants[button.dataset.product] = button.dataset.variant;
    render();
  } else if (action === "change-qty" || action === "remove-cart") {
    const { product, variant } = button.dataset;
    const line = state.cart.find((item) => item.productId === product && item.variant === variant);
    if (line) {
      if (action === "remove-cart") line.qty = 0;
      else line.qty += Number(button.dataset.delta);
      state.cart = state.cart.filter((item) => item.qty > 0);
      render();
    }
  } else if (action === "toggle-follow") {
    const creatorId = button.dataset.creator;
    state.followed = state.followed.includes(creatorId)
      ? state.followed.filter((id) => id !== creatorId)
      : [...state.followed, creatorId];
    render();
  } else if (action === "toggle-like") {
    const postId = button.dataset.post;
    state.likes = state.likes.includes(postId) ? state.likes.filter((id) => id !== postId) : [...state.likes, postId];
    render();
  } else if (action === "scroll-row") {
    const track = button.closest(".carousel-section").querySelector("[data-carousel]");
    track.scrollBy({ left: Number(button.dataset.direction) * (track.clientWidth + 16), behavior: "smooth" });
  } else if (action === "open-listing") {
    openListingDialog();
  } else if (action === "close-listing") {
    document.querySelector("#listing-dialog")?.close();
  }
});

document.addEventListener("submit", (event) => {
  if (event.target.id === "site-search") {
    event.preventDefault();
    const query = new FormData(event.target).get("q").trim();
    if (query) navigate(`search.html?q=${encodeURIComponent(query)}`);
  } else if (event.target.id === "checkout-form") {
    event.preventDefault();
    if (!state.cart.length) return;
    const order = {
      id: `MR-${Math.floor(10000 + Math.random() * 90000)}`,
      date: new Date().toISOString().slice(0, 10),
      lines: state.cart.map((line) => ({ ...line })),
      total: cartSubtotal(),
    };
    state.orders.unshift(order);
    state.cart = [];
    main.innerHTML = page(`<div class="centered-page confirmation"><div class="success-icon">✓</div>${heading("Order confirmed")}
      <p>Thanks — order <strong>${escapeHtml(order.id)}</strong> for ${money(order.total)} is placed. This is a demo checkout, so no payment was taken and nothing will ship.</p>
      <div class="button-row centered"><a class="button" href="profile.html">View order history</a><a class="button button-outline" href="products.html">Keep shopping</a></div></div>`);
    document.title = "Order confirmed — Maker Row";
    document.querySelector("#cart-count").textContent = "0";
    document.querySelector('[data-action="open-cart"]').setAttribute("aria-label", "Cart, 0 items");
  } else if (event.target.id === "listing-form") {
    event.preventDefault();
    addListing(event.target).catch((error) => {
      console.error(error);
      const status = document.querySelector("#listing-media-status");
      status.textContent =
        error instanceof Error ? `Could not save listing: ${error.message}` : "Could not save listing.";
    });
  }
});

document.addEventListener("input", (event) => {
  if (event.target.closest("#site-search")) {
    const query = event.target.value.trim();
    const panel = document.querySelector("#search-suggestions");
    if (!query) {
      panel.hidden = true;
      panel.innerHTML = "";
      return;
    }
    const results = searchAll(query);
    const productHits = results.products.slice(0, 4);
    const creatorHits = results.creators.slice(0, 3);
    panel.hidden = false;
    panel.innerHTML = productHits.length || creatorHits.length
      ? `${productHits.length ? `<p class="suggestion-label">Products</p>${productHits.map((product) => `<a href="${productHref(product.id)}">${productImage(product)}<span>${escapeHtml(product.title)}</span><strong>${money(product.price)}</strong></a>`).join("")}` : ""}
        ${creatorHits.length ? `<p class="suggestion-label">Creators</p>${creatorHits.map((creator) => `<a href="${creatorHref(creator.id)}">${creatorImage(creator)}<span>${escapeHtml(creator.name)}</span><strong>${escapeHtml(creator.location)}</strong></a>`).join("")}` : ""}
        <a class="suggestion-all" href="search.html?q=${encodeURIComponent(query)}">See all results for “${escapeHtml(query)}”</a>`
      : `<p class="suggestion-empty">No matches. Press Enter to search anyway.</p>`;
  }
});

document.addEventListener("change", (event) => {
  if (event.target.matches('[data-action="sort-products"]')) updateProductFilter(event.target.value);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const panel = document.querySelector("#search-suggestions");
    if (panel) panel.hidden = true;
  }
});

document.addEventListener("focusout", (event) => {
  const nextTarget = event.relatedTarget;
  if (
    event.target.closest("#site-search") &&
    (!(nextTarget instanceof Element) || !nextTarget.closest("#search-suggestions"))
  ) {
    setTimeout(() => {
      const panel = document.querySelector("#search-suggestions");
      if (panel) panel.hidden = true;
    }, 100);
  }
});

window.addEventListener("popstate", () => {
  state.cartOpen = false;
  render();
});

document.querySelector("#site-header").innerHTML = headerMarkup();
document.querySelector("#site-footer").innerHTML = footerMarkup();
document.querySelector("#cart-root").innerHTML = cartDialogMarkup();
render();
