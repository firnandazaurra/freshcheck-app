'use client'
import { useEffect, useState } from 'react'
import { sb } from '@/lib/supabase'
import { makeRecs } from '@/lib/recs'
import { Empty } from '@/components/Tunas'
const Bar = ({ l, v, max, c }: any) => <div style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '4px 0' }}><span style={{ width: 90, fontSize: 13 }}>{l}</span><i style={{ display: 'block', height: 10, borderRadius: 5, background: c || 'var(--g)', width: `${Math.max(2, (v / (max || 1)) * 100)}%` }} />{v}</div>
export default function D() {
  const [d, setD] = useState<any>(null), [err, setErr] = useState('')
  useEffect(() => { (async () => {
    const [p, b, i] = await Promise.all([sb.from('products').select('id', { count: 'exact', head: true }), sb.from('inventory_batches').select('*,products(name,unit,unit_price,category),suppliers(name)'), sb.from('inspections').select('id,inspected_at,products(name),quality_results(grade)').order('inspected_at', { ascending: false }).limit(200)])
    const e = p.error || b.error || i.error; if (e) return setErr(e.message); setD({ np: p.count, b: b.data, i: i.data })
  })() }, [])
  if (err) return <p className="err">{err}</p>; if (!d) return <Empty text="Memuat data..." bounce />
  const g = (x: string) => d.b.filter((r: any) => r.quality_grade === x).length
  const risk = d.b.filter((r: any) => ['B', 'C'].includes(r.quality_grade)).reduce((s: number, r: any) => s + r.quantity * r.products.unit_price, 0)
  const cats: any = {}; d.b.forEach((r: any) => { cats[r.products.category] = (cats[r.products.category] || 0) + Number(r.quantity) })
  const days = [...Array(7)].map((_, k) => { const t = new Date(Date.now() - (6 - k) * 864e5).toISOString().slice(0, 10); return [t.slice(5), d.i.filter((x: any) => x.inspected_at.startsWith(t)).length] })
  const sup: any = {}; d.b.forEach((r: any) => { const n = r.suppliers?.name || '-'; sup[n] = sup[n] || { n: 0, a: 0 }; if (r.quality_grade) { sup[n].n++; if (r.quality_grade === 'A') sup[n].a++ } })
  const k = [['Products', d.np], ['Batches', d.b.length], ['Inspections', d.i.length], ['Grade A', g('A')], ['Grade B', g('B')], ['Grade C', g('C')], ['At-risk value', 'Rp' + Math.round(risk).toLocaleString('id-ID')]]
  return <><h2>Dashboard</h2><div className="kpis">{k.map(x => <div className="card" key={x[0]}><b>{x[1]}</b>{x[0]}</div>)}</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 12 }}>
      <div className="card"><h3>Quality distribution</h3><Bar l="A" v={g('A')} max={d.b.length} /><Bar l="B" v={g('B')} max={d.b.length} c="var(--am)" /><Bar l="C" v={g('C')} max={d.b.length} c="var(--rd)" /></div>
      <div className="card"><h3>Inspection activity (7 hari)</h3>{days.map(x => <Bar key={x[0]} l={x[0]} v={x[1]} max={Math.max(1, ...days.map(y => +y[1]))} />)}</div>
      <div className="card"><h3>Inventory by category</h3>{Object.entries(cats).map(([c, v]: any) => <Bar key={c} l={c} v={v} max={Math.max(...Object.values(cats) as number[])} />)}</div>
      <div className="card"><h3>Supplier: % batch Grade A</h3>{Object.entries(sup).map(([n, s]: any) => <Bar key={n} l={n} v={s.n ? Math.round(s.a / s.n * 100) : 0} max={100} />)}</div></div>
    <h3>Smart recommendations</h3><div className="card">{makeRecs(d.b).slice(0, 5).map((x, i) => <p key={i}>{x.t}: {x.m}</p>)}{!makeRecs(d.b).length && <Empty text="Belum ada rekomendasi." size={90} />}</div></>
}
