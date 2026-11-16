import type { Metadata } from 'next'
import { JsonLd } from '@/components/seo/json-ld'
import { HomeContent } from '@/components/home-content'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({ path: '/' })

export default function HomePage() {
  return (
    <>
      <JsonLd />
      <HomeContent />
    </>
  )
}
