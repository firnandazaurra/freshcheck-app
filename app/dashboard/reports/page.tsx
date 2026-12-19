'use client'
import { useEffect, useState } from 'react'
import { sb } from '@/lib/supabase'
import { Empty } from '@/components/Tunas'
export default function Reports() {
  const [days, setDays] = useState(30), [ins, setIns] = useState<any[]>([]), [mv, setMv] = useState<any[]>([]), [bt, setBt] = useState<any[]>([]), [err, setErr] = useState('')
  useEffect(() => { const from = days ? new Date(Date.now() - days * 864e5).toISOString() : '1970-01-01'; (async () => {
    const [a, b, c] = await Promise.all([sb.from('inspections').select('id,inspected_at,products(name),inventory_batches(batch_code,suppliers(name)),quality_results(grade,defects)').gte('inspected_at', from), sb.from('stock_movements').select('*,inventory_batches(batch_code)').gte('created_at', from).order('created_at', { ascending: false }), sb.from('inventory_batches').select('quantity,quality_grade,products(unit_price)')])
    const e = a.error || b.error || c.error; if (e) return setErr(e.message); setIns(a.data || []); setMv(b.data || []); setBt(c.data || []) })() }, [days])
  const val = bt.reduce((s, b) => s + b.quantity * b.products.unit_price, 0), risk = bt.filter(b => ['B', 'C'].includes(b.quality_grade)).reduce((s, b) => s + b.quantity * b.products.unit_price, 0)
  const gr = (g: string) => ins.filter(i => i.quality_results[0]?.grade === g).length
  const sup: any = {}; ins.forEach(i => { const n = i.inventory_batches?.suppliers?.name; if (!n) return; sup[n] = sup[n] || { n: 0, a: 0 }; sup[n].n++; if (i.quality_results[0]?.grade === 'A') sup[n].a++ })
  function csv() { const L = [['id', 'date', 'product', 'batch', 'grade', 'defects']].concat(ins.map(i => [i.id, i.inspected_at, i.products?.name, i.inventory_batches?.batch_code || '', i.quality_results[0]?.grade, (i.quality_results[0]?.defects || []).join('|')])); const t = L.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'inspections.csv'; a.click() }
  const rp = (n: number) => 'Rp' + Math.round(n).toLocaleString('id-ID')
  return <><div className="row"><h2>Reports & Analytics</h2><select style={{ width: 130 }} value={days} onChange={e => setDays(+e.target.value)}><option value={7}>7 hari</option><option value={30}>30 hari</option><option value={0}>Semua</option></select><button className="btn" onClick={csv}>Export CSV</button></div>{err && <p className="err">{err}</p>}
    <div className="kpis"><div className="card"><b>{ins.length}</b>Inspections</div><div className="card"><b>{rp(val)}</b>Inventory value</div><div className="card"><b>{rp(risk)}</b>At-risk value</div><div className="card"><b>{gr('A')}/{gr('B')}/{gr('C')}</b>Grade A/B/C</div></div>
    <h3>Supplier quality</h3><div className="tw"><table><thead><tr><th>Supplier</th><th>Inspections</th><th>Grade A %</th></tr></thead><tbody>{Object.entries(sup).map(([n, s]: any) => <tr key={n}><td>{n}</td><td>{s.n}</td><td>{Math.round(s.a / s.n * 100)}%</td></tr>)}{!Object.keys(sup).length && <tr><td colSpan={3}><Empty text="Belum ada data." size={90} /></td></tr>}</tbody></table></div>
    <h3>Stock movements</h3><div className="tw"><table><thead><tr><th>Waktu</th><th>Batch</th><th>Tipe</th><th>Qty</th><th>Catatan</th></tr></thead><tbody>{mv.map(m => <tr key={m.id}><td>{new Date(m.created_at).toLocaleString('id-ID')}</td><td>{m.inventory_batches?.batch_code}</td><td>{m.movement_type}</td><td>{m.quantity}</td><td>{m.note}</td></tr>)}{!mv.length && <tr><td colSpan={5}><Empty text="Belum ada data." size={90} /></td></tr>}</tbody></table></div></>
}
