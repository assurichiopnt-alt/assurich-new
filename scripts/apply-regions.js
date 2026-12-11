#!/usr/bin/env node
/* Merge data/regions-todo.csv (id,brand,name,regions) into data/products.json.
   Usage: node scripts/apply-regions.js [file.csv]
   - regions: country codes separated by "|" (e.g. MY or SG|MY). Blank = all countries.
   - The CSV decides: a blank cell removes the product's "regions". Products not in the CSV are left alone.
   - Any error stops the run before products.json is written. */
"use strict";
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const csvPath = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, "data", "regions-todo.csv");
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
  return rows.filter(r => r.some(v => v.trim()));
}

const raw = fs.readFileSync(jsonPath, "utf8");
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
const products = JSON.parse(raw);
const byId = new Map(products.map(p => [p.id, p]));
const [head = [], ...rows] = parseCsv(fs.readFileSync(csvPath, "utf8"));
const names = head.map(h => h.trim());
const idCol = names.indexOf("id"), regionCol = names.indexOf("regions");
const errors = [];
if (idCol < 0 || regionCol < 0) errors.push('The CSV needs the columns "id" and "regions" (saved as comma-separated UTF-8).');

let changed = 0;
if (!errors.length) rows.forEach((row, i) => {
  const id = (row[idCol] || "").trim();
  const product = byId.get(id);
  if (!product) return errors.push(`Row ${i + 2}: unknown product id "${id}".`);
  const codes = (row[regionCol] || "").toUpperCase().split(/[|;,\s]+/).filter(Boolean);
  const unknown = codes.filter(code => !COUNTRIES.includes(code));
  if (unknown.length) return errors.push(`Row ${i + 2} (${id}): unknown region ${unknown.join(", ")}.`);
  const regions = COUNTRIES.filter(code => codes.includes(code));
  const before = JSON.stringify(product.regions);
  if (regions.length) product.regions = regions;
  else delete product.regions;
  if (JSON.stringify(product.regions) !== before) changed++;
});

if (errors.length) {
  console.error(errors.join("\n") + "\nNothing was changed.");
  process.exit(1);
}
if (changed) fs.writeFileSync(jsonPath, JSON.stringify(products, null, 1).replace(/\n/g, eol) + (raw.endsWith("\n") ? eol : ""));
console.log(`${changed} product(s) updated.`);
