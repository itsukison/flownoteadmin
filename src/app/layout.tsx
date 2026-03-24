import './globals.css'
import { Sidebar } from '@/components/Sidebar'

export const metadata = {
  title: 'Flownote Admin',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground min-h-screen">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 min-w-0 bg-background">
            <div className="h-full px-8 py-10 max-w-[1600px] mx-auto">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}
