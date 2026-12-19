'use client'
import Crud from '@/components/Crud'
export default function S() {
  return <Crud table="suppliers" title="Suppliers" fields={[{ k: 'name', l: 'Name', req: 1 }, { k: 'contact_person', l: 'Contact person' }, { k: 'email', l: 'Email', t: 'email' }, { k: 'phone', l: 'Phone' }, { k: 'address', l: 'Address' }]}
    cols={[['Name', (r: any) => r.name], ['Contact', (r: any) => r.contact_person], ['Email', (r: any) => r.email], ['Phone', (r: any) => r.phone], ['Address', (r: any) => r.address]]} />
}
