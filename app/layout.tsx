import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pong - Atari Style',
  description: 'Authentic Pong game frontend prototype',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

