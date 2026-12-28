/* ARS_APP_URL is set in js/ars.js (loaded first). */
const ARS_DEFAULT_RATE = 5;                         // % used when a product has no "ars" value

/* Edit CATEGORIES and PROMOS here; add or update listings in data/products.json. */
const CATEGORIES = {
  "Robotics": ["Robot Automation", "Welding Robots", "Palletizing Robots", "Service Robots", "Healthcare Robotics"],
  "AGV": ["Forklift AGV", "Towing AGV", "Goods-to-person AGV"],
  "Material Handling": ["Scissor Lifts", "Vacuum Lifter", "Magnet Lifter", "Drum Handling", "Battery Stacker", "Manipulators", "Material Handling Equipment"],
  "Engine Rebuilding Equipment": ["Engine Rebuilding Machines", "Machine Tools", "Surface Technology & Coating"],
  "On-site Machines": ["Portable (Insitu) Machines", "Tube Expanders & Maintenance Tools"],
  "Industrial Parts": ["Dust Collector", "Shaft Rubber Coupling"],
  "Used Machinery": ["Used Machines"]
};

/* Old category names in links that are already shared or indexed */
const CATEGORY_ALIASES = {
  "Robotics / Automation": "Robotics",
  "On-site Machine Tools": "On-site Machines",
  "Engine Rebuilding": "Engine Rebuilding Equipment",
  "Cobot": "Robot Automation",
  "Manipulator": "Manipulators",
  "Service Robot": "Service Robots",
  "Care & Hygiene": "Healthcare Robotics",
  "Mobility & Rehabilitation": "Healthcare Robotics",
  "AI Humanoid Robots": "Healthcare Robotics"
};

const PROMO_END = "2027-01-05T23:59:59+08:00";

const PROMOS = [
  {
    id: "robot-welding",
    label: "Featured robotics offer",
    title: "Make every weld count",
    subtitle: "Bring collaborative welding automation to your production line with support from our engineering team.",
    short: "Free demo & ROI study",
    image: "images/brands/assurich-robotics.webp",
    accent: "#ff515b",
    productId: "crp-rh14-06-w"
  },
  {
    id: "portable-machining",
    label: "On-site service offer",
    title: "Workshop precision. Anywhere.",
    subtitle: "Take reliable machining capability directly to your equipment with portable field solutions.",
    short: "Free site survey",
    image: "images/brands/insitools.png",
    accent: "#45b7ff",
    productId: "insitools-pb300-super"
  },
  {
    id: "lift-smarter",
    label: "Material handling offer",
    title: "Lift smarter. Work safer.",
    subtitle: "Improve ergonomics and material flow with dependable lifting solutions for your workplace.",
    short: "Free site visit",
    image: "images/brands/edmolift.png?v=2",
    accent: "#e8b53e",
    productId: "edmolift-alt-1500"
  },
  {
    id: "engine-workshop",
    label: "Engine rebuilding offer",
    title: "Build a better engine workshop",
    subtitle: "Plan your next workshop upgrade with precision equipment and a practical return-on-investment study.",
    short: "Complimentary ROI study",
    image: "images/assurich-logo.png",
    accent: "#8ab5ff",
    productId: "rottler-h85ax"
  }
];

const SPEC_FIELDS = [
  "Model",
  "Capacity / Payload",
  "Working range / Reach",
  "Power supply",
  "Weight",
  "Dimensions",
  "Origin",
  "Warranty"
];
const COUNTRIES = { SG: "Singapore", MY: "Malaysia", TH: "Thailand", ID: "Indonesia", VN: "Vietnam", PH: "Philippines" };

/* Search: words on the same line find each other's products */
const SYNONYMS = [
  ["robot arm", "robotic arm", "cobot"],
  ["agv", "amr", "forklift", "stacker"],
  ["scissor", "lift table"],
  ["flange", "facing", "facer"],
  ["engine", "rebuild", "rebuilding"],
  ["honing", "hone"],
  ["boring", "bore"],
  ["magnet", "magnetic"],
  ["vacuum", "suction"],
  ["washing", "cleaning"],
  ["coupling", "drive"],
  ["crp", "crobotp"]
];
const MAIN_GROUPS = Object.keys(CATEGORIES);
const productGrid = document.getElementById("productGrid");
const filterGroups = document.getElementById("filterGroups");
const statusMessage = document.getElementById("statusMessage");
const filterSidebar = document.getElementById("filterSidebar");
const filterBackdrop = document.getElementById("filterBackdrop");
const detailDialog = document.getElementById("detailDialog");
const compareDialog = document.getElementById("compareDialog");
const filterState = {
  group: new Set(),
  category: new Set(),
  brand: new Set(),
  seller: new Set()
};
const COUNTRY_KEY = "assurichCountry";
let country = "";          // "" = all countries
let promoList = PROMOS;    // promotions whose product is available in the chosen country

let products = [];
let brandList = [];
let selectedIds = new Set();
let searchTimer = 0;
let promoOnly = false;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function safeAssetPath(value) {
  if (typeof value !== "string" || value.includes("..") || value.startsWith("/") || value.includes("\\")) return "";
  return /^(images|assets)\/[a-zA-Z0-9._/-]+$/.test(value) ? value : "";
}

/* Local image, or a product photo on our own assurich.com */
function safeImage(value) {
  if (/^https:\/\/www\.assurich\.com\/[\w./-]+\.(jpe?g|png|webp)$/i.test(value || "")) return value;
  return safeAssetPath(value);
}

