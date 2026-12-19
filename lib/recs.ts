// Rule-based, transparan. Input: inventory_batches dengan relasi products.
export function makeRecs(batches: any[]) {
  const r: any[] = [], now = Date.now()
  batches.filter(b => b.batch_status === 'active').forEach(b => {
    const n = `${b.batch_code} (${b.products?.name})`, g = b.quality_grade
    const age = Math.floor((now - new Date(b.date_received).getTime()) / 864e5)
    if (g === 'C') r.push({ p: 1, t: 'Manual inspection', m: `${n} Grade C: pisahkan dan periksa manual.` })
    if (g === 'B') r.push({ p: 2, t: 'Priority selling', m: `${n} Grade B: prioritaskan penjualan dan periksa ulang.` })
    if (!g) r.push({ p: 3, t: 'Needs inspection', m: `${n} belum diinspeksi.` })
    if (age >= 5) r.push({ p: 3, t: 'Stock monitoring', m: `${n} sudah ${age} hari sejak diterima (${b.storage_info || 'penyimpanan tidak dicatat'}). Pantau kondisinya.` })
    if (Number(b.quantity) < 10) r.push({ p: 2, t: 'Inventory alert', m: `Stok ${n} rendah: ${b.quantity} ${b.products?.unit}.` })
  })
  return r.sort((a, b) => a.p - b.p)
}
