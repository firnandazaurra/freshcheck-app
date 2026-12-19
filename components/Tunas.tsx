// Maskot Tunas: komponen tampilan saja (tanpa logika data).
export function Tunas({ size = 120, face = false, bounce = false, alt = '', className = '' }: { size?: number; face?: boolean; bounce?: boolean; alt?: string; className?: string }) {
  return <img src={face ? '/tunas-face.webp' : '/tunas.webp'} alt={alt} width={size} height={size} className={'tn' + (bounce ? ' bounce' : '') + (className ? ' ' + className : '')} />
}
export function Empty({ text, size = 110, bounce = false }: { text: string; size?: number; bounce?: boolean }) {
  return <div className="empty"><Tunas size={size} bounce={bounce} /><p>{text}</p></div>
}