function productRegions(product) {
  const regions = Array.isArray(product.regions) ? product.regions.filter(code => COUNTRIES[code]) : [];
  return regions.length ? regions : Object.keys(COUNTRIES);
}

/* "Unbranded" products show only their category */
function productMeta(product) {
  return product.brand === "Unbranded" ? product.category : `${product.brand} · ${product.category}`;
}

function productAlt(product) {
  if (product.brand === "Unbranded") return `${product.name} - ${product.category}`;
  const label = product.model ? `${product.brand} ${product.model}` :
    product.name.toLowerCase().startsWith(product.brand.toLowerCase()) ? product.name : `${product.brand} ${product.name}`;
  return `${label} - ${product.category}`;
}

function inCountry(product) {
  return !country || productRegions(product).includes(country);
}

/* Price and video are optional fields in data/products.json */
const CURRENCIES = ["SGD", "MYR", "THB", "USD"];
function priceMarkup(product, withNote = false) {
  if (typeof product.price !== "number" || !(product.price > 0) || !CURRENCIES.includes(product.currency)) return "";
  const note = withNote && product.price_note ? `<small>${escapeHTML(product.price_note)}</small>` : "";
  return `<p class="product-price">From ${product.currency} ${product.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}${note}</p>`;
}

function youtubeId(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^(www|m)\./, "");
    const id = host === "youtu.be" ? url.pathname.slice(1) :
      host === "youtube.com" || host === "youtube-nocookie.com" ? url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] : "";
    return /^[\w-]{11}$/.test(id || "") ? id : "";
  } catch {
    return "";
  }
}

function videoMarkup(product) {
  const id = youtubeId(product.video);
  return id ? `<div class="detail-video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${escapeHTML(product.name)} video" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>` : "";
}

function safeExternalUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function groupLabel(group) {
  const labels = {
    "On-site Machines": "On-Site",
    "Engine Rebuilding Equipment": "Engine Rebuilding"
  };
  return labels[group] || group;
}

function quoteMessage(product, promoText) {
  const name = product?.name || "Product sourcing request";
  const brand = product?.brand || "Not specified";
  const promo = promoText || product?.promo || "";
  return [
    "Hello ASSURICH, I would like to request a quote.",
    "",
    `Product: ${name}`,
    `Brand: ${brand}`,
    ...(promo ? [`Promo: ${promo}`] : []),
    "",
    "Company:",
    "Country:",
    "Application:",
    "Quantity:"
  ].join("\n");
}

function quoteUrl(product, promoText) {
  return `https://wa.me/6598183419?text=${encodeURIComponent(quoteMessage(product, promoText))}`;
}

function placeholderMarkup() {
  return `<div class="image-placeholder" aria-label="Product image placeholder">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v13H4zM7 15l3-3 2 2 2-2 3 3M8 9h.01"></path></svg>
    <span>Product image · 1200×750 px</span>
  </div>`;
}

function logoPath(product) {
  if (typeof product.logo !== "string" || !/^[a-z0-9-]+$/i.test(product.logo)) return "";
  return `images/brands/${product.logo.toLowerCase()}.png?v=2`;
}

function visualMarkup(product, detail = false) {
  const image = safeImage(product.image);
  if (image) {
    const remote = image.startsWith("https:");
    const local = image.startsWith("assets/products/");
    const src = remote && !detail ? image.replace("-large_default/", "-home_default/") : image;
    return `<img class="${detail ? "detail-photo" : "product-photo"}${remote || local ? " is-packshot" : ""}" src="${escapeHTML(src)}" alt="${escapeHTML(productAlt(product))}" data-image-of="${escapeHTML(product.id)}" loading="lazy">`;
  }
  return fallbackVisual(product);
}

function fallbackVisual(product) {
  const logo = logoPath(product);
  if (logo) {
    return `<div class="product-logo-frame"><img src="${escapeHTML(logo)}" alt="${escapeHTML(product.brand)} logo" loading="lazy"></div>`;
  }
  return placeholderMarkup();
}

function searchWords(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}

const singular = word => word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;

/* Split the search text into terms; each term holds what was typed plus its synonyms */
function parseQuery(text) {
  const typed = searchWords(text);
  const terms = [];
  for (let i = 0; i < typed.length;) {
    let size = 1, synonyms = [];
    for (const group of SYNONYMS) {
      for (const entry of group) {
        const words = entry.split(" ");
        if (words.length < size || (words.length === size && synonyms.length)) continue;
        if (words.every((word, n) => typed[i + n] && singular(typed[i + n]) === word)) {
          size = words.length;
          synonyms = group.map(item => item.replace(/ /g, ""));
        }
      }
    }
    terms.push({ typed: typed.slice(i, i + size), synonyms });
    i += size;
  }
  return { terms, whole: typed.join("") };
}

/* Every field as "text from each word onwards", so "rh14", "pb350" and "PB 350" all match */
function searchIndex(values) {
  return values.map(searchWords).filter(words => words.length).map(words => ({
    joined: words.join(""),
    starts: words.map((_, i) => words.slice(i).join(""))
  }));
}

function productIndex(product) {
  return product.searchIndex ||= searchIndex([
    product.name, product.brand, product.model, product.group, product.category, product.description, product.id,
    ...(Array.isArray(product.tags) ? product.tags : []),
    ...Object.values(product.specs && typeof product.specs === "object" ? product.specs : {})
  ]);
}

