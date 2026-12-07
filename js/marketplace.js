const ARS_APP_URL = "https://ars.assurich.com";   // ASSURICH Referrer Scheme app
const ARS_DEFAULT_RATE = 5;                         // % used when a product has no "ars" value
const ARS_ENABLED = false;                         // set to true once ARS_APP_URL is live

/* Edit CATEGORIES and PROMOS here; add or update listings in data/products.json. */
const CATEGORIES = {
  "Robotics / Automation": ["AGV", "Cobot", "Manipulator"],
  "On-site Machine Tools": ["Portable (Insitu) Machines", "Machine Tools", "Tube Expanders & Maintenance Tools"],
  "Engine Rebuilding": ["Engine Rebuilding Equipment", "Surface Technology & Coating"],
  "Material Handling": ["Scissor Lifts", "Vacuum Lifter", "Magnet Lifter", "Drum Handling", "Battery Stacker", "Material Handling Equipment"],
  "Industrial Parts": ["Dust Collector", "Shaft Rubber Coupling"]
};

const PROMO_END = "2027-01-05T23:59:59+08:00";

const PROMOS = [
  {
    id: "robot-welding",
    label: "Featured robotics offer",
    title: "Make every weld count",
    subtitle: "Bring collaborative welding automation to your production line with support from our engineering team.",
    short: "Free installation",
    image: "images/brands/crp.png",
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
    productId: "insitools-flange-facing"
  },
  {
    id: "lift-smarter",
    label: "Material handling offer",
    title: "Lift smarter. Work safer.",
    subtitle: "Improve ergonomics and material flow with dependable lifting solutions for your workplace.",
    short: "Extended warranty",
    image: "images/brands/edmolift.png",
    accent: "#e8b53e",
    productId: "edmolift-scissor-lift"
  },
  {
    id: "engine-workshop",
    label: "Engine rebuilding offer",
    title: "Build a better engine workshop",
    subtitle: "Plan your next workshop upgrade with precision equipment and a practical return-on-investment study.",
    short: "Complimentary ROI study",
    image: "images/assurich-logo.png",
    accent: "#8ab5ff",
    productId: "rottler-engine-rebuild"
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

let products = [];
let selectedIds = new Set();
let activePromo = 0;
let promoTimer = 0;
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
    "Robotics / Automation": "Robot A1",
    "On-site Machine Tools": "On-Site",
    "Engine Rebuilding": "Engine Rebuilding",
    "Material Handling": "Material Handling",
    "Industrial Parts": "Industrial Parts"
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
  return `images/brands/${product.logo.toLowerCase()}.png`;
}

function visualMarkup(product, detail = false) {
  const image = safeAssetPath(product.image);
  if (image) {
    return `<img class="${detail ? "detail-photo" : "product-photo"}" src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}" loading="lazy">`;
  }
  const logo = logoPath(product);
  if (logo) {
    return `<div class="product-logo-frame"><img src="${escapeHTML(logo)}" alt="${escapeHTML(product.brand)} logo" loading="lazy"></div>`;
  }
  return placeholderMarkup();
}

function productMatches(product, query) {
  if (promoOnly && !product.promo) return false;
  for (const [key, selected] of Object.entries(filterState)) {
    if (selected.size === 0) continue;
    const value = key === "seller" ? product.seller : key === "group" ? product.group : key === "category" ? product.category : product.brand;
    if (!selected.has(value)) return false;
  }
  if (!query) return true;
  const specValues = product.specs && typeof product.specs === "object" ? Object.values(product.specs) : [];
  const haystack = [
    product.name, product.brand, product.group, product.category, product.description,
    ...(Array.isArray(product.tags) ? product.tags : []),
    ...specValues
  ].join(" ").toLowerCase();
  return haystack.includes(query);
}

function getVisibleProducts() {
  const query = document.getElementById("productSearch").value.trim().toLowerCase();
  const result = products.filter(product => productMatches(product, query));
  const sort = document.getElementById("sortSelect").value;
  if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === "brand") result.sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));
  else result.sort((a, b) => Number(Boolean(b.promo)) - Number(Boolean(a.promo)) || (a.rank || 999) - (b.rank || 999));
  return result;
}

