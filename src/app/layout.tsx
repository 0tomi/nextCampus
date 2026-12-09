import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans, Sora } from 'next/font/google'
import { Suspense, type ReactNode } from 'react'
import './globals.css'
import { getAdminClientSession } from '@/lib/auth'
import { AdminSessionProvider } from '@/components/admin/AdminSessionProvider'
import { PWARegister } from '@/components/pwa/PWARegister'
import { Toaster } from '@/components/ui/Toaster'
import { APP_NAME, APP_TAGLINE } from '@/lib/brand'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
})

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description: 'Calendario, quiz y apuntes por asignatura',
  applicationName: APP_NAME,
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: 'black-translucent',
  },
  icons: {
    icon: [
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
      { url: '/mascot-icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/icon-192.png',
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#cc0000',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

const anonymousAdminSession = { isAdmin: false, admin: null } as const

async function AdminSessionBoundary({ children }: { children: ReactNode }) {
  const session = await getAdminClientSession()
  return <AdminSessionProvider session={session}>{children}</AdminSessionProvider>
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`h-full ${jakarta.variable} ${sora.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-surface-0 font-sans text-white antialiased">
        <Suspense
          fallback={
            <AdminSessionProvider session={anonymousAdminSession}>
              {children}
            </AdminSessionProvider>
          }
        >
          <AdminSessionBoundary>{children}</AdminSessionBoundary>
        </Suspense>
        <Toaster />
        <PWARegister />
      </body>
    </html>
  )
}