/* 0 = no match, 1 = matched through a synonym, 2 = matched what was typed */
function matchScore(index, query) {
  const startsWith = word => index.some(field => field.starts.some(start => start.startsWith(word)));
  const contains = word => startsWith(word);
  if (!query.terms.length || startsWith(query.whole)) return 2;
  let score = 2;
  for (const term of query.terms) {
    if (term.typed.every(word => contains(word) || contains(singular(word)))) continue;
    if (!term.synonyms.some(startsWith)) return 0;
    score = 1;
  }
  return score;
}

function searchText() {
  return document.getElementById("productSearch").value.trim();
}

/* Brands we carry that have no listed product yet */
function matchingBrands(query) {
  if (!query.terms.length) return [];
  const listed = new Set(products.map(product => product.brand));
  return brandList.filter(item => !listed.has(item.brand) &&
    query.terms.some(term => term.typed.some(word => searchWords(item.brand).join("").startsWith(word))) &&
    matchScore(searchIndex([item.brand, item.group, item.section, item.description]), query));
}

function productMatches(product) {
  if (!inCountry(product)) return false;
  if (promoOnly && !product.promo) return false;
  for (const [key, selected] of Object.entries(filterState)) {
    if (selected.size === 0) continue;
    const value = key === "seller" ? product.seller : key === "group" ? product.group : key === "category" ? product.category : product.brand;
    if (!selected.has(value)) return false;
  }
  return true;
}

function getVisibleProducts(query) {
  const scores = new Map();
  const result = products.filter(product => {
    if (!productMatches(product)) return false;
    scores.set(product, matchScore(productIndex(product), query));
    return scores.get(product) > 0;
  });
  const sort = document.getElementById("sortSelect").value;
  if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === "brand") result.sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));
  else result.sort((a, b) => scores.get(b) - scores.get(a) || Number(Boolean(b.promo)) - Number(Boolean(a.promo)) || (a.rank || 999) - (b.rank || 999));
  return result;
}

function arsChip(product) {
  const rate = escapeHTML(Number(product.ars) || ARS_DEFAULT_RATE);
  const name = escapeHTML(product.name);
  const link = escapeHTML(`${ARS_APP_URL}/?product=${encodeURIComponent(product.id)}&name=${encodeURIComponent(product.name)}&src=marketplace`);
  return `<a class="ars-chip" href="${link}" target="_blank" rel="noopener noreferrer" aria-label="Refer ${name} with ASSURICH Referrer Scheme and earn up to ${rate}%">
          <span class="ars-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg></span>
          <span class="ars-txt"><small>ARS reward</small><b>Earn ${rate}%</b></span>
          <span class="ars-arrow" aria-hidden="true">›</span>
        </a>`;
}

function productCard(product) {
  const tags = Array.isArray(product.tags) ? product.tags.slice(0, 3) : [];
  const description = String(product.description || "").trim();
  const url = quoteUrl(product);
  return `<article class="product-card${product.promo ? " has-promo" : ""}" data-product-card="${escapeHTML(product.id)}">
    <div class="product-visual">
      ${visualMarkup(product)}
      <span class="group-tag">${escapeHTML(groupLabel(product.group))}</span>
      ${Array.isArray(product.regions) && product.regions.join() === "MY" ? '<span class="region-badge">🇲🇾 Malaysia only</span>' : ""}
      ${product.promo ? `<span class="promo-ribbon">🔥 ${escapeHTML(product.promo)}</span>` : ""}
    </div>
    <div class="product-body">
      <p class="product-meta">${escapeHTML(productMeta(product))}</p>
      <h3 class="product-title">${escapeHTML(product.name)}</h3>
      <p class="product-description${description ? "" : " is-empty"}">${escapeHTML(description || "Description coming soon")}</p>
      ${priceMarkup(product)}
      <div class="product-tag-row">
        <div class="product-tags">${tags.map(tag => `<span class="product-tag">${escapeHTML(tag)}</span>`).join("")}</div>
        ${arsChip(product)}
      </div>
      <div class="product-card-bottom">
        <label class="compare-check"><input class="compare-input" type="checkbox" value="${escapeHTML(product.id)}" aria-label="Compare ${escapeHTML(product.name)}" ${selectedIds.has(product.id) ? "checked" : ""}><span>Compare</span></label>
      </div>
      <div class="product-actions">
        <button class="button button-ghost details-button" type="button" data-detail="${escapeHTML(product.id)}" aria-label="View details for ${escapeHTML(product.name)}">Details</button>
        <a class="button button-primary" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="Get a quote for ${escapeHTML(product.name)}">Get quote</a>
      </div>
    </div>
  </article>`;
}

function partnerCard() {
  const partnerUrl = quoteUrl(null);
  return `<article class="partner-card">
    <span class="partner-icon" aria-hidden="true">＋</span>
    <h3>Sell on ASSURICH Marketplace</h3>
    <p>Reach industrial buyers across ASEAN. Talk with our team about becoming a marketplace partner.</p>
    <a class="button button-ghost" href="${escapeHTML(partnerUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Become an ASSURICH Marketplace partner">Become a partner →</a>
  </article>`;
}

function brandCard(item) {
  return `<article class="partner-card brand-card">
    <p class="product-meta">${escapeHTML(item.section)} · ${escapeHTML(item.group)}</p>
    <h3>${escapeHTML(item.brand)}</h3>
    <p>${escapeHTML(item.description)}. Models are not listed online yet – ask our team for the range.</p>
    <a class="button button-primary" href="${escapeHTML(quoteUrl({ name: `${item.brand} product enquiry`, brand: item.brand }))}" target="_blank" rel="noopener noreferrer" aria-label="Get a quote for ${escapeHTML(item.brand)}">Get quote</a>
  </article>`;
}

