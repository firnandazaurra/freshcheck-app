'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { sb, me } from '@/lib/supabase'
import { Tunas, Empty } from '@/components/Tunas'
const nav = [['', 'Overview'], ['scanner', 'AI Scanner'], ['inventory', 'Inventory'], ['products', 'Products'], ['inspections', 'Quality Inspection'], ['recommendations', 'Recommendations'], ['suppliers', 'Suppliers'], ['reports', 'Reports & Analytics'], ['settings', 'Settings']]
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const r = useRouter(), path = usePathname(), [u, setU] = useState<any>(null)
  useEffect(() => { me().then(p => p ? setU(p) : r.replace('/login')) }, [])
  if (!u) return <div className="boot"><Empty text="Memuat..." bounce /></div>
  return <div className="shell"><aside><Link href="/" className="brand"><Tunas face size={44} />FreshCheck</Link>{nav.map(n => <Link key={n[0]} href={'/dashboard' + (n[0] ? '/' + n[0] : '')} className={path === '/dashboard' + (n[0] ? '/' + n[0] : '') ? 'on' : ''}>{n[1]}</Link>)}
    <button onClick={async () => { await sb.auth.signOut(); r.replace('/login') }}>Logout</button></aside><div><header className="top"><b>{(nav.find(n => path === '/dashboard' + (n[0] ? '/' + n[0] : '')) || nav[0])[1]}</b><span>{u.full_name} · {u.role}</span></header><main>{children}</main></div></div>
}
