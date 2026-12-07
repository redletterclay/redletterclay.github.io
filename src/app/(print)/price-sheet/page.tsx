/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { fetchWarehouseStock } from '@/utilities/warehouseStock'
import { PrintButton } from './PrintButton.client'
import './price-sheet.css'

// The live site is a static export, so this is built at deploy time; the Print button's
// live stock check (on open, on focus and before printing) drops anything sold since.
export const dynamic = 'force-static'

export const metadata: Metadata = { title: 'Price Sheet | Red Letter Clay' }

// Same order as the shop's category pills
const CATEGORIES = ['drink', 'eat', 'pour', 'store', 'plant', 'display'] as const

type Product = {
  id: number
  sku: string
  holds?: string | null
  tags?: string[] | null
  thumb?: { url?: string | null; imagekitUrl?: string | null; alt?: string | null } | number | null
}

function imageUrl(product: Product): string | null {
  const thumb = product.thumb && typeof product.thumb === 'object' ? product.thumb : null
  const url = thumb?.imagekitUrl || thumb?.url
  if (!url) return null
  // ImageKit can shrink the photo for print; local files are used as-is
  return url.includes('imagekit.io') ? `${url}?tr=w-900` : url
}

/** "17.5" → "17.5 oz"; leaves text that already has a unit alone. */
function holdsLabel(holds?: string | null): string | null {
  const value = String(holds ?? '').trim()
  if (!value) return null
  return /[a-z]/i.test(value) ? value : `${value} oz`
}

/**
 * Printable sheet for in-person markets: every active, unsold product, grouped by shop category,
 * three cards per row (SKU, photo, capacity). Each product is listed once, under its first category.
 * Sold pieces are left out using live warehouse stock, since `active` is only updated when the
 * stock sync script is run and can still be true for something that has sold.
 */
export default async function PriceSheetPage() {
  const payload = await getPayload({ config: configPromise })
  const [{ docs }, stock] = await Promise.all([
    payload.find({
      collection: 'products',
      depth: 1,
      pagination: false,
      overrideAccess: false,
      sort: '_order',
      where: { active: { equals: true } },
      select: { sku: true, holds: true, tags: true, thumb: true } as any,
    }),
    fetchWarehouseStock(),
  ])
  // A SKU missing from the warehouse list is kept; only a confirmed 0 counts as sold
  const products = (docs as unknown as Product[]).filter((p) => stock?.get(p.sku) !== 0)
  const soldCount = docs.length - products.length

  const groups = new Map<string, Product[]>()
  for (const product of products) {
    const category = product.tags?.[0] || 'other'
    if (!groups.has(category)) groups.set(category, [])
    groups.get(category)!.push(product)
  }
  const ordered = [
    ...CATEGORIES.filter((c) => groups.has(c)),
    ...[...groups.keys()].filter((c) => !(CATEGORIES as readonly string[]).includes(c)),
  ]

  const printed = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <main className="ps-page">
      <div className="ps-toolbar">
        <span>
          {products.length} products in stock
          {stock ? (soldCount > 0 ? ` (${soldCount} sold left out)` : '') : null}. Print on letter paper; turn on
          &ldquo;Background graphics&rdquo; for the colors.
          {!stock && (
            <strong className="ps-warning">
              {' '}Couldn&rsquo;t reach the stock system, so sold pieces may be included. Reload to try again.
            </strong>
          )}
        </span>
        <PrintButton />
      </div>

      <header className="ps-header">
        <img src="/assets/img/SVG/logo-stamp.svg" alt="" className="ps-logo" />
        <div>
          <div className="ps-brand">Red Letter Clay</div>
          <div className="ps-date">Updated {printed}</div>
        </div>
      </header>

      {ordered.map((category) => (
        <section key={category} className="ps-category">
          <h2 className="ps-category-title">
            <span>{category}</span>
          </h2>
          <div className="ps-grid">
            {groups.get(category)!.map((product) => {
              const src = imageUrl(product)
              const holds = holdsLabel(product.holds)
              return (
                <article key={product.id} className="ps-card" data-sku={product.sku}>
                  <div className="ps-sku">{product.sku}</div>
                  <div className="ps-image">{src ? <img src={src} alt={product.sku} /> : <span>No photo</span>}</div>
                  <div className="ps-holds">{holds ?? <>&nbsp;</>}</div>
                </article>
              )
            })}
          </div>
        </section>
      ))}
    </main>
  )
}