const PAGE_STEP = 24;
let pageSize = PAGE_STEP;

function renderProducts() {
  const text = searchText();
  const query = parseQuery(text);
  const visible = getVisibleProducts(query);
  const brands = matchingBrands(query);
  const count = visible.length;
  const empty = count + brands.length === 0;
  document.getElementById("resultsCount").textContent = `${count} ${count === 1 ? "product" : "products"} of ${products.filter(inCountry).length}`;
  document.getElementById("emptyState").hidden = !empty;
  productGrid.hidden = empty;
  if (empty) {
    productGrid.innerHTML = "";
    const used = !text && filterState.group.has("Used Machinery");
    document.getElementById("emptyTitle").textContent = used ? "Used machinery: ask for current stock" : text ? `No products found for “${text}”` : "No matching products found";
    document.getElementById("emptyText").textContent = used ? "No used machines are listed online right now. Tell us the machine you need, or the one you want to sell, and our team will check." : "Tell us what you need and our team can help source it.";
    document.getElementById("sourceRequest").href = `https://wa.me/6598183419?text=${encodeURIComponent(used ? "Hello ASSURICH, I would like to ask about used machinery." : text ? `Hello ASSURICH, I am looking for: ${text}` : "Hello ASSURICH, I need help finding a product.")}`;
    document.getElementById("emptyQuote").href = quoteUrl(text ? { name: text } : null);
    return;
  }
  const shown = visible.slice(0, pageSize);
  const done = shown.length >= visible.length;
  productGrid.innerHTML = brands.map(brandCard).join("") + shown.map(productCard).join("") + (done ? partnerCard() : "");
  let more = document.getElementById("loadMore");
  if (!more) {
    more = document.createElement("button");
    more.id = "loadMore";
    more.type = "button";
    more.className = "button button-ghost load-more";
    more.addEventListener("click", () => { pageSize += PAGE_STEP; renderProducts(); });
    productGrid.insertAdjacentElement("afterend", more);
  }
  more.hidden = done;
  more.textContent = `Load more products (${visible.length - shown.length} more)`;
}

function renderFilterGroup(title, type, values, counts) {
  const rows = values.map(value => {
    const count = counts.get(value) || 0;
    if (type === "category" && count === 0) return "";
    return `<label class="filter-option">
      <input type="checkbox" data-filter-type="${escapeHTML(type)}" value="${escapeHTML(value)}" ${filterState[type].has(value) ? "checked" : ""}>
      <span>${escapeHTML(value)}</span><small>${count}</small>
    </label>`;
  }).join("");
  return rows ? `<section class="filter-group"><h3>${escapeHTML(title)}</h3>${rows}</section>` : "";
}

function renderFilters() {
  const available = products.filter(inCountry);
  const counts = (field, values) => new Map(values.map(value => [
    value,
    available.filter(product => product[field] === value).length
  ]));
  const groups = counts("group", MAIN_GROUPS);
  const categories = counts("category", Object.values(CATEGORIES).flat());
  const brands = counts("brand", [...new Set(products.map(product => product.brand))].sort((a, b) => a.localeCompare(b)));
  const sellers = counts("seller", ["official", "partner"]);
  filterGroups.innerHTML =
    renderFilterGroup("Main group", "group", MAIN_GROUPS, groups) +
    renderFilterGroup("Category", "category", Object.values(CATEGORIES).flat(), categories) +
    renderFilterGroup("Brand", "brand", [...brands.keys()], brands) +
    renderFilterGroup("Seller", "seller", ["official", "partner"], sellers);
  filterGroups.querySelectorAll('input[data-filter-type="seller"]').forEach(input => {
    const label = input.closest(".filter-option");
    const text = label.querySelector("span");
    text.textContent = input.value === "official" ? "Official" : "Partner";
  });
}

function renderCategoryChips() {
  const container = document.getElementById("categoryChips");
  const chips = [
    { type: "all", label: "All" },
    { type: "promotions", label: "🔥 Promotions" },
    ...MAIN_GROUPS.map(group => ({ type: "group", value: group, label: group }))
  ];
  container.innerHTML = chips.map(chip => {
    const active = chip.type === "all" ? !promoOnly && filterState.group.size === 0 :
      chip.type === "promotions" ? promoOnly :
      filterState.group.size === 1 && filterState.group.has(chip.value);
    return `<button class="category-chip" type="button" data-chip-type="${escapeHTML(chip.type)}"${chip.value ? ` data-chip-value="${escapeHTML(chip.value)}"` : ""} aria-pressed="${active}">${escapeHTML(chip.label)}</button>`;
  }).join("");
  /* Second row: the types inside the chosen group */
  const row = document.getElementById("typeChips");
  const group = filterState.group.size === 1 ? [...filterState.group][0] :
    filterState.group.size === 0 && filterState.category.size === 1 ? MAIN_GROUPS.find(name => CATEGORIES[name].includes([...filterState.category][0])) : "";
  const types = group ? CATEGORIES[group].filter(type => products.some(product => product.group === group && product.category === type && inCountry(product))) : [];
  row.hidden = types.length < 2;
  row.innerHTML = row.hidden ? "" : [{ value: "", label: `All ${group}` }, ...types.map(type => ({ value: type, label: type }))].map(type => {
    const active = type.value ? filterState.category.has(type.value) : filterState.category.size === 0;
    return `<button class="category-chip type-chip" type="button" data-type-group="${escapeHTML(group)}" data-type-value="${escapeHTML(type.value)}" aria-pressed="${active}">${escapeHTML(type.label)}</button>`;
  }).join("");
}

