'use client'
import Crud from '@/components/Crud'
import { Empty } from '@/components/Tunas'
import { sb, me } from '@/lib/supabase'
const G = (g: string) => <span className={'b ' + (g || 'N')}>{g ? 'Grade ' + g : 'Not inspected'}</span>
async function move(r: any, load: () => void, setErr: (s: string) => void) {
  const v = prompt(`Stok ${r.batch_code}: ${r.quantity}. Masukkan jumlah (+ masuk, - keluar):`); if (!v) return
  const n = Number(v); if (!n) return setErr('Jumlah tidak valid')
  const note = prompt('Catatan (mis. terjual, dibuang):') || ''; const p = await me(); if (!p) return
  const { error } = await sb.from('stock_movements').insert({ org_id: p.org_id, batch_id: r.id, movement_type: n > 0 ? 'in' : 'out', quantity: Math.abs(n), note, created_by: p.id })
  error ? setErr(error.message.includes('quantity') ? 'Stok tidak boleh negatif' : error.message) : (setErr(''), load())
}
export default function B() {
  return <><Crud table="inventory_batches" title="Inventory Batches" select="*,products(name,unit),suppliers(name)" initialQty="quantity"
    fields={[{ k: 'batch_code', l: 'Batch ID', req: 1, noEdit: 0 }, { k: 'product_id', l: 'Product', req: 1, opts: { table: 'products', label: 'name' } }, { k: 'supplier_id', l: 'Supplier', opts: { table: 'suppliers', label: 'name' } }, { k: 'quantity', l: 'Initial quantity', t: 'number', req: 1, noEdit: 1 }, { k: 'date_received', l: 'Date received', t: 'date', req: 1 }, { k: 'storage_info', l: 'Storage' }, { k: 'batch_status', l: 'Batch status', opts: ['active', 'sold_out', 'discarded'] }]}
    cols={[['Batch', (r: any) => r.batch_code], ['Product', (r: any) => r.products?.name], ['Supplier', (r: any) => r.suppliers?.name || '-'], ['Qty', (r: any) => `${r.quantity} ${r.products?.unit}`], ['Received', (r: any) => r.date_received], ['Storage', (r: any) => r.storage_info], ['Quality', (r: any) => G(r.quality_grade)], ['Status', (r: any) => r.batch_status]]}
    extra={(r: any, load: any, setErr: any) => <button className="btn s" onClick={() => move(r, load, setErr)}>Stock</button>} />
    <h3>Stock movements terbaru</h3><Moves /></>
}
import { useEffect, useState } from 'react'
function Moves() {
  const [m, setM] = useState<any[]>([])
  useEffect(() => { sb.from('stock_movements').select('*,inventory_batches(batch_code)').order('created_at', { ascending: false }).limit(15).then(({ data }) => setM(data || [])) }, [])
  return <div className="tw"><table><thead><tr><th>Waktu</th><th>Batch</th><th>Tipe</th><th>Qty</th><th>Catatan</th></tr></thead><tbody>{m.map(x => <tr key={x.id}><td>{new Date(x.created_at).toLocaleString('id-ID')}</td><td>{x.inventory_batches?.batch_code}</td><td>{x.movement_type}</td><td>{x.quantity}</td><td>{x.note}</td></tr>)}{!m.length && <tr><td colSpan={5}><Empty text="Belum ada pergerakan stok." size={90} /></td></tr>}</tbody></table></div>
}
