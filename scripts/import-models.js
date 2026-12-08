#!/usr/bin/env node
/* Merge data/models-template.csv into data/products.json.
   Usage: node scripts/import-models.js [file.csv]
   - A row whose brand+model is already listed is skipped; on the existing product only
     blank model / source_url / image fields are filled, nothing is overwritten.
   - regions: country codes separated by "|" (e.g. MY or SG|MY). Blank = all countries.
   - ars: referral % for this product. Blank = default rate. */
"use strict";
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const csvPath = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, "data", "models-template.csv");
const jsonPath = path.join(root, "data", "products.json");
const COUNTRIES = ["SG", "MY", "TH", "ID", "VN", "PH"];

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.some(v => v.trim()));
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] || "").trim()])));
}

const squash = value => String(value || "").toLowerCase().replace(/[^a-z0-9+]/g, "");
const slug = value => String(value || "").toLowerCase().replace(/\+/g, "-plus").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const keyOf = item => `${squash(item.brand)}|${squash(item.model || item.name)}`;

const raw = fs.readFileSync(jsonPath, "utf8");
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
const products = JSON.parse(raw);
const ids = new Set(products.map(p => p.id));
const byKey = new Map(products.map(p => [keyOf(p), p]));
let rank = Math.max(100, ...products.map(p => p.rank || 0));
let added = 0, skipped = 0;

for (const [index, row] of parseCsv(fs.readFileSync(csvPath, "utf8")).entries()) {
  const line = index + 2;
  if (!row.brand || !row.name || !row.category || !row.group) {
    console.warn(`Line ${line}: brand, name, category and group are required - ignored.`);
    continue;
  }
  const regions = row.regions ? row.regions.toUpperCase().split(/[|;\s]+/).filter(Boolean) : [];
  const unknown = regions.filter(code => !COUNTRIES.includes(code));
  if (unknown.length) {
    console.warn(`Line ${line}: unknown region ${unknown.join(", ")} - ignored.`);
    continue;
  }
  const existing = byKey.get(keyOf(row)) ||
    /* older entries have no "model": compare with a model code at the end of the name */
    products.find(p => !p.model && row.model && squash(p.brand) === squash(row.brand) && squash(p.name).endsWith(squash(row.model)));
  if (existing) {
    for (const field of ["model", "source_url", "image"]) if (!existing[field] && row[field]) existing[field] = row[field];
    skipped++;
    continue;
  }
  const base = slug(`${row.brand} ${row.model || row.name}`);
  let id = base;
  for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
  const logo = slug(row.brand);
  const product = {
    id,
    name: row.name,
    brand: row.brand,
    model: row.model,
    group: row.group,
    category: row.category,
    description: "",
    image: row.image,
    logo: fs.existsSync(path.join(root, "images", "brands", `${logo}.png`)) ? logo : "",
    tags: [],
    specs: {},
    promo: "",
    seller: "official",
    url: "",
    source_url: row.source_url,
    rank: ++rank
  };
  if (regions.length) product.regions = regions;
  if (Number(row.ars) > 0) product.ars = Number(row.ars);
  products.push(product);
  ids.add(id);
  byKey.set(keyOf(product), product);
  added++;
}

/* Same layout as the hand-written file: two spaces, short arrays on one line, original line endings */
const output = JSON.stringify(products, null, 2)
  .replace(/\[\n\s+("(?:[^"\\]|\\.)*"(?:,\n\s+"(?:[^"\\]|\\.)*")*)\n\s+\]/g, (_, items) => `[${items.replace(/,\n\s+/g, ", ")}]`) + "\n";
fs.writeFileSync(jsonPath, output.replace(/\n/g, eol));
console.log(`Added ${added}, skipped ${skipped} duplicate(s). Total ${products.length} products.`);
