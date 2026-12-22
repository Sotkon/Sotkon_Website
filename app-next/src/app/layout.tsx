import type { Metadata } from 'next'
import './globals.css'
export const metadata: Metadata = { title: 'Sotkon | News demo', description: 'Demonstração de notícias Sotkon Waste Systems.' }
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt"><body>{children}</body></html> }
