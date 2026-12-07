#!/usr/bin/env npx tsx
/**
 * Archive sold products: uncheck `active` on any product whose live warehouse stock is 0.
 * By default it never checks `active`, so products you archived by hand stay archived
 * even when the warehouse still lists them as in stock.
 *
 * Run inside the container:
 *   docker compose exec app npx tsx scripts/sync-active-from-stock.ts             # sold-only (default)
 *   docker compose exec app npx tsx scripts/sync-active-from-stock.ts --dry-run   # list changes, save nothing
 *   docker compose exec app npx tsx scripts/sync-active-from-stock.ts --both      # also re-activate stock > 0
 *
 * --both is the old behavior: it makes `active` match stock in both directions, which will
 * put archived products back in the shop if the warehouse says they're in stock.
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { fetchWarehouseStock } from '../src/utilities/warehouseStock'

const args = new Set(process.argv.slice(2))
const BOTH = args.has('--both')
const DRY_RUN = args.has('--dry-run')

async function main() {
  const payload = await getPayload({ config })

  payload.logger.info(
    `Mode: ${BOTH ? 'both directions (--both)' : 'sold-only'}${DRY_RUN ? ', dry run (nothing will be saved)' : ''}`,
  )

  payload.logger.info('Fetching stock data...')
  const stockMap = await fetchWarehouseStock()
  if (!stockMap || stockMap.size === 0) {
    payload.logger.error('Could not reach the warehouse stock API (or it returned nothing). No changes made.')
    process.exit(1)
  }
  payload.logger.info(`Stock map: ${stockMap.size} entries`)

  payload.logger.info('Fetching all products...')
  const result = await payload.find({
    collection: 'products',
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })

  let activated = 0
  let deactivated = 0
  let notInStockApi = 0

  for (const product of result.docs as any[]) {
    const stock = stockMap.get(product.sku)

    if (stock === undefined) {
      payload.logger.info(`  SKU not in stock API, skipping: ${product.sku}`)
      notInStockApi++
      continue
    }

    const sold = stock <= 0
    let next: boolean | null = null
    if (sold && product.active) next = false
    else if (!sold && !product.active && BOTH) next = true
    if (next === null) continue

    if (!DRY_RUN) {
      await payload.update({
        collection: 'products',
        id: product.id,
        data: { active: next },
        overrideAccess: true,
        context: { disableRevalidate: true },
      })
    }

    const verb = DRY_RUN ? (next ? 'Would activate' : 'Would deactivate') : next ? 'Activated' : 'Deactivated'
    payload.logger.info(`  ${verb}: ${product.sku} (stock=${stock})`)
    if (next) activated++
    else deactivated++
  }

  const summary = BOTH
    ? `Activated: ${activated}, Deactivated: ${deactivated}`
    : `Deactivated: ${deactivated}`
  payload.logger.info(
    `Done${DRY_RUN ? ' (dry run, nothing saved)' : ''}. ${summary}, Not in stock API: ${notInStockApi}, Unchanged: ${
      result.docs.length - activated - deactivated - notInStockApi
    }`,
  )
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
