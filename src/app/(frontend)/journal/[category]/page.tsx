import type { Metadata } from 'next/types'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JournalCategoryFilter } from '../JournalCategoryFilter'
import { PostCard } from '../PostCard'

export const revalidate = 600

const JOURNAL_CATEGORIES = [
  'exhibitions', 'process', 'travel', 'video', 'workshops',
] as const
type JournalCategory = (typeof JOURNAL_CATEGORIES)[number]

type Args = { params: Promise<{ category: string }> }

export default async function JournalCategoryPage({ params: paramsPromise }: Args) {
  const { category } = await paramsPromise

  if (!JOURNAL_CATEGORIES.includes(category as JournalCategory)) notFound()

  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 12,
    overrideAccess: false,
    sort: '-publishedAt',
    where: { category: { equals: category } },
    select: {
      title: true,
      slug: true,
      category: true,
      publishedAt: true,
      thumb: true,
      videoYoutube: true,
    } as any,
  })

  return (
    <main style={{ overflowX: 'hidden' }}>
      {/* Category filter */}
      <JournalCategoryFilter current={category} />

      {/* Post grid */}
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', paddingTop: '1.5rem' }}>
          {posts.docs.length > 0 ? (
            posts.docs.map((post: any, i: number) => (
              <PostCard key={post.id} post={post} priority={i < 4} index={i} />
            ))
          ) : (
            <p style={{ padding: '3rem 0' }}>No posts in this category yet.</p>
          )}
        </div>

        {/* Pagination */}
        {posts.totalPages > 1 && (
          <nav style={{ marginTop: '3rem', marginBottom: '2rem' }} aria-label="pagination">
            <ul className="pagination" style={{ justifyContent: 'center' }}>
              <li className="page-item active">
                <span className="page-link">Page 1 of {posts.totalPages}</span>
              </li>
              {posts.hasNextPage && (
                <li className="page-item">
                  <Link href={`/journal/${category}/page/2`} className="page-link" style={{ borderRadius: '9999px' }}>
                    Next <i className="fa-solid fa-chevron-right" aria-hidden="true" />
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        )}
      </div>

      <div className="hero-field" />
      <div className="container-fluid sub-footer" style={{ paddingBottom: '3rem' }} />
    </main>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { category } = await paramsPromise
  return {
    title: `${category.charAt(0).toUpperCase() + category.slice(1)} — Journal | Red Letter Clay`,
    description: `Browse ${category} journal entries from Red Letter Clay — handmade ceramics by Davey Ball, made in Chicago.`,
    openGraph: mergeOpenGraph({
      title: `${category.charAt(0).toUpperCase() + category.slice(1)} — Journal | Red Letter Clay`,
      description: `Browse ${category} journal entries from Red Letter Clay — handmade ceramics by Davey Ball, made in Chicago.`,
      url: `/journal/${category}`,
    }),
  }
}

export async function generateStaticParams() {
  return JOURNAL_CATEGORIES.map((category) => ({ category }))
}