function updateResults() {
  pageSize = PAGE_STEP;
  renderProducts();
  renderCategoryChips();
}

/* Promotions: a slow, endless row of promo products (pauses on hover/touch, swipe or use the arrows) */
function promoItems() {
  const items = [];
  const seen = new Set();
  PROMOS.forEach(promo => {
    const product = products.find(item => item.id === promo.productId);
    if (!product || seen.has(product.id) || !inCountry(product)) return;
    seen.add(product.id);
    items.push({ product, offer: promo.short, accent: promo.accent });
  });
  products.filter(product => product.promo && !seen.has(product.id) && inCountry(product))
    .sort((a, b) => (a.rank || 999) - (b.rank || 999))
    .forEach(product => { seen.add(product.id); items.push({ product, offer: product.promo, accent: "" }); });
  return items;
}

function promoCardMarkup({ product, offer, accent }, clone) {
  const color = /^#[0-9a-f]{6}$/i.test(accent || "") ? accent : "#ff5964";
  const image = safeImage(product.image);
  const visual = image ? `<img src="${escapeHTML(image.startsWith("https:") ? image.replace("-large_default/", "-home_default/") : image)}" alt="${escapeHTML(productAlt(product))}" loading="lazy">`
    : fallbackVisual(product);
  return `<article class="promo-item" style="--promo-accent:${color}"${clone ? ' aria-hidden="true"' : ""}>
    <button class="promo-item-open" type="button" data-detail="${escapeHTML(product.id)}"${clone ? ' tabindex="-1"' : ""} aria-label="View ${escapeHTML(product.brand)} ${escapeHTML(product.name)}">
      <span class="promo-item-visual">${visual}</span>
      <span class="promo-item-offer">🔥 ${escapeHTML(offer)}</span>
      <span class="promo-item-brand">${escapeHTML(product.brand)} · ${escapeHTML(product.group)}</span>
      <strong class="promo-item-name">${escapeHTML(product.name)}</strong>
    </button>
    <a class="promo-item-claim" href="${escapeHTML(quoteUrl(product, offer))}" target="_blank" rel="noopener"${clone ? ' tabindex="-1"' : ""}>Ask Promo Price →</a>
  </article>`;
}

const promoRail = { pos: 0, paused: false, resumeAt: 0, last: 0, frame: 0 };
function refreshPromos() {
  const items = promoItems();
  document.querySelector(".promotions-section").hidden = !items.length;
  const track = document.getElementById("promoTrack");
  const one = items.map(item => promoCardMarkup(item, false)).join("");
  const copy = items.map(item => promoCardMarkup(item, true)).join("");
  track.innerHTML = one + copy;
  promoRail.pos = 0;
  document.getElementById("promoViewport").scrollLeft = 0;
}

