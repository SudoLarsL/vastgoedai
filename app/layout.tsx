import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'VastgoedAI — Slimme huurrendement analyse',
  description: 'AI-gedreven vastgoedanalyse voor Nederlandse verhuurders en makelaars. Bereken rendement, risico en huuradvies in seconden.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="nl">
        <body className={inter.className}>{children}</body>
      </html>
    </ClerkProvider>
  )
}
