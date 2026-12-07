'use client'

import { useCallback, useEffect, useState } from 'react'

import { fetchWarehouseStock } from '@/utilities/warehouseStock'

/** Hide cards whose SKU has sold since the page loaded, and categories left empty. Returns how many were hidden. */
function hideSold(stock: Map<string, number>): number {
  let hidden = 0
  document.querySelectorAll<HTMLElement>('[data-sku]').forEach((card) => {
    const sold = stock.get(card.dataset.sku!) === 0
    card.hidden = sold
    if (sold) hidden++
  })
  document.querySelectorAll<HTMLElement>('.ps-category').forEach((section) => {
    section.hidden = !section.querySelector('[data-sku]:not([hidden])')
  })
  return hidden
}

/**
 * Print button that re-checks live stock right before printing, so a page left open
 * never prints a piece that sold in the meantime. Also checks when the page opens and when the tab regains focus.
 */
export function PrintButton() {
  const [status, setStatus] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const check = useCallback(async () => {
    const stock = await fetchWarehouseStock()
    if (!stock) return false
    const hidden = hideSold(stock)
    setStatus(hidden > 0 ? `${hidden} sold since this sheet was built, removed.` : null)
    return true
  }, [])

  useEffect(() => {
    // The page may be a build-time snapshot, so check as soon as it opens too
    void check()
    const onFocus = () => void check()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [check])

  const print = async () => {
    setBusy(true)
    const ok = await check()
    setBusy(false)
    if (!ok && !window.confirm("Couldn't reach the stock system to check for sold pieces. Print anyway?")) return
    window.print()
  }

  return (
    <>
      {status && <strong className="ps-warning">{status}</strong>}
      <button type="button" className="ps-print-button" onClick={print} disabled={busy}>
        {busy ? 'Checking stock…' : 'Print'}
      </button>
    </>
  )
}
