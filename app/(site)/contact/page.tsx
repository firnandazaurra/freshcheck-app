'use client'
import { useState } from 'react'
export default function C() {
  const [f, setF] = useState({ n: '', e: '', m: '' }), [err, setErr] = useState('')
  const go = () => { if (!f.n.trim() || !/^\S+@\S+\.\S+$/.test(f.e) || !f.m.trim()) return setErr('Lengkapi nama, email valid, dan pesan.'); window.location.href = `mailto:hello@freshcheck.example?subject=${encodeURIComponent('Inquiry dari ' + f.n)}&body=${encodeURIComponent(f.m + '\n\n' + f.e)}` }
  return <div className="wrap" style={{ maxWidth: 560, padding: '56px 24px' }}><h1>Contact</h1><p>Form ini membuka aplikasi email Anda. Ganti alamat tujuan di kode sebelum rilis.</p>
    <label>Nama</label><input onChange={e => setF({ ...f, n: e.target.value })} /><label>Email</label><input onChange={e => setF({ ...f, e: e.target.value })} /><label>Pesan</label><input onChange={e => setF({ ...f, m: e.target.value })} />{err && <p className="err">{err}</p>}<p><button className="btn" onClick={go}>Kirim</button></p></div>
}
