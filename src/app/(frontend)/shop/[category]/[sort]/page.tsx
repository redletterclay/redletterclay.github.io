import type { Metadata } from 'next/types'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import React from 'react'
import { notFound } from 'next/navigation'
import { ShopCategoryView } from '../../ShopCategoryView'
import {
  CAPACITY_SORT_CATEGORIES,
  CAPACITY_SORTS,
  isCapacitySort,
  isCapacitySortCategory,
} from '@/utilities/capacitySort'

export const revalidate = 600
export const dynamicParams = false

type Args = { params: Promise<{ category: string; sort: string }> }

/** /shop/drink/largest, /shop/drink/smallest: the category sorted by capacity. */
export default async function ShopCategorySortedPage({ params: paramsPromise }: Args) {
  const { category, sort } = await paramsPromise
  if (!isCapacitySortCategory(category) || !isCapacitySort(sort)) notFound()

  return <ShopCategoryView category={category} sort={sort} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { category, sort } = await paramsPromise
  const name = category.charAt(0).toUpperCase() + category.slice(1)
  const label = isCapacitySort(sort) ? CAPACITY_SORTS[sort] : ''
  const title = `Shop ${name} — ${label} | Red Letter Clay`
  const description = `Handmade ${category} ceramics by Davey Ball at Red Letter Clay, sorted by capacity — wheel-thrown stoneware made in Chicago. Free shipping to the United States.`
  return {
    title,
    description,
    // The unsorted category page is the canonical one
    alternates: { canonical: `/shop/${category}` },
    openGraph: mergeOpenGraph({ title, description, url: `/shop/${category}/${sort}` }),
  }
}

export async function generateStaticParams() {
  return CAPACITY_SORT_CATEGORIES.flatMap((category) =>
    Object.keys(CAPACITY_SORTS).map((sort) => ({ category, sort })),
  )
}