function schedulePromo() {
  if (promoRail.frame || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const viewport = document.getElementById("promoViewport");
  const track = document.getElementById("promoTrack");
  const SPEED = 34; // px per second
  const step = now => {
    const dt = promoRail.last ? Math.min(now - promoRail.last, 64) : 0;
    promoRail.last = now;
    const half = track.scrollWidth / 2;
    if (!promoRail.paused && now >= promoRail.resumeAt && !document.hidden && half > viewport.clientWidth) {
      promoRail.pos += SPEED * dt / 1000;
      if (promoRail.pos >= half) promoRail.pos -= half;
      viewport.scrollLeft = promoRail.pos;
    } else {
      promoRail.pos = viewport.scrollLeft;
      if (half && promoRail.pos >= half) { promoRail.pos -= half; viewport.scrollLeft = promoRail.pos; }
    }
    promoRail.frame = requestAnimationFrame(step);
  };
  promoRail.frame = requestAnimationFrame(step);
}

function nudgePromo(direction) {
  const viewport = document.getElementById("promoViewport");
  const card = viewport.querySelector(".promo-item");
  const half = document.getElementById("promoTrack").scrollWidth / 2;
  const width = card ? card.getBoundingClientRect().width + 14 : 300;
  let target = viewport.scrollLeft + direction * width;
  if (target < 0) { viewport.scrollLeft += half; target += half; }
  promoRail.resumeAt = performance.now() + 2500;
  viewport.scrollTo({ left: target, behavior: "smooth" });
}

function updateCountdown() {
  const box = document.getElementById("promoCountdown");
  if (box && box.parentElement) box.parentElement.hidden = true; // approved 15 Dec 2026: no countdown
  return;
  const remaining = new Date(PROMO_END).getTime() - Date.now();
  const output = document.getElementById("promoCountdown");
  if (!Number.isFinite(remaining) || remaining <= 0) {
    output.textContent = "Offer period ended";
    return;
  }
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor(remaining % 86400000 / 3600000);
  const minutes = Math.floor(remaining % 3600000 / 60000);
  output.textContent = `Ends in ${days}d ${hours}h ${minutes}m`;
}

function openFilterDrawer(open) {
  filterSidebar.classList.toggle("is-open", open);
  filterSidebar.setAttribute("aria-hidden", String(!open));
  filterBackdrop.hidden = !open;
  document.getElementById("filterOpen").setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("filters-open", open);
  if (open) document.getElementById("filterClose").focus();
  else document.getElementById("filterOpen").focus();
}

function syncFilterDrawer() {
  const isMobile = window.matchMedia("(max-width: 860px)").matches;
  const isOpen = filterSidebar.classList.contains("is-open");
  if (!isMobile) {
    filterSidebar.classList.remove("is-open");
    filterSidebar.setAttribute("aria-hidden", "false");
    filterBackdrop.hidden = true;
    document.getElementById("filterOpen").setAttribute("aria-expanded", "false");
    document.body.classList.remove("filters-open");
  } else {
    filterSidebar.setAttribute("aria-hidden", String(!isOpen));
  }
}

function specValue(product, key) {
  return product.specs?.[key] || (key === "Model" ? product.model : "");
}

function specRows(product) {
  const specs = product.specs && typeof product.specs === "object" && !Array.isArray(product.specs) ? product.specs : {};
  const keys = ["Model", ...Object.keys(specs).filter(key => key !== "Model")].filter(key => String(specValue(product, key) ?? "").trim() !== "");
  return keys.map(key => {
    const value = specValue(product, key);
    const empty = value === undefined || value === null || String(value).trim() === "";
    return `<tr><th scope="row">${escapeHTML(key)}</th><td class="${empty ? "spec-empty" : ""}">${empty ? "—" : escapeHTML(value)}</td></tr>`;
  }).join("");
}

function detailVisual(product) {
  const images = Array.isArray(product.images) ? product.images.map(safeAssetPath).filter(Boolean) : [];
  if (!images.length) return visualMarkup(product, true);
  const thumbs = images.length > 1
    ? `<div class="detail-thumbs">${images.map((src, i) => `<button type="button" class="detail-thumb${i ? "" : " is-active"}" data-src="${escapeHTML(src)}" aria-label="Image ${i + 1}"><img src="${escapeHTML(src)}" alt="" loading="lazy"></button>`).join("")}</div>`
    : "";
  return `<img class="detail-photo is-gallery" src="${escapeHTML(images[0])}" alt="${escapeHTML(productAlt(product))}" data-image-of="${escapeHTML(product.id)}">${thumbs}`;
}

function detailExtras(product) {
  const items = Array.isArray(product.details) ? product.details.filter(Boolean).slice(0, 12) : [];
  if (!items.length) return "";
  return items.length === 1 && items[0].length > 120
    ? `<p class="detail-more">${escapeHTML(items[0])}</p>`
    : `<ul class="detail-list">${items.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>`;
}

function safeDatasheet(value) {
  if (safeAssetPath(value)) return value;
  return /^https:\/\/(drive\.google\.com|insitools\.com|robota1\.com)\/[^\s"'<>]+$/.test(String(value || "")) ? value : "";
}

function datasheetLinks(product) {
  const sheets = Array.isArray(product.datasheets) ? product.datasheets.filter(sheet => safeDatasheet(sheet.file)) : [];
  if (!sheets.length) return "";
  return `<div class="datasheet-row">${sheets.map(sheet => `<a class="datasheet-link" href="${escapeHTML(sheet.file)}" target="_blank" rel="noopener">📄 Download ${escapeHTML(sheet.label)} (PDF)</a>`).join("")}</div>`;
}

function openDetails(id) {
  const product = products.find(item => item.id === id);
  if (!product) {
    statusMessage.textContent = "That product could not be found. Please refresh the product list.";
    return;
  }
  const description = String(product.description || "").trim();
  const brand = brandList.find(item => item.brand === product.brand);
  /* A brand's own site is linked only for sole agencies ("yes") and our OEM brands ("oem") */
  const brandUrl = brand && (brand.sole_agent === "yes" || brand.sole_agent === "oem") ? safeExternalUrl(brand.website) : "";
  const brandLabel = brand?.sole_agent === "oem" ? "Official OEM site ↗" : "Official brand site ↗";
  const content = document.getElementById("detailContent");
  content.innerHTML = `<div class="detail-layout">
    <div class="detail-visual">${detailVisual(product)}</div>
    <div class="detail-copy">
      <p class="product-meta">${escapeHTML(productMeta(product))}</p>
      <h2 id="detailTitle">${escapeHTML(product.name)}</h2>
      ${priceMarkup(product, true)}
      <p class="${description ? "" : "is-empty"}">${escapeHTML(description || "Description coming soon")}</p>
      ${detailExtras(product)}
      <h3 class="spec-title">Specifications</h3>
      <table class="spec-table"><tbody>${specRows(product)}</tbody></table>
      ${datasheetLinks(product)}
      ${videoMarkup(product)}
      <div class="detail-actions">
        <a class="button button-primary" href="${escapeHTML(quoteUrl(product))}" target="_blank" rel="noopener noreferrer" aria-label="Request a quote and free ROI study for ${escapeHTML(product.name)}">Request quote + free ROI study →</a>
        ${arsChip(product)}
        ${brandUrl ? `<a class="button button-ghost" href="${escapeHTML(brandUrl)}" target="_blank" rel="noopener noreferrer">${brandLabel}</a>` : ""}
      </div>
    </div>
  </div>`;
  if (!detailDialog.open) detailDialog.showModal();
}

function syncCompareBar() {
  const count = selectedIds.size;
  document.getElementById("compareCount").textContent = String(count);
  document.getElementById("compareBar").hidden = count === 0;
}

function selectedProducts() {
  return products.filter(product => selectedIds.has(product.id));
}

function renderComparison() {
  const chosen = selectedProducts();
  if (chosen.length < 1 || chosen.length > 3) return;
  const rows = [
    ["Brand", item => item.brand],
    ["Main group", item => item.group],
    ["Category", item => item.category],
    ["Description", item => item.description || "—"],
    ...SPEC_FIELDS.map(field => [field, item => specValue(item, field) || "—"])
  ];
  const header = `<thead><tr><th scope="col">Feature</th>${chosen.map(product => `<th scope="col">${escapeHTML(product.name)}</th>`).join("")}</tr></thead>`;
  const body = `<tbody>${rows.map(([label, getter]) => `<tr><th scope="row">${escapeHTML(label)}</th>${chosen.map(product => {
    const value = String(getter(product) ?? "—");
    return `<td class="${value === "—" ? "spec-empty" : ""}">${escapeHTML(value)}</td>`;
  }).join("")}</tr>`).join("")}</tbody>`;
  document.getElementById("compareTable").innerHTML = `<table class="compare-table">${header}${body}</table>`;
}

function openComparison() {
  if (selectedIds.size < 1 || selectedIds.size > 3) return;
  renderComparison();
  if (!compareDialog.open) compareDialog.showModal();
}

function clearAllFilters() {
  Object.values(filterState).forEach(set => set.clear());
  promoOnly = false;
  document.getElementById("productSearch").value = "";
  const url = new URL(window.location.href);
  url.searchParams.delete("cat");
  url.searchParams.delete("brand");
  url.searchParams.delete("q");
  history.replaceState(null, "", url);
  filterGroups.querySelectorAll('input[type="checkbox"]').forEach(input => { input.checked = false; });
  updateResults();
}

function applyDeepLink() {
  const params = new URLSearchParams(window.location.search);
  const category = CATEGORY_ALIASES[params.get("cat")] || params.get("cat");
  const query = params.get("q");
  if (category) {
    if (MAIN_GROUPS.includes(category)) filterState.group.add(category);
    else {
      const parent = MAIN_GROUPS.find(name => CATEGORIES[name].includes(category));
      if (parent) { filterState.group.add(parent); filterState.category.add(category); }
    }
  }
  const brand = params.get("brand");
  if (brand) {
    const wanted = searchWords(brand).join("");
    const match = products.find(product => searchWords(product.brand).join("") === wanted);
    if (match) filterState.brand.add(match.brand);
    else if (!query) document.getElementById("productSearch").value = brand;
  }
  if (query) document.getElementById("productSearch").value = query;
}

function closeOpenLayers() {
  if (filterSidebar.classList.contains("is-open")) {
    openFilterDrawer(false);
    return true;
  }
  if (detailDialog.open) {
    detailDialog.close();
    return true;
  }
  if (compareDialog.open) {
    compareDialog.close();
    return true;
  }
  return false;
}

/* brands.csv: section,group,brand,description,website,sole_agent */
async function loadBrands() {
  try {
    const response = await fetch("brands.csv");
    if (!response.ok) throw new Error(`Brand list request failed (${response.status}).`);
    const [head, ...rows] = (await response.text()).replace(/^\uFEFF/, "").trim().split(/\r?\n/).map(line =>
      [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(cell => (cell[1]?.replace(/""/g, '"') ?? cell[2]).trim()));
    brandList = rows.map(row => Object.fromEntries(head.map((name, i) => [name, row[i] || ""])));
  } catch (error) {
    console.warn("Brand list is unavailable:", error);
  }
}

/* Structured data for search engines (no prices or ratings) */
function renderStructuredData() {
  const page = new URL("/marketplace", location.origin).href; // never the product canonical, or links become ?product=A?product=B
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "ASSURICH Marketplace products",
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => {
      const image = safeImage(product.image);
      return {
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Product",
          name: product.name,
          url: `${page}?product=${encodeURIComponent(product.id)}`,
          ...(product.brand === "Unbranded" ? {} : { brand: { "@type": "Brand", name: product.brand } }),
          category: `${product.group} > ${product.category}`,
          ...(product.model ? { model: product.model } : {}),
          ...(image ? { image: new URL(image, page).href } : {})
        }
      };
    })
  });
  document.head.append(script);
}

