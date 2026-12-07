import type { Metadata } from 'next'
import React from 'react'
import { Vollkorn, Bitter, Mohave } from 'next/font/google'

import { cn } from '@/utilities/ui'

// Bare root layout for printable pages: the site's fonts, but no header, footer, cart or analytics.

const vollkorn = Vollkorn({ subsets: ['latin'], variable: '--font-vollkorn', display: 'swap' })
const bitter = Bitter({ subsets: ['latin'], variable: '--font-bitter', display: 'swap' })
const mohave = Mohave({ subsets: ['latin'], variable: '--font-mohave', display: 'swap' })

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function PrintLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={cn(vollkorn.variable, bitter.variable, mohave.variable)} lang="en">
      <body>{children}</body>
    </html>
  )
}
