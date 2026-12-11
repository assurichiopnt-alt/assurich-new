<!-- AVISION · Rev3 -->
# AI chat bot + lead saving on Cloudflare

The website already has a chat box (index.html → calls `/api/chat.php`).
On Cloudflare PHP does not run, so this Worker answers the same address. No change to index.html.

## Files (unzip assurich-bot-files-Rev3.zip into D:\ASSURICHnew)

| File | What it does |
|---|---|
| `src/worker.js` | Serves the website + answers the chat with Claude + saves leads + redirects old assurich.com links |
| `wrangler.jsonc` | Cloudflare settings (Worker name `assurich-new`, database `assurich-db`) |
| `.assetsignore` | Stops private files being served (api/, scripts/, .md, backups) |
| `schema.sql` | Leads table (already created in Cloudflare D1, kept for reference) |

Already done in Cloudflare: D1 database `assurich-db` + table `leads`.

## What the bot does
- Answers in the visitor's language, using the 394 products in `data/products.json`
- Adds a link to the matching product page (`/marketplace?product=...`)
- Never guesses prices, stock or delivery: hands over to the sales team
- When a visitor wants a quote, asks for name, company, phone/email, country, product → saves to D1 `leads`
- Limits: 20 messages per minute per visitor, 10 messages per chat

## Step 1: push the files (free, safe to do now)
Commit and push: `src/worker.js`, `wrangler.jsonc`, `.assetsignore`, `schema.sql`.
Until the API key is added, the chat answers "AI support is not configured yet" (no cost).
Check after push: website still opens, `/api/config.php` now gives 404.

## Step 2: switch the chat on (11 Dec, costs ~USD 5 credit)
1. platform.claude.com → Billing → add USD 5 credit
2. API Keys → Create key → copy it
3. Cloudflare → Workers & Pages → assurich-new → Settings → Variables and Secrets → Add
   - Type: Secret · Name: `ANTHROPIC_API_KEY` · Value: the key → Deploy
4. Test the chat on the website: ask about a product, then ask for a quote and leave test contact details

## See the leads
Cloudflare → Storage & databases → D1 → assurich-db → Console:

```sql
SELECT created_at, name, company, phone, email, country, product, need FROM leads ORDER BY id DESC LIMIT 50;
```

Email alerts for new leads: add later (needs an email-sending service after the domain move).

## Old website links (new in Rev3)
After the domain move, links to the old PrestaShop site keep working (301 redirect, protects Google ranking):

| Old address | Goes to |
|---|---|
| `/en/` , `/index.php` | Home |
| `/en/contact-us` | Contact section |
| `/en/<category>/<number>-<name>.html` (392 products matched) | That product in the Marketplace |
| Old products not in the new catalogue | Marketplace search with the product name |
| Other old pages (`/en/brands`, `/ta/...`, categories) | Marketplace |

The old site sitemap has 1,104 addresses (English + Tamil). All of them now land on a real page instead of an error.

## New in Rev3 — product pages for Google & AI search
- `/marketplace?product=<id>` now gets its own title, description, canonical, share image and Product schema (set by the Worker before the page is sent).
- `wrangler.jsonc` → `run_worker_first` now includes `"/marketplace"`.
- Push all files of this pack together (replaces Rev1). Push by Fri 18 Dec.

## New in Rev3
- Without the API key, the chat now replies: "Our AI assistant is coming soon. For a quick answer, please contact our team on WhatsApp +65 9818 3419 or email sales@assurich.com."
- So this pack is safe to push before the Claude API credit is added.
