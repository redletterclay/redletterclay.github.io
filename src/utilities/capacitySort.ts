import type { Payload } from 'payload'

/** Shop categories that get the capacity sort pills, and the sort options (URL segment → label).
 *  Keep scripts/build-static.sh's sortable-category list (IN ('drink','eat')) in sync. */
export const CAPACITY_SORT_CATEGORIES = ['drink', 'eat'] as const
export const CAPACITY_SORTS = {
  largest: 'Largest First',
  smallest: 'Smallest First',
} as const
export type CapacitySort = keyof typeof CAPACITY_SORTS

export const PER_PAGE = 20

export function isCapacitySortCategory(category: string): boolean {
  return (CAPACITY_SORT_CATEGORIES as readonly string[]).includes(category)
}

export function isCapacitySort(sort: string): sort is CapacitySort {
  return Object.hasOwn(CAPACITY_SORTS, sort)
}

/** `holds` is a free-text field ("17.5", "16 oz"): pull out the first number, or null. */
function ounces(holds: unknown): number | null {
  const match = String(holds ?? '').match(/\d+(\.\d+)?/)
  return match ? Number(match[0]) : null
}

/**
 * Active products in a category, sorted by capacity, one page at a time.
 * `holds` is text, so sorting happens here, not in the database (which would sort "9" after "30").
 * Products with no capacity go last; ties keep the shop's manual order.
 */
export async function findByCapacity(payload: Payload, category: string, sort: CapacitySort, page: number) {
  const { docs } = await payload.find({
    collection: 'products',
    depth: 1,
    pagination: false,
    overrideAccess: false,
    sort: '_order',
    where: { tags: { in: [category] }, active: { equals: true } },
  })

  const dir = sort === 'largest' ? -1 : 1
  const sorted = [...docs].sort((a: any, b: any) => {
    const oa = ounces(a.holds)
    const ob = ounces(b.holds)
    if (oa === null || ob === null) return oa === ob ? 0 : oa === null ? 1 : -1
    return (oa - ob) * dir
  })

  return {
    docs: sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    totalPages: Math.max(1, Math.ceil(sorted.length / PER_PAGE)),
  }
}
