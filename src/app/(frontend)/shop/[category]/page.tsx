import type { Metadata } from 'next/types'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import React from 'react'
import { notFound } from 'next/navigation'
import { ShopCategoryView } from '../ShopCategoryView'

export const revalidate = 600

const SHOP_TAGS = ['display', 'drink', 'eat', 'plant', 'pour', 'store'] as const
type ShopTag = (typeof SHOP_TAGS)[number]

type Args = {
  params: Promise<{
    category: string
  }>
}

export default async function ShopCategoryPage({ params: paramsPromise }: Args) {
  const { category } = await paramsPromise

  if (!SHOP_TAGS.includes(category as ShopTag)) notFound()

  return <ShopCategoryView category={category} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { category } = await paramsPromise
  return {
    title: `Shop ${category.charAt(0).toUpperCase() + category.slice(1)} | Red Letter Clay`,
    description: `Handmade ${category} ceramics by Davey Ball at Red Letter Clay — wheel-thrown stoneware made in Chicago. Free shipping to the United States.`,
    openGraph: mergeOpenGraph({
      title: `Shop ${category.charAt(0).toUpperCase() + category.slice(1)} | Red Letter Clay`,
      description: `Handmade ${category} ceramics by Davey Ball at Red Letter Clay — wheel-thrown stoneware made in Chicago. Free shipping to the United States.`,
      url: `/shop/${category}`,
    }),
  }
}

export async function generateStaticParams() {
  return SHOP_TAGS.map((category) => ({ category }))
}