function arsChip(product) {
  if (!ARS_ENABLED) return "";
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
      ${product.promo ? `<span class="promo-ribbon">🔥 ${escapeHTML(product.promo)}</span>` : ""}
    </div>
    <div class="product-body">
      <p class="product-meta">${escapeHTML(product.brand)} · ${escapeHTML(product.category)}</p>
      <h3 class="product-title">${escapeHTML(product.name)}</h3>
      <p class="product-description${description ? "" : " is-empty"}">${escapeHTML(description || "Description coming soon")}</p>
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

function renderProducts() {
  const visible = getVisibleProducts();
  const count = visible.length;
  document.getElementById("resultsCount").textContent = `${count} ${count === 1 ? "product" : "products"} of ${products.length}`;
  document.getElementById("emptyState").hidden = count !== 0;
  productGrid.hidden = count === 0;
  if (!count) {
    productGrid.innerHTML = "";
    document.getElementById("sourceRequest").href = quoteUrl(null);
    return;
  }
  productGrid.innerHTML = visible.map(productCard).join("") + partnerCard();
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
  const counts = (field, values) => new Map(values.map(value => [
    value,
    products.filter(product => product[field] === value).length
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
}

function updateResults() {
  renderProducts();
  renderCategoryChips();
}

function renderPromoDots() {
  document.getElementById("promoDots").innerHTML = PROMOS.map((promo, index) =>
    `<button class="promo-dot" type="button" data-promo-index="${index}" aria-label="Show promotion ${index + 1}: ${escapeHTML(promo.title)}" aria-current="${index === activePromo}"></button>`
  ).join("");
}

function renderPromoCards() {
  document.getElementById("promoCards").innerHTML = PROMOS.map((promo, index) => {
    const product = products.find(item => item.id === promo.productId);
    if (!product) return "";
    return `<button class="promo-card" type="button" data-promo-index="${index}" aria-label="Show ${escapeHTML(promo.title)} promotion">
      <strong>${escapeHTML(product.name)}</strong>
      <span class="promo-card-offer">🔥 ${escapeHTML(promo.short)}</span>
      <span class="promo-card-group">${escapeHTML(product.group)}</span>
    </button>`;
  }).join("");
}

function renderPromo(index) {
  if (!PROMOS.length) return;
  activePromo = (index + PROMOS.length) % PROMOS.length;
  const promo = PROMOS[activePromo];
  const product = products.find(item => item.id === promo.productId);
  if (!product) {
    statusMessage.textContent = `Promotion product "${promo.productId}" is missing from data/products.json.`;
    return;
  }
  const banner = document.getElementById("promoBanner");
  const accent = /^#[0-9a-f]{6}$/i.test(promo.accent) ? promo.accent : "#e8b53e";
  banner.style.setProperty("--promo-accent", accent);
  document.getElementById("promoLabel").textContent = promo.label;
  document.getElementById("promoCategory").textContent = `${product.group} · ${product.category}`;
  document.getElementById("promoTitle").textContent = promo.title;
  document.getElementById("promoSubtitle").textContent = promo.subtitle;
  document.getElementById("promoOffer").textContent = `🔥 ${promo.short}`;
  const image = safeAssetPath(promo.image) || safeAssetPath(logoPath(product)) || "images/assurich-logo.png";
  const promoImage = document.getElementById("promoImage");
  promoImage.src = image;
  promoImage.alt = `${product.brand} ${product.name}`;
  document.getElementById("promoClaim").href = quoteUrl(product, promo.short);
  document.getElementById("promoView").dataset.detail = product.id;
  renderPromoDots();
}

function schedulePromo() {
  clearTimeout(promoTimer);
  promoTimer = window.setTimeout(() => {
    if (!document.hidden) renderPromo(activePromo + 1);
    schedulePromo();
  }, 5500);
}

function updateCountdown() {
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

function productVisualForDetail(product) {
  const image = safeAssetPath(product.image);
  if (image) return `<img class="detail-photo" src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}" loading="lazy">`;
  return visualMarkup(product, true);
}

function specRows(product) {
  const specs = product.specs && typeof product.specs === "object" && !Array.isArray(product.specs) ? product.specs : {};
  const keys = [...SPEC_FIELDS, ...Object.keys(specs).filter(key => !SPEC_FIELDS.includes(key))];
  return keys.map(key => {
    const value = specs[key];
    const empty = value === undefined || value === null || String(value).trim() === "";
    return `<tr><th scope="row">${escapeHTML(key)}</th><td class="${empty ? "spec-empty" : ""}">${empty ? "—" : escapeHTML(value)}</td></tr>`;
  }).join("");
}

function openDetails(id) {
  const product = products.find(item => item.id === id);
  if (!product) {
    statusMessage.textContent = "That product could not be found. Please refresh the product list.";
    return;
  }
  const description = String(product.description || "").trim();
  const brandUrl = safeExternalUrl(product.url);
  const content = document.getElementById("detailContent");
  content.innerHTML = `<div class="detail-layout">
    <div class="detail-visual">${productVisualForDetail(product)}</div>
    <div class="detail-copy">
      <p class="product-meta">${escapeHTML(product.brand)} · ${escapeHTML(product.category)}</p>
      <h2 id="detailTitle">${escapeHTML(product.name)}</h2>
      <p class="${description ? "" : "is-empty"}">${escapeHTML(description || "Description coming soon")}</p>
      <h3 class="spec-title">Specifications</h3>
      <table class="spec-table"><tbody>${specRows(product)}</tbody></table>
      <div class="detail-actions">
        <a class="button button-primary" href="${escapeHTML(quoteUrl(product))}" target="_blank" rel="noopener noreferrer" aria-label="Request a quote and free ROI study for ${escapeHTML(product.name)}">Request quote + free ROI study →</a>
        ${arsChip(product)}
        ${brandUrl ? `<a class="button button-ghost" href="${escapeHTML(brandUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${escapeHTML(product.brand)} website">Brand website ↗</a>` : ""}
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
    ...SPEC_FIELDS.map(field => [field, item => item.specs && item.specs[field] || "—"])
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
  url.searchParams.delete("q");
  history.replaceState(null, "", url);
  filterGroups.querySelectorAll('input[type="checkbox"]').forEach(input => { input.checked = false; });
  updateResults();
}

function applyDeepLink() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get("cat");
  const query = params.get("q");
  if (category) {
    if (MAIN_GROUPS.includes(category)) filterState.group.add(category);
    else if (Object.values(CATEGORIES).flat().includes(category)) filterState.category.add(category);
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

async function loadProducts() {
  try {
    const response = await fetch("data/products.json", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Product list request failed (${response.status}).`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Product data must be a JSON array.");
    products = data.filter(item => item && typeof item.id === "string" && typeof item.name === "string");
    if (products.length !== data.length) console.warn("Some invalid product records were skipped.");
    applyDeepLink();
    renderFilters();
    updateResults();
    renderPromoCards();
    renderPromo(0);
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
    if (!chip.getAttribute("aria-pressed").includes("true")) filterState.group.add(chip.dataset.chipValue);
    promoOnly = false;
    filterGroups.querySelectorAll('input[data-filter-type="group"]').forEach(input => { input.checked = filterState.group.has(input.value); });
    updateResults();
  }
});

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

document.getElementById("promoPrev").addEventListener("click", () => { renderPromo(activePromo - 1); schedulePromo(); });
document.getElementById("promoNext").addEventListener("click", () => { renderPromo(activePromo + 1); schedulePromo(); });
document.getElementById("promoDots").addEventListener("click", event => {
  const button = event.target.closest("[data-promo-index]");
  if (!button) return;
  renderPromo(Number(button.dataset.promoIndex));
  schedulePromo();
});
document.getElementById("promoCards").addEventListener("click", event => {
  const button = event.target.closest("[data-promo-index]");
  if (!button) return;
  renderPromo(Number(button.dataset.promoIndex));
  schedulePromo();
});
document.getElementById("promoView").addEventListener("click", event => openDetails(event.currentTarget.dataset.detail));
const promoBanner = document.getElementById("promoBanner");
let promoTouchStart = null;
promoBanner.addEventListener("pointerdown", event => { promoTouchStart = event.clientX; });
promoBanner.addEventListener("pointerup", event => {
  if (promoTouchStart === null) return;
  const distance = event.clientX - promoTouchStart;
  promoTouchStart = null;
  if (Math.abs(distance) > 45) {
    renderPromo(activePromo + (distance < 0 ? 1 : -1));
    schedulePromo();
  }
});
promoBanner.addEventListener("pointerleave", () => { promoTouchStart = null; });

loadProducts();
