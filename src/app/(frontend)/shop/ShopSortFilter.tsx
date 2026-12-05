import Link from 'next/link'
import { CAPACITY_SORTS, isCapacitySortCategory, type CapacitySort } from '@/utilities/capacitySort'

/** Second row of smaller pills under the tag filter: sort the category by capacity.
 *  Clicking the current sort again turns it off (back to the shop's own order). */
export function ShopSortFilter({ category, current }: { category: string; current?: CapacitySort }) {
  if (!isCapacitySortCategory(category)) return null

  return (
    <div
      className="tags shop-sort-filter"
      style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem', marginTop: '1rem' }}
    >
      {(Object.keys(CAPACITY_SORTS) as CapacitySort[]).map((sort) => {
        const active = sort === current
        return (
          <Link
            key={sort}
            href={active ? `/shop/${category}` : `/shop/${category}/${sort}`}
            aria-current={active ? 'page' : undefined}
            className={`btn btn-outline-primary rounded-pill animate__animated animate__flipInX${active ? ' current' : ''}`}
            style={{ padding: '0.5rem 0.8rem 0.2rem', borderRadius: '50rem', whiteSpace: 'nowrap', fontSize: '1rem' }}
          >
            <i
              className={`fa-solid ${sort === 'largest' ? 'fa-arrow-down-wide-short' : 'fa-arrow-up-short-wide'}`}
              style={{ marginRight: '0.4rem' }}
              aria-hidden="true"
            />
            {CAPACITY_SORTS[sort]}
          </Link>
        )
      })}
    </div>
  )
}
