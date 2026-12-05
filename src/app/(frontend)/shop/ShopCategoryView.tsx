/* eslint-disable @next/next/no-img-element */
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import Link from 'next/link'
import { Stockists } from '@/components/Stockists'
import { ShopTagFilter } from './ShopTagFilter'
import { ShopStockChecker } from './ShopStockChecker.client'
import { ProductCard } from '@/components/ProductCard'
import { ShopPagination } from './ShopPagination'
import { PricingNote } from '@/components/PricingNote'
import { ShippingInfo } from '@/components/ShippingInfo'
import RichText from '@/components/RichText'
import { getAvailableShopTags } from '@/utilities/getAvailableShopTags'
import { ShopSortFilter } from './ShopSortFilter'
import { findByCapacity, PER_PAGE, type CapacitySort } from '@/utilities/capacitySort'

/** Page 1 of a shop category, in the shop's own order or sorted by capacity. */
export async function ShopCategoryView({ category, sort }: { category: string; sort?: CapacitySort }) {
  const payload = await getPayload({ config: configPromise })

  const [products, storeSettingsRes, availableTags] = await Promise.all([
    sort
      ? findByCapacity(payload, category, sort, 1)
      : payload.find({
          collection: 'products',
          depth: 1,
          limit: PER_PAGE,
          page: 1,
          overrideAccess: false,
          sort: '_order',
          where: { tags: { in: [category] }, active: { equals: true } },
        }),
    payload.findGlobal({ slug: 'store-settings', depth: 0 }).catch(() => null),
    getAvailableShopTags(payload),
  ])
  const storeOpen = (storeSettingsRes as any)?.storeOpen !== false
  const closedMessage = (storeSettingsRes as any)?.closedMessage

  return (
    <main style={{ overflowX: 'hidden' }}>
      <ShopStockChecker />
      {/* Tag filter */}
      <ShopTagFilter current={category} availableTags={availableTags}>
        <ShopSortFilter category={category} current={sort} />
      </ShopTagFilter>
      <PricingNote />

      {/* Store closed announcement */}
      {!storeOpen && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 1rem' }}>
          <div style={{ width: '100%', maxWidth: '1200px' }}>
            <div className="announcement-box">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                <div className="bg-red-alt" style={{ padding: '1rem 1.5rem 0.5rem', width: '100%' }}>
                  <h3 style={{ textAlign: 'center', margin: 0, color: 'white', fontSize: '2rem', fontWeight: 400, textTransform: 'none' }}>
                    <i className="fa-solid fa-store-slash" style={{ marginRight: '0.75rem' }} aria-hidden="true" />
                    Store Temporarily Closed
                  </h3>
                </div>
                <div style={{ background: '#f8f9fa', borderLeft: '3px solid #c12121', borderRight: '3px solid #c12121', borderBottom: '3px solid #c12121', padding: '1.25rem 1.5rem', textAlign: 'center', fontSize: '1.4rem', lineHeight: '2.2rem' }}>
                  {closedMessage ? (
                    <RichText data={closedMessage} enableProse={false} enableGutter={false} />
                  ) : (
                    <p style={{ margin: 0 }}>
                      The online store is temporarily closed for an in-person market. Check back soon!
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product grid */}
      <div className="container-fluid" style={{ padding: '0 0.5rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          {products.docs.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {products.docs.length === 0 && (
            <p style={{ padding: '3rem', color: '#6c757d' }}>No products in this category.</p>
          )}
        </div>
        <ShopPagination currentPage={1} totalPages={products.totalPages} baseHref={sort ? `/shop/${category}/${sort}` : `/shop/${category}`} />
      </div>

      {/* Shipping info + maker section */}
      <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
        <ShippingInfo />

        {/* Made in Chicago */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '3rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', maxWidth: '280px' }}>
            <h3 className="fc-1" style={{ marginBottom: '0.75rem' }}>Made in Chicago</h3>
            <Link href="/about" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <img
                src="https://ik.imagekit.io/raygun/redletterclay/davey.png"
                alt="by Davey Ball"
                style={{ maxWidth: '100%', padding: '0 1.25rem' }}
              />
              <h3 style={{ paddingTop: '0.75rem', fontStyle: 'italic', fontWeight: 500 }} className="fc-1">
                by Davey Ball
              </h3>
            </Link>
          </div>
        </div>
      </div>

      {/* Hero field */}
      <div className="hero-field" />

      {/* Stockists */}
      <div className="container-fluid sub-footer" style={{ paddingBottom: '3rem' }}>
        <Stockists />
      </div>
    </main>
  )
}

