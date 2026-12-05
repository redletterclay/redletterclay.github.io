type Issue = { name?: string | null; url?: string | null }

/** MailerLite email IDs grow over time, so the last long number in an issue's link says when it was sent.
 *  Null when the link has no MailerLite ID. */
export function sentOrder(url?: string | null): number | null {
  const ids = String(url ?? '').match(/\d{10,}/g)
  return ids ? Number(ids[ids.length - 1]) : null
}

/** The most recently sent issue, whatever order the list is saved in.
 *  Issues without a MailerLite ID only win if none have one; ties go to the one listed first. */
export function newestIssue<T extends Issue>(issues: T[]): T | null {
  let best: T | null = null
  let bestKey: number | null = null
  for (const issue of issues) {
    const key = sentOrder(issue.url)
    if (best === null || (key !== null && (bestKey === null || key > bestKey))) {
      best = issue
      bestKey = key
    }
  }
  return best
}
