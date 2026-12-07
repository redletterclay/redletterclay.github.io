const WAREHOUSE_URL =
  'https://faas-nyc1-2ef2e6cc.doserverless.co/api/v1/web/fn-02bd4a9b-cb71-49b3-966d-654becd1fccd/default/GetProducts'

/**
 * Live stock per SKU from the warehouse API (the authoritative stock source; 0 = sold).
 * Returns null if the API can't be reached, so callers can say so instead of guessing.
 */
export async function fetchWarehouseStock(): Promise<Map<string, number> | null> {
  try {
    const stock = new Map<string, number>()
    for (let page = 1; page <= 50; page++) {
      const res = await fetch(`${WAREHOUSE_URL}?page=${page}`, { cache: 'no-store' })
      if (!res.ok) return null
      const body = (await res.json()) as { finished: boolean; items: { id: string; stock: number }[] }
      for (const { id, stock: count } of body.items) stock.set(String(id), count)
      if (body.finished) return stock
    }
    return stock
  } catch {
    return null
  }
}
