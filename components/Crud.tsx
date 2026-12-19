'use client'
import { useEffect, useState } from 'react'
import { sb, me } from '@/lib/supabase'
import { Empty } from '@/components/Tunas'
// fields: {k,l,t?,req?,min?,opts?:string[]|{table,label}, noEdit?}  cols: [label, (row)=>node]
export default function Crud({ table, title, fields, cols, select = '*', initialQty, extra }: any) {
  const [rows, setRows] = useState<any[]>([]), [opts, setOpts] = useState<any>({}), [ed, setEd] = useState<any>(null), [err, setErr] = useState(''), [q, setQ] = useState(''), [admin, setAdmin] = useState(false)
  const load = async () => { const { data, error } = await sb.from(table).select(select).order('created_at', { ascending: false }); error ? setErr(error.message) : setRows(data || []) }
  useEffect(() => {
    load(); me().then(p => setAdmin(p?.role === 'admin'))
    fields.forEach(async (f: any) => { if (f.opts && !Array.isArray(f.opts)) { const { data } = await sb.from(f.opts.table).select('id,' + f.opts.label); setOpts((o: any) => ({ ...o, [f.k]: data || [] })) } })
  }, [])
  async function save() {
    setErr('')
    for (const f of fields) {
      if (ed.id && f.noEdit) continue
      const v = ed[f.k]
      if (f.req && (v === undefined || v === '' || v === null)) return setErr(`${f.l} wajib diisi`)
      if (f.t === 'number' && v !== '' && v !== undefined && Number(v) < 0) return setErr(`${f.l} tidak boleh negatif`)
    }
    const p = await me(); if (!p) return
    const payload: any = {}
    fields.forEach((f: any) => { if (ed.id && f.noEdit) return; let v = ed[f.k]; if (v === '' || v === undefined) v = null; if (f.t === 'number' && v !== null) v = Number(v); payload[f.k] = v })
    if (ed.id) { const { error } = await sb.from(table).update(payload).eq('id', ed.id); if (error) return setErr(error.message) }
    else {
      const qty = initialQty ? payload[initialQty] : null
      if (initialQty) payload[initialQty] = 0
      const { data, error } = await sb.from(table).insert({ ...payload, org_id: p.org_id }).select().single()
      if (error) return setErr(error.message)
      if (initialQty && qty > 0) { const { error: e2 } = await sb.from('stock_movements').insert({ org_id: p.org_id, batch_id: data.id, movement_type: 'in', quantity: qty, note: 'Penerimaan awal', created_by: p.id }); if (e2) return setErr(e2.message) }
    }
    setEd(null); load()
  }
  async function del(id: string) { if (!confirm('Hapus data ini?')) return; const { error } = await sb.from(table).delete().eq('id', id); error ? setErr(error.message) : load() }
  const shown = rows.filter(r => JSON.stringify(r).toLowerCase().includes(q.toLowerCase()))
  return <>
    <div className="row"><h2>{title}</h2><input style={{ width: 200 }} placeholder="Cari" value={q} onChange={e => setQ(e.target.value)} /><button className="btn" onClick={() => setEd({})}>Add</button></div>
    {err && <p className="err">{err}</p>}
    {ed && <div className="card"><h3>{ed.id ? 'Edit' : 'Tambah'} {title}</h3>{fields.filter((f: any) => !(ed.id && f.noEdit)).map((f: any) => <div key={f.k}><label>{f.l}{f.req && ' *'}</label>
      {f.opts ? <select value={ed[f.k] ?? ''} onChange={e => setEd({ ...ed, [f.k]: e.target.value })}><option value="">-</option>{(Array.isArray(f.opts) ? f.opts.map((o: string) => ({ id: o, n: o })) : (opts[f.k] || []).map((o: any) => ({ id: o.id, n: o[f.opts.label] }))).map((o: any) => <option key={o.id} value={o.id}>{o.n}</option>)}</select>
        : <input type={f.t || 'text'} value={ed[f.k] ?? ''} onChange={e => setEd({ ...ed, [f.k]: e.target.value })} />}</div>)}
      <p><button className="btn" onClick={save}>Simpan</button> <button className="btn o" onClick={() => setEd(null)}>Batal</button></p></div>}
    <div className="tw"><table><thead><tr>{cols.map((c: any) => <th key={c[0]}>{c[0]}</th>)}<th></th></tr></thead><tbody>
      {shown.map(r => <tr key={r.id}>{cols.map((c: any) => <td key={c[0]}>{c[1](r)}</td>)}<td><button className="btn s o" onClick={() => setEd(r)}>Edit</button> {extra && extra(r, load, setErr)} {admin && <button className="btn s d" onClick={() => del(r.id)}>Delete</button>}</td></tr>)}
      {!shown.length && <tr><td colSpan={cols.length + 1}><Empty text="Belum ada data. Klik Add untuk menambahkan." size={90} /></td></tr>}</tbody></table></div></>
}
