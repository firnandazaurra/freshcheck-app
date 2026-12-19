'use client'
import { useEffect, useRef, useState } from 'react'
import { sb } from '@/lib/supabase'
import { saveInspection } from '@/lib/saveInspection'
import { Empty } from '@/components/Tunas'
export default function Scanner() {
  const vid = useRef<HTMLVideoElement>(null), cv = useRef<HTMLCanvasElement>(null), stream = useRef<MediaStream | null>(null)
  const [prods, setProds] = useState<any[]>([]), [bats, setBats] = useState<any[]>([]), [pid, setPid] = useState(''), [bid, setBid] = useState(''), [have, setHave] = useState(false), [live, setLive] = useState(false)
  const [res, setRes] = useState<any>(null), [grade, setGrade] = useState(''), [err, setErr] = useState(''), [ok, setOk] = useState(''), [file, setFile] = useState<File | null>(null), [busy, setBusy] = useState(false)
  useEffect(() => { sb.from('products').select('id,name').in('name', ['Strawberry', 'Banana', 'Apple']).then(r => setProds(r.data || [])); sb.from('inventory_batches').select('id,batch_code,product_id').then(r => setBats(r.data || [])); return stop }, [])
  const stop = () => { stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; setLive(false) }
  async function camOn() { setErr(''); try { stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); vid.current!.srcObject = stream.current; setLive(true); setHave(false); setRes(null) } catch { setErr('Kamera tidak tersedia atau izin ditolak. Gunakan Upload Image.') } }
  function capture() { const v = vid.current!, c = cv.current!; if (!live || !v.videoWidth) return setErr('Buka kamera terlebih dahulu.'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d')!.drawImage(v, 0, 0); c.toBlob(b => setFile(new File([b!], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' })), 'image/jpeg', .85); stop(); setHave(true); setRes(null) }
  function upload(f?: File) {
    if (!f) return; setErr('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) return setErr('Hanya JPG, PNG, atau WebP.'); if (f.size > 5e6) return setErr('Ukuran maksimal 5 MB.')
    const im = new Image(); im.onload = () => { const c = cv.current!; c.width = im.width; c.height = im.height; c.getContext('2d')!.drawImage(im, 0, 0); stop(); setFile(f); setHave(true); setRes(null) }; im.src = URL.createObjectURL(f)
  }
  function analyze() { // Demo Analysis: proporsi piksel gelap. BUKAN model AI terlatih; tanpa confidence.
    if (!pid) return setErr('Pilih produk.'); if (!have) return setErr('Ambil atau unggah foto dulu.'); setErr('')
    const t = document.createElement('canvas'); t.width = t.height = 64; const x = t.getContext('2d')!; x.drawImage(cv.current!, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data
    let dark = 0; for (let i = 0; i < d.length; i += 4) if (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2] < 70) dark++
    const r = dark / 4096, g = r < .12 ? 'A' : r < .3 ? 'B' : 'C'
    setRes({ g, defects: g === 'A' ? [] : g === 'B' ? ['Dark spots / discoloration'] : ['Extensive dark areas (possible mold)'], doubt: Math.abs(r - .12) < .03 || Math.abs(r - .3) < .04 }); setGrade(g)
  }
  async function save() {
    setBusy(true); setErr('')
    try { const id = await saveInspection({ product_id: pid, batch_id: bid, grade, defects: grade === res.g ? res.defects : [...res.defects, 'Manual override'], override: grade !== res.g, mode: 'demo', files: file ? [file] : [] }); setOk('Inspeksi tersimpan: ' + id + (bid ? '. Grade batch diperbarui.' : '')); setRes(null); setHave(false); setFile(null) }
    catch (e: any) { setErr(e.message) } setBusy(false)
  }
  return <><h2>AI Freshness Scanner</h2><p className="note"><b>Demo Analysis.</b> Hasil berasal dari analisis warna sederhana, bukan model AI terlatih, dan tanpa confidence score. Foto hanya menunjukkan kondisi visual, bukan kondisi internal atau keamanan pangan. Satu foto tidak mewakili seluruh batch; lakukan beberapa inspeksi sampel.</p>
    {err && <p className="err">{err}</p>}{ok && <p style={{ color: 'var(--gd)', fontWeight: 700 }}>{ok}</p>}
    {!prods.length && <p className="err">Tambahkan produk bernama Strawberry, Banana, atau Apple di halaman Products.</p>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 14 }}>
      <div className="card"><label>Product</label><select value={pid} onChange={e => { setPid(e.target.value); setBid('') }}><option value="">-</option>{prods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <video ref={vid} autoPlay playsInline muted style={{ width: '100%', maxHeight: 300, background: '#111', borderRadius: 8, marginTop: 10, display: live ? 'block' : 'none' }} /><canvas ref={cv} style={{ width: '100%', maxHeight: 300, objectFit: 'contain', background: '#111', borderRadius: 8, marginTop: 10, display: have ? 'block' : 'none' }} />
        <p><button className="btn s" onClick={camOn}>Open Camera</button> <button className="btn s" onClick={capture}>Capture</button> <button className="btn s o" onClick={camOn}>Retake</button> <label className="btn s o" style={{ display: 'inline-block', margin: 0, cursor: 'pointer' }}>Upload Image<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={e => upload(e.target.files?.[0])} /></label></p><button className="btn" onClick={analyze}>Analyze</button></div>
      <div className="card"><h3>Result</h3>{!res ? <Empty text="Ambil atau unggah foto, lalu klik Analyze." size={90} /> : <>
        <p>Suggested grade: <span className={'b ' + res.g}>Grade {res.g}</span><br />Defects: {res.defects.join(', ') || 'None detected'}<br />Date: {new Date().toLocaleDateString('id-ID')}</p>
        {res.doubt && <p className="err">Hasil kurang meyakinkan. Verifikasi manual diperlukan.</p>}
        <label>Verifikasi grade</label><select value={grade} onChange={e => setGrade(e.target.value)}><option>A</option><option>B</option><option>C</option></select>
        <p style={{ fontSize: 13, color: '#5d6f64' }}>Recommended: {grade === 'A' ? 'jual normal' : grade === 'B' ? 'prioritaskan penjualan dan periksa ulang' : 'pisahkan dan periksa manual'}</p>
        <label>Link to batch</label><select value={bid} onChange={e => setBid(e.target.value)}><option value="">(tidak dihubungkan)</option>{bats.filter(b => b.product_id === pid).map(b => <option key={b.id} value={b.id}>{b.batch_code}</option>)}</select>
        <p><button className="btn" disabled={busy} onClick={save}>Save Inspection</button> <button className="btn o" onClick={() => { setRes(null); setHave(false); setOk('') }}>Scan Another Product</button></p></>}</div></div></>
}
