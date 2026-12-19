'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { sb } from '@/lib/supabase'
export default function Auth({ initial }: { initial?: boolean }) {
  const r = useRouter(), [reg, setReg] = useState(!!initial), [f, setF] = useState({ name: '', biz: '', email: '', pw: '' }), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value })
  async function submit() {
    setMsg('')
    if (!/^\S+@\S+\.\S+$/.test(f.email) || f.pw.length < 8) return setMsg('Email valid dan password minimal 8 karakter diperlukan.')
    if (reg && (!f.name.trim() || !f.biz.trim())) return setMsg('Nama dan nama bisnis wajib diisi.')
    setBusy(true)
    if (reg) {
      const { data, error } = await sb.auth.signUp({ email: f.email, password: f.pw, options: { data: { full_name: f.name.trim(), business_name: f.biz.trim() } } })
      setBusy(false)
      if (error) return setMsg(error.message)
      if (!data.session) return setMsg('Akun dibuat. Cek email untuk konfirmasi, lalu login.')
    } else {
      const { error } = await sb.auth.signInWithPassword({ email: f.email, password: f.pw })
      setBusy(false)
      if (error) return setMsg(error.message)
    }
    r.push('/dashboard')
  }
  async function forgot() { if (!f.email) return setMsg('Isi email dulu.'); const { error } = await sb.auth.resetPasswordForEmail(f.email); setMsg(error ? error.message : 'Email reset password dikirim.') }
  return <div style={{ maxWidth: 400, margin: '60px auto', padding: 16 }}><a href="/" style={{ color: 'var(--g)', fontSize: 28, fontWeight: 800, textDecoration: 'none' }}>FreshCheck</a><h2>{reg ? 'Buat akun admin' : 'Login'}</h2>
    {reg && <><label>Full Name</label><input value={f.name} onChange={set('name')} /><label>Business Name</label><input value={f.biz} onChange={set('biz')} /></>}
    <label>Email</label><input value={f.email} onChange={set('email')} /><label>Password</label><input type="password" value={f.pw} onChange={set('pw')} />
    {msg && <p className="err">{msg}</p>}<p><button className="btn" disabled={busy} onClick={submit}>{reg ? 'Register' : 'Login'}</button> <button className="btn o" onClick={() => { r.push(reg ? '/login' : '/register') }}>{reg ? 'Sudah punya akun' : 'Daftar'}</button> {!reg && <button className="btn o" onClick={forgot}>Lupa password</button>}</p></div>
}
