'use client'
import Crud from '@/components/Crud'
export default function P() {
  return <Crud table="products" title="Products" fields={[{ k: 'name', l: 'Name', req: 1 }, { k: 'category', l: 'Category', req: 1, opts: ['Fruit', 'Vegetable', 'Herb', 'Other'] }, { k: 'unit', l: 'Unit', req: 1, opts: ['kg', 'pcs', 'pack'] }, { k: 'sku', l: 'SKU', req: 1 }, { k: 'unit_price', l: 'Unit price (Rp)', t: 'number', req: 1 }, { k: 'description', l: 'Description' }]}
    cols={[['Name', (r: any) => r.name], ['Category', (r: any) => r.category], ['Unit', (r: any) => r.unit], ['SKU', (r: any) => r.sku], ['Price', (r: any) => 'Rp' + Number(r.unit_price).toLocaleString('id-ID')]]} />
}
