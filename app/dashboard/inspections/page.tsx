'use client'
import { useEffect, useState } from 'react'
import { sb, me } from '@/lib/supabase'
import { Empty } from '@/components/Tunas'
const G = (g: string) => <span className={'b ' + (g || 'N')}>{g || '-'}</span>
export default function I() {
  const [rows, setRows] = useState<any[]>([]), [prods, setProds] = useState<any[]>([]), [bats, setBats] = useState<any[]>([]), [f, setF] = useState<any>({}), [nw, setNw] = useState<any>(null), [files, setFiles] = useState<File[]>([]), [err, setErr] = useState(''), [view, setView] = useState<any>(null), [busy, setBusy] = useState(false)
  const load = async () => {
    const { data, error } = await sb.from('inspections').select('*,products(name),inventory_batches(batch_code),profiles(full_name),quality_results(grade,defects,manual_override),inspection_images(storage_path)').order('inspected_at', { ascending: false })
    error ? setErr(error.message) : setRows(data || [])
  }
  useEffect(() => { load(); sb.from('products').select('id,name').then(r => setProds(r.data || [])); sb.from('inventory_batches').select('id,batch_code,product_id').then(r => setBats(r.data || [])) }, [])
  async function save() {
    setErr('')
    if (!nw.product_id || !nw.grade) return setErr('Produk dan grade wajib diisi')
    for (const x of files) { if (!['image/jpeg', 'image/png', 'image/webp'].includes(x.type)) return setErr('Gambar harus JPG, PNG, atau WebP'); if (x.size > 5e6) return setErr('Ukuran gambar maksimal 5 MB') }
    setBusy(true); const p = await me(); if (!p) return
    const { data: ins, error } = await sb.from('inspections').insert({ org_id: p.org_id, product_id: nw.product_id, batch_id: nw.batch_id || null, inspected_by: p.id, analysis_mode: 'demo', status: 'verified' }).select().single()
    if (error) { setBusy(false); return setErr(error.message) }
    const defects = (nw.defects || '').split(',').map((s: string) => s.trim()).filter(Boolean)
    await sb.from('quality_results').insert({ org_id: p.org_id, inspection_id: ins.id, grade: nw.grade, defects, manual_override: true })
    for (const x of files) {
      const path = `${p.org_id}/${ins.id}/${Date.now()}-${x.name.replace(/[^\w.-]/g, '_')}`
      const up = await sb.storage.from('inspection-images').upload(path, x, { contentType: x.type })
      if (up.error) { setErr('Upload gagal: ' + up.error.message); continue }
      await sb.from('inspection_images').insert({ org_id: p.org_id, inspection_id: ins.id, storage_path: path })
    }
    if (nw.batch_id) { // grade batch = yang terburuk dari semua inspeksinya
      const { data } = await sb.from('quality_results').select('grade,inspections!inner(batch_id)').eq('inspections.batch_id', nw.batch_id)
      const gs = (data || []).map((x: any) => x.grade), w = gs.includes('C') ? 'C' : gs.includes('B') ? 'B' : 'A'
      await sb.from('inventory_batches').update({ quality_grade: w, inspection_status: 'inspected' }).eq('id', nw.batch_id)
    }
    setBusy(false); setNw(null); setFiles([]); load()
  }
  async function show(r: any) { const urls: string[] = []; for (const i of (r.inspection_images || [])) { const { data } = await sb.storage.from('inspection-images').createSignedUrl(i.storage_path, 300); if (data) urls.push(data.signedUrl) } setView({ r, urls }) }
  const shown = rows.filter(r => (!f.p || r.product_id === f.p) && (!f.g || (r.quality_results || [])[0]?.grade === f.g) && (!f.d || r.inspected_at >= f.d))
  return <><div className="row"><h2>Inspection history</h2><button className="btn" onClick={() => setNw({})}>New inspection</button></div>{err && <p className="err">{err}</p>}
    {nw && <div className="card"><h3>New inspection</h3><p style={{ fontSize: 13 }}>Mode: <b>Demo / verifikasi manual</b>. Grade diisi manual oleh pemeriksa; belum ada model AI terlatih. Foto hanya menunjukkan kondisi visual.</p>
      <label>Product *</label><select onChange={e => setNw({ ...nw, product_id: e.target.value, batch_id: '' })}><option value="">-</option>{prods.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
      <label>Batch (opsional, boleh banyak inspeksi sampel)</label><select value={nw.batch_id || ''} onChange={e => setNw({ ...nw, batch_id: e.target.value })}><option value="">-</option>{bats.filter(b => b.product_id === nw.product_id).map(b => <option key={b.id} value={b.id}>{b.batch_code}</option>)}</select>
      <label>Grade *</label><select onChange={e => setNw({ ...nw, grade: e.target.value })}><option value="">-</option><option>A</option><option>B</option><option>C</option></select>
      <label>Defects (pisahkan dengan koma)</label><input onChange={e => setNw({ ...nw, defects: e.target.value })} />
      <label>Foto (JPG/PNG/WebP, maks 5 MB, boleh beberapa)</label><input type="file" multiple accept="image/jpeg,image/png,image/webp" capture="environment" onChange={e => setFiles(Array.from(e.target.files || []))} />
      <p><button className="btn" disabled={busy} onClick={save}>Save Inspection</button> <button className="btn o" onClick={() => setNw(null)}>Batal</button></p></div>}
    <div className="row"><select style={{ width: 160 }} onChange={e => setF({ ...f, p: e.target.value })}><option value="">Semua produk</option>{prods.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select><select style={{ width: 130 }} onChange={e => setF({ ...f, g: e.target.value })}><option value="">Semua grade</option><option>A</option><option>B</option><option>C</option></select><input style={{ width: 160 }} type="date" onChange={e => setF({ ...f, d: e.target.value })} /></div>
    <div className="tw"><table><thead><tr><th>Waktu</th><th>Product</th><th>Batch</th><th>Grade</th><th>Defects</th><th>Mode</th><th>By</th><th></th></tr></thead><tbody>
      {shown.map(r => <tr key={r.id}><td>{new Date(r.inspected_at).toLocaleString('id-ID')}</td><td>{r.products?.name}</td><td>{r.inventory_batches?.batch_code || '-'}</td><td>{G((r.quality_results || [])[0]?.grade)}</td><td>{([].concat((r.quality_results || [])[0]?.defects || [])).join(', ') || 'None'}</td><td>{r.analysis_mode === 'demo' ? 'Demo/manual' : 'Model'}</td><td>{r.profiles?.full_name}</td><td><button className="btn s o" onClick={() => show(r)}>View ({(r.inspection_images || []).length})</button></td></tr>)}
      {!shown.length && <tr><td colSpan={8}><Empty text="Belum ada inspeksi." size={90} /></td></tr>}</tbody></table></div>
    {view && <div className="card"><h3>Detail inspeksi</h3>{view.urls.map((u: string) => <img key={u} src={u} style={{ maxWidth: 260, margin: 4, borderRadius: 8 }} />)}{!view.urls.length && <p>Tidak ada gambar.</p>}<p>ID: {view.r.id}</p><button className="btn o" onClick={() => setView(null)}>Tutup</button></div>}</>
}
