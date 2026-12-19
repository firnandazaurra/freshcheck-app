import { sb, me } from '@/lib/supabase'
// Menyimpan inspeksi + hasil + gambar, lalu memperbarui grade batch (terburuk dari semua inspeksinya).
export async function saveInspection(o: { product_id: string; batch_id?: string; grade: string; defects: string[]; override: boolean; mode: 'demo' | 'model'; confidence?: number; files: File[] }) {
  const p = await me(); if (!p) throw new Error('Sesi berakhir')
  const { data: ins, error } = await sb.from('inspections').insert({ org_id: p.org_id, product_id: o.product_id, batch_id: o.batch_id || null, inspected_by: p.id, analysis_mode: o.mode, status: 'verified' }).select().single()
  if (error) throw error
  const r = await sb.from('quality_results').insert({ org_id: p.org_id, inspection_id: ins.id, grade: o.grade, defects: o.defects, confidence: o.confidence ?? null, manual_override: o.override }); if (r.error) throw r.error
  for (const x of o.files) {
    const path = `${p.org_id}/${ins.id}/${Date.now()}-${x.name.replace(/[^\w.-]/g, '_')}`
    const up = await sb.storage.from('inspection-images').upload(path, x, { contentType: x.type }); if (up.error) throw up.error
    await sb.from('inspection_images').insert({ org_id: p.org_id, inspection_id: ins.id, storage_path: path })
  }
  if (o.batch_id) {
    const { data } = await sb.from('quality_results').select('grade,inspections!inner(batch_id)').eq('inspections.batch_id', o.batch_id)
    const gs = (data || []).map((x: any) => x.grade), w = gs.includes('C') ? 'C' : gs.includes('B') ? 'B' : 'A'
    await sb.from('inventory_batches').update({ quality_grade: w, inspection_status: 'inspected' }).eq('id', o.batch_id)
  }
  return ins.id as string
}
