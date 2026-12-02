/**
 * Striscia di numeri a colonne (etichetta sotto il valore) dentro la card di riepilogo.
 * Gli elementi falsy sono ignorati, così le voci condizionali si scrivono `cond && { ... }`.
 */
export function StatsStrip({ items }) {
  return (
    <div className="flex" style={{ borderTop: '1px solid var(--rx-border)' }}>
      {items.filter(Boolean).map((item, i) => (
        <div key={item.label} className="flex-1 flex flex-col items-center py-4"
          style={{ borderLeft: i > 0 ? '1px solid var(--rx-border)' : 'none' }}>
          <span className="font-display font-black text-[18px] text-white leading-none">{item.value}</span>
          <span className="font-display text-[8px] font-semibold tracking-[1.5px] uppercase mt-1.5"
            style={{ color: 'rgba(255,255,255,0.25)' }}>{item.label}</span>
        </div>
      ))}
    </div>
  )
}
