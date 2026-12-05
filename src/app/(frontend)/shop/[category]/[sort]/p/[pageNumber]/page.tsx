import type { Metadata } from 'next/types'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { notFound } from 'next/navigation'
import { Stockists } from '@/components/Stockists'
import { ShopTagFilter } from '../../../../ShopTagFilter'
import { ShopSortFilter } from '../../../../ShopSortFilter'
import { ShopStockChecker } from '../../../../ShopStockChecker.client'
import { ProductCard } from '@/components/ProductCard'
import { ShopPagination } from '../../../../ShopPagination'
import { PricingNote } from '@/components/PricingNote'
import { getAvailableShopTags } from '@/utilities/getAvailableShopTags'
import {
  CAPACITY_SORT_CATEGORIES,
  CAPACITY_SORTS,
  PER_PAGE,
  findByCapacity,
  isCapacitySort,
  isCapacitySortCategory,
} from '@/utilities/capacitySort'

export const revalidate = 600
export const dynamic = 'force-static'
export const dynamicParams = false

type Args = { params: Promise<{ category: string; sort: string; pageNumber: string }> }

/** Page 2+ of a category sorted by capacity, e.g. /shop/drink/largest/p/2. */
export default async function ShopCategorySortedPageN({ params: paramsPromise }: Args) {
  const { category, sort, pageNumber } = await paramsPromise
  const page = Number(pageNumber)

  if (!isCapacitySortCategory(category) || !isCapacitySort(sort)) notFound()
  if (!Number.isInteger(page) || page < 2) notFound()

  const payload = await getPayload({ config: configPromise })
  const [products, availableTags] = await Promise.all([
    findByCapacity(payload, category, sort, page),
    getAvailableShopTags(payload),
  ])

  if (!products.docs.length) notFound()

  return (
    <main style={{ overflowX: 'hidden' }}>
      <ShopStockChecker />
      <ShopTagFilter current={category} availableTags={availableTags}>
        <ShopSortFilter category={category} current={sort} />
      </ShopTagFilter>
      <PricingNote />

      <div className="container-fluid" style={{ padding: '0 0.5rem' }}>
        <div className="animate__animated animate__fadeIn" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
          {products.docs.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <ShopPagination currentPage={page} totalPages={products.totalPages} baseHref={`/shop/${category}/${sort}`} />
      </div>

      <div className="hero-field" />
      <div className="container-fluid sub-footer" style={{ paddingBottom: '3rem' }}>
        <Stockists />
      </div>
    </main>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { category, sort, pageNumber } = await paramsPromise
  const name = category.charAt(0).toUpperCase() + category.slice(1)
  const label = isCapacitySort(sort) ? CAPACITY_SORTS[sort] : ''
  const title = `Shop ${name} — ${label} — Page ${pageNumber}`
  const description = `Handmade ${category} ceramics by Davey Ball at Red Letter Clay, sorted by capacity — wheel-thrown stoneware made in Chicago. Free shipping to the United States.`
  return {
    title,
    description,
    alternates: { canonical: `/shop/${category}` },
    openGraph: mergeOpenGraph({ title, description, url: `/shop/${category}/${sort}/p/${pageNumber}` }),
  }
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const params: { category: string; sort: string; pageNumber: string }[] = []

  for (const category of CAPACITY_SORT_CATEGORIES) {
    const { totalDocs } = await payload.count({
      collection: 'products',
      overrideAccess: false,
      where: { tags: { in: [category] }, active: { equals: true } },
    })
    const totalPages = Math.ceil(totalDocs / PER_PAGE)
    for (const sort of Object.keys(CAPACITY_SORTS)) {
      for (let p = 2; p <= totalPages; p++) params.push({ category, sort, pageNumber: String(p) })
    }
  }
  return params
}
