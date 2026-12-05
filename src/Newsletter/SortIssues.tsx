'use client'

import { Button, useForm } from '@payloadcms/ui'
import React from 'react'

import { sentOrder } from './sentOrder'

type Issue = { name?: string; url?: string }

/** Two buttons above the issues list that reorder it newest-first or oldest-first.
 *  Only the form changes: click Save to keep the new order. */
export const SortIssues: React.FC = () => {
  const { getDataByPath, moveFieldRow } = useForm()

  const sort = (newestFirst: boolean) => {
    const issues = (getDataByPath('issues') as Issue[] | undefined) ?? []
    // Issues without a MailerLite ID go last; ties keep their current order
    const target = issues
      .map((issue, index) => ({ index, key: sentOrder(issue.url) }))
      .sort((a, b) => {
        if (a.key === null || b.key === null) return a.key === b.key ? 0 : a.key === null ? 1 : -1
        return newestFirst ? b.key - a.key : a.key - b.key
      })
      .map((t) => t.index)

    // Move rows one at a time into place, tracking where each original row now sits
    const current = issues.map((_, i) => i)
    target.forEach((original, to) => {
      const from = current.indexOf(original)
      if (from === to) return
      moveFieldRow({ path: 'issues', moveFromIndex: from, moveToIndex: to })
      current.splice(to, 0, ...current.splice(from, 1))
    })
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
      <span>Sort issues:</span>
      <Button buttonStyle="secondary" size="small" margin={false} onClick={() => sort(true)}>
        Newest first
      </Button>
      <Button buttonStyle="secondary" size="small" margin={false} onClick={() => sort(false)}>
        Oldest first
      </Button>
      <span style={{ opacity: 0.6 }}>Then click Save.</span>
    </div>
  )
}
