import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Color Palette Generator - AI-Inspired Color Schemes',
  description: 'Generate beautiful color palettes instantly. Export to CSS, Tailwind, or copy hex codes. Free, no signup required.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-white min-h-screen">{children}</body>
    </html>
  )
}
