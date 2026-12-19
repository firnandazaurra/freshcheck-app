import './globals.css'
export const metadata = { title: 'FreshCheck', description: 'See Freshness. Reduce Loss. Protect Quality.' }
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="id"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;700;800&display=swap" /></head><body>{children}</body></html>
}