async function loadProducts() {
  try {
    const brandsReady = loadBrands();
    const response = await fetch("data/products.json", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Product list request failed (${response.status}).`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Product data must be a JSON array.");
    products = data.filter(item => item && typeof item.id === "string" && typeof item.name === "string");
    if (products.length !== data.length) console.warn("Some invalid product records were skipped.");
    await brandsReady;
    applyDeepLink();
    renderFilters();
    updateResults();
    refreshPromos();
    renderStructuredData();
    const linked = (new URLSearchParams(window.location.search).get("product") || "").replace(/^thema-/i, "manipulator-");
    if (linked && products.some(product => product.id === linked)) openDetails(linked);
    else if (filterState.group.size || filterState.brand.size) showResults();
    updateCountdown();
    window.setInterval(updateCountdown, 60000);
    schedulePromo();
  } catch (error) {
    console.error("Could not load Marketplace products:", error);
    document.getElementById("resultsCount").textContent = "Products could not be loaded.";
    statusMessage.textContent = "The product list is temporarily unavailable. Please refresh or contact our team.";
    productGrid.hidden = true;
  }
}

document.getElementById("productSearch").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = window.setTimeout(updateResults, 150);
});
document.getElementById("headerQuote").href = quoteUrl(null);
document.getElementById("productSearch").addEventListener("keydown", event => {
  if (event.key === "Escape") event.currentTarget.blur();
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !/input|textarea|select/i.test(document.activeElement.tagName)) {
    event.preventDefault();
    document.getElementById("productSearch").focus();
  }
  if (event.key === "Escape") {
    if (closeOpenLayers()) event.preventDefault();
  }
});
const countrySelect = document.getElementById("countrySelect");
try {
  const saved = localStorage.getItem(COUNTRY_KEY);
  if (COUNTRIES[saved]) country = saved;
} catch { /* storage blocked: start with all countries */ }
countrySelect.value = country;
countrySelect.addEventListener("change", () => {
  country = countrySelect.value;
  try { localStorage.setItem(COUNTRY_KEY, country); } catch { /* storage blocked: works for this visit only */ }
  if (!products.length) return;
  renderFilters();
  updateResults();
  refreshPromos();
});
document.getElementById("sortSelect").addEventListener("change", renderProducts);
document.getElementById("clearFilters").addEventListener("click", clearAllFilters);
document.getElementById("filterOpen").addEventListener("click", () => openFilterDrawer(true));
document.getElementById("filterClose").addEventListener("click", () => openFilterDrawer(false));
filterBackdrop.addEventListener("click", () => openFilterDrawer(false));
window.addEventListener("resize", syncFilterDrawer);
syncFilterDrawer();

filterGroups.addEventListener("change", event => {
  const input = event.target.closest('input[type="checkbox"][data-filter-type]');
  if (!input) return;
  const selected = filterState[input.dataset.filterType];
  if (!selected) return;
  if (input.checked) selected.add(input.value);
  else selected.delete(input.value);
  promoOnly = false;
  updateResults();
});

document.getElementById("categoryChips").addEventListener("click", event => {
  const chip = event.target.closest(".category-chip");
  if (!chip) return;
  const type = chip.dataset.chipType;
  if (type === "all") clearAllFilters();
  else if (type === "promotions") {
    promoOnly = !promoOnly;
    updateResults();
  } else {
    filterState.group.clear();
    filterState.category.clear();
    if (!chip.getAttribute("aria-pressed").includes("true")) filterState.group.add(chip.dataset.chipValue);
    promoOnly = false;
    syncFilterChecks();
    updateResults();
    if (filterState.group.has("Used Machinery")) showResults();
  }
});

/* Links to a category or brand land on the products, below the promotions */
function showResults() {
  const top = document.getElementById("resultsCount").getBoundingClientRect().top + window.scrollY;
  const bar = document.getElementById("categoryChips").parentElement.getBoundingClientRect();
  window.scrollTo(0, top - Math.max(150, bar.height + 130));
}

function syncFilterChecks() {
  filterGroups.querySelectorAll('input[type="checkbox"]').forEach(input => { input.checked = filterState[input.dataset.filterType].has(input.value); });
}

document.getElementById("typeChips").addEventListener("click", event => {
  const chip = event.target.closest(".type-chip");
  if (!chip) return;
  filterState.group = new Set([chip.dataset.typeGroup]);
  filterState.category = new Set(chip.dataset.typeValue ? [chip.dataset.typeValue] : []);
  syncFilterChecks();
  updateResults();
});

/* A photo that fails to load falls back to the brand logo or placeholder */
document.addEventListener("error", event => {
  const product = products.find(item => item.id === event.target.dataset?.imageOf);
  if (product) event.target.outerHTML = fallbackVisual(product);
}, true);

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-detail]");
  if (button) openDetails(button.dataset.detail);
});

productGrid.addEventListener("change", event => {
  const checkbox = event.target.closest(".compare-input");
  if (!checkbox) return;
  const id = checkbox.value;
  if (checkbox.checked && !selectedIds.has(id) && selectedIds.size >= 3) {
    checkbox.checked = false;
    statusMessage.textContent = "You can compare up to 3 products at a time.";
    return;
  }
  statusMessage.textContent = "";
  if (checkbox.checked) selectedIds.add(id);
  else selectedIds.delete(id);
  syncCompareBar();
});

document.getElementById("clearCompare").addEventListener("click", () => {
  selectedIds.clear();
  productGrid.querySelectorAll(".compare-input").forEach(input => { input.checked = false; });
  syncCompareBar();
});
document.getElementById("openCompare").addEventListener("click", openComparison);

document.querySelectorAll("[data-close-dialog]").forEach(button => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
[detailDialog, compareDialog].forEach(dialog => {
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
});

detailDialog.addEventListener("close", () => detailDialog.querySelector(".detail-video")?.remove()); /* stop the video */

document.getElementById("promoPrev").addEventListener("click", () => nudgePromo(-1));
document.getElementById("promoNext").addEventListener("click", () => nudgePromo(1));
const promoViewport = document.getElementById("promoViewport");
promoViewport.addEventListener("click", event => {
  const button = event.target.closest("[data-detail]");
  if (button) openDetails(button.dataset.detail);
});
promoViewport.addEventListener("mouseenter", () => { promoRail.paused = true; });
promoViewport.addEventListener("mouseleave", () => { promoRail.paused = false; });
promoViewport.addEventListener("focusin", () => { promoRail.paused = true; });
promoViewport.addEventListener("focusout", () => { promoRail.paused = false; });
["touchstart", "wheel"].forEach(type => promoViewport.addEventListener(type, () => { promoRail.resumeAt = performance.now() + 3000; }, { passive: true }));
promoViewport.addEventListener("touchmove", () => { promoRail.resumeAt = performance.now() + 3000; }, { passive: true });

loadProducts();

document.addEventListener("click", event => {
  const thumb = event.target.closest(".detail-thumb");
  if (!thumb) return;
  const photo = thumb.closest(".detail-visual")?.querySelector(".detail-photo");
  if (photo) photo.src = thumb.dataset.src;
  thumb.parentElement.querySelectorAll(".detail-thumb").forEach(btn => btn.classList.toggle("is-active", btn === thumb));
});
