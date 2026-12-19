'use client'
import { useEffect, useState } from 'react'
import { sb, me } from '@/lib/supabase'
import { Empty } from '@/components/Tunas'
export default function Settings() {
  const [p, setP] = useState<any>(null), [org, setOrg] = useState(''), [team, setTeam] = useState<any[]>([]), [msg, setMsg] = useState('')
  const load = async () => { const u = await me(); setP(u); const o = await sb.from('organizations').select('name').single(); setOrg(o.data?.name || ''); const t = await sb.from('profiles').select('id,full_name,role'); setTeam(t.data || []) }
  useEffect(() => { load() }, [])
  async function saveOrg() { if (!org.trim()) return setMsg('Nama bisnis wajib diisi'); const { error } = await sb.from('organizations').update({ name: org.trim() }).eq('id', p.org_id); setMsg(error ? error.message : 'Business profile tersimpan') }
  async function saveName() { const { error } = await sb.from('profiles').update({ full_name: p.full_name.trim() }).eq('id', p.id); setMsg(error ? error.message : 'Profil tersimpan') }
  async function role(id: string, r: string) { const { error } = await sb.from('profiles').update({ role: r }).eq('id', id); setMsg(error ? error.message : 'Role diperbarui'); load() }
  if (!p) return <Empty text="Memuat..." bounce />; const adm = p.role === 'admin'
  return <><h2>Settings</h2>{msg && <p style={{ color: 'var(--gd)', fontWeight: 700 }}>{msg}</p>}
    <div className="card"><h3>Business Profile</h3><input disabled={!adm} value={org} onChange={e => setOrg(e.target.value)} /><p>{adm ? <button className="btn" onClick={saveOrg}>Simpan</button> : 'Hanya admin yang dapat mengubah.'}</p></div>
    <div className="card"><h3>User Profile</h3><input value={p.full_name} onChange={e => setP({ ...p, full_name: e.target.value })} /><p><button className="btn" onClick={saveName}>Simpan</button> <button className="btn o" onClick={async () => { const { data: { user } } = await sb.auth.getUser(); const { error } = await sb.auth.resetPasswordForEmail(user!.email!); setMsg(error ? error.message : 'Email reset password dikirim') }}>Reset password</button></p></div>
    <div className="card"><h3>Team & Roles</h3><p style={{ fontSize: 13 }}>Staf baru dibuat lewat undangan Supabase (dashboard Authentication). Di sini admin dapat mengubah role anggota yang sudah terdaftar di organisasi ini.</p><div className="tw"><table><tbody>{team.map(t => <tr key={t.id}><td>{t.full_name}</td><td><select disabled={!adm || t.id === p.id} value={t.role} onChange={e => role(t.id, e.target.value)}><option>admin</option><option>staff</option></select></td></tr>)}</tbody></table></div></div></>
}
