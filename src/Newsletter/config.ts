import type { GlobalConfig } from 'payload'

import { revalidateNewsletter } from './hooks/revalidateNewsletter'

export const Newsletter: GlobalConfig = {
  slug: 'newsletter',
  access: {
    read: () => true,
  },
  fields: [
    {
      // Sort buttons only: a UI field stores nothing, so no migration
      name: 'sortIssues',
      type: 'ui',
      admin: {
        components: {
          Field: '@/Newsletter/SortIssues#SortIssues',
        },
      },
    },
    {
      name: 'issues',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateNewsletter],
  },
}
