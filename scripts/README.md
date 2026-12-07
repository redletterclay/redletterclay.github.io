# Scripts

Run the `.ts` scripts inside the app container, which has the database connection and API keys:

```bash
docker exec redletterclay-app-1 npx tsx scripts/<script>.ts
```

`dump-db.sh` runs on your Mac from the project root. `build-static.sh` is run by GitHub Actions, not by you.

| Script | What it does | When to run it |
|---|---|---|
| [`build-static.sh`](build-static.sh) | Builds the live site as plain files for GitHub Pages (output in `out/`). Before building, it temporarily hides what a static site can't have: the admin, API routes, search, and paginated shop pages when there aren't enough products to fill them. Everything is put back afterward. | **You don't run this.** GitHub Actions runs it on GitHub's servers on every push to `main` (the "Build" step in `.github/workflows/deploy-pages.yml`), so don't delete it. Only run it locally to test a build before pushing; it wipes the dev build and restarts the dev container. |
| [`dump-db.sh`](dump-db.sh) | Saves your local database to `db/snapshot.sql`, which the deploy builds from. Admin login details are left out because the repo is public, so this is not a full backup. | Whenever you want admin changes to go live. Commit `db/snapshot.sql` afterward. |
| [`sync-active-from-stock.ts`](sync-active-from-stock.ts) | Unchecks **Active** on any product the live stock system says has sold, which moves it to the archive. Options: `--dry-run` lists the changes without saving; `--both` also re-checks **Active** for anything in stock, which brings archived products back into the shop. Stops without changing anything if the stock system can't be reached. | When you want sold pieces out of the shop. Try `--dry-run` first. |
| [`bulk-add-media.ts`](bulk-add-media.ts) | Uploads every image in `uploads-pending/` (at the project root) to the Media library and deletes each file once it's uploaded. Failed files stay in the folder so you can re-run. A reliable alternative to bulk uploading in the admin, which can silently drop files. | When you have a batch of new photos. |
| [`generate-catalog.ts`](generate-catalog.ts) | Makes `catalog.pdf` in the project root: in-stock products grouped by category, four per row. The printable price sheet (`/price-sheet`) mostly replaces it. | Rarely. |
| [`generate-inventory-csv.ts`](generate-inventory-csv.ts) | Makes `inventory.csv` in the project root, with each in-stock product's SKU, name, stock, shipped price and local (pickup) price. | When you want a spreadsheet of what's for sale. |

## Examples

```bash
# See which sold products would be archived, without saving
docker exec redletterclay-app-1 npx tsx scripts/sync-active-from-stock.ts --dry-run

# Archive them
docker exec redletterclay-app-1 npx tsx scripts/sync-active-from-stock.ts

# Update the deploy snapshot after editing content in the admin
bash scripts/dump-db.sh
```

Old one-time scripts (the Jekyll import, seeds and data fixes) were removed on 2026-12-07. They're in git history if ever needed.
