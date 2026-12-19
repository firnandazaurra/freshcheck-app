'use client'
import { useEffect, useState } from 'react'
import { sb } from '@/lib/supabase'
import { makeRecs } from '@/lib/recs'
import { Empty } from '@/components/Tunas'
export default function R() {
  const [r, setR] = useState<any[]>([]), [err, setErr] = useState('')
  useEffect(() => { sb.from('inventory_batches').select('*,products(name,unit)').then(({ data, error }) => error ? setErr(error.message) : setR(makeRecs(data || []))) }, [])
  return <><h2>Smart Recommendations</h2><p>Berbasis aturan transparan dari grade, umur batch, dan jumlah stok. Bukan prediksi kedaluwarsa.</p>{err && <p className="err">{err}</p>}
    <div className="tw"><table><thead><tr><th>Prioritas</th><th>Tipe</th><th>Rekomendasi</th></tr></thead><tbody>{r.map((x, i) => <tr key={i}><td>{x.p}</td><td>{x.t}</td><td style={{ whiteSpace: 'normal' }}>{x.m}</td></tr>)}{!r.length && <tr><td colSpan={3}><Empty text="Tidak ada rekomendasi. Tambahkan batch dan inspeksi." size={90} /></td></tr>}</tbody></table></div></>
}
