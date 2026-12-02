import { useRef, cloneElement, isValidElement } from 'react'
import { Pentagon }       from './Pentagon'
import { getStatsConfig } from '../../constants'
import { useFocusTrap }   from '../../hooks/useFocusTrap'
import { IconClose }      from './icons'
import { useEscapeKey } from '../../hooks/useEscapeKey'

export { XPBar } from './XPBar'

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ className = '', children, variant = 'green' }) {
  return (
    <div
      className={`p-5 rx-card ${className}`}
      style={variant === 'cyan'
        ? { borderColor: 'color-mix(in srgb, var(--rx-accent-2) 12%, transparent)' }
        : {}
      }
    >
      {children}
    </div>
  )
}

// ─── PageTitle ────────────────────────────────────────────────────────────────
// h1 di pagina — 3 dimensioni diverse (24/22/20px) per lo stesso ruolo
// semantico su pagine diverse, senza motivo. Uniformato a 20px (già la
// dimensione più diffusa). Margini/spaziatura restano a carico del chiamante
// via className, perché variano legittimamente in base al layout della pagina
// (riga flex con bottone accanto, sottotitolo sotto, pagina standalone...).
export function PageTitle({ children, className = '' }) {
  return (
    <h1 className={`font-display font-black text-[20px] text-white m-0 ${className}`}>
      {children}
    </h1>
  )
}

// ─── SectionLabel ─────────────────────────────────────────────────────────────
export function SectionLabel({ children, color = 'var(--rx-accent)', className = '' }) {
  return (
    <div
      className={`font-display text-[11px] font-semibold tracking-[3px] uppercase mb-3.5 ${className}`}
      style={{ color }}
    >
      {children}
    </div>
  )
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ color = 'var(--rx-accent)', className = '', children }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[10px] font-display font-bold tracking-wide ${className}`}
      style={{
        background: `color-mix(in srgb, ${color} 10%, transparent)`,
        color,
        border:     `1px solid color-mix(in srgb, ${color} 28%, transparent)`,
      }}
    >
      {children}
    </span>
  )
}

// ─── RankBadge ────────────────────────────────────────────────────────────────
// Pillola colorata col rank atleta ("S+", "A", ecc.) — condivisa tra ClientHub,
// GroupLeaderboard e qualunque altro punto mostri il rank accanto a un nome.
export function RankBadge({ label, color, size = 'md' }) {
  return (
    <span
      className={`inline-flex items-center shrink-0 rounded-[3px] font-display font-black ${size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-[12px] px-3 py-1'}`}
      style={{
        color,
        background: `color-mix(in srgb, ${color} 12%, transparent)`,
        border:     `1px solid color-mix(in srgb, ${color} 28%, transparent)`,
      }}
    >
      {label}
    </span>
  )
}

// ─── DayTabs ──────────────────────────────────────────────────────────────────
// Selettore "Giorno 1/2/3" read-only — condiviso tra la scheda attiva, lo
// storico archiviato e la vista cliente. Non copre WorkoutPlanForm.jsx: lì il
// tab attivo diventa un input di rinomina, un'interazione diversa, non una
// variante dello stesso componente.
export function DayTabs({ days, activeDay, onChange, color }) {
  if (!days || days.length <= 1) return null
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {days.map((d, i) => (
        <button
          key={i}
          onClick={() => onChange(i)}
          className="font-display text-[11px] font-bold px-3 py-1 rounded-[3px] cursor-pointer border transition-all"
          style={activeDay === i
            ? { background: `color-mix(in srgb, ${color} 18%, transparent)`, borderColor: `color-mix(in srgb, ${color} 55%, transparent)`, color }
            : { background: 'transparent', borderColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.35)' }
          }
        >
          {d.label || `Giorno ${i + 1}`}
        </button>
      ))}
    </div>
  )
}

// ─── SegmentedToggle ────────────────────────────────────────────────────────────
// Pillola di un selettore a scelta esclusiva (M/F, giorni ricorrenza, periodo
// wearable, bucket grafico XP...) — prima 4 implementazioni indipendenti, solo
// alcune dotate di aria-pressed. `solid` replica lo stile a bordo pieno/testo
// bianco di M/F e giorni ricorrenza; il default (soft) è il chip accent-tinted
// usato altrove (periodo wearable, bucket XP trend).
export function SegmentedToggle({ active, onClick, color = 'var(--rx-accent)', solid = false, className = '', children, ...props }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`font-display cursor-pointer border transition-all ${className}`}
      style={active
        ? solid
          ? { background: `color-mix(in srgb, ${color} 15%, transparent)`, borderColor: color, color: '#fff' }
          : { background: `color-mix(in srgb, ${color} 20%, transparent)`, borderColor: `color-mix(in srgb, ${color} 55%, transparent)`, color }
        : { background: 'transparent', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.35)' }
      }
      {...props}
    >
      {children}
    </button>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────
const MODAL_WIDTHS = {
  default: 'lg:w-[420px]',
  lg:      'lg:w-[720px]',
  xl:      'lg:w-[960px]',
}

export function Modal({ title, onClose, disableOverlayClose, size = 'default', accentColor = 'var(--rx-accent)', children }) {
  const dialogRef = useRef(null)
  useFocusTrap(dialogRef, true)

  useEscapeKey(onClose)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center lg:overflow-y-auto lg:p-4"
      style={{ background: 'rgba(8,12,18,0.9)' }}
      onClick={disableOverlayClose ? undefined : onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`rx-card p-6 lg:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:pb-8 w-full ${MODAL_WIDTHS[size]} max-w-none lg:max-w-[96vw] max-h-[90dvh] overflow-y-auto lg:max-h-none lg:overflow-visible lg:my-auto rounded-t-[16px]! rounded-b-none! lg:rounded-[4px]!`}
        style={{
          background:  'var(--rx-surface)',
          borderColor: `color-mix(in srgb, ${accentColor} 20%, transparent)`,
          boxShadow:   `0 20px 60px rgba(0,0,0,0.8), 0 0 40px color-mix(in srgb, ${accentColor} 15%, transparent)`,
        }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 id="modal-title" className="font-display text-white text-base m-0 tracking-wider">
            {title}
          </h3>
          <button
            onClick={onClose}
            aria-label="Chiudi"
            className="bg-transparent border-none text-white/30 cursor-pointer flex items-center justify-center hover:text-white/70 transition-colors"
          >
            <IconClose size={14} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ className = '', ...props }) {
  return <input className={`input-base ${className}`} {...props} />
}

// ─── Textarea ─────────────────────────────────────────────────────────────────
export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`input-base resize-y min-h-[60px] ${className}`}
      {...props}
    />
  )
}

// ─── Button ───────────────────────────────────────────────────────────────────
const PRIMARY_TEXT_COLOR = 'var(--rx-primary-text)'
// Rosso pieno uguale in tutti i temi: bianco su #dc2626 >= 4.5:1 (themes.contrast.test)
const DANGER_BACKGROUND = '#dc2626'

function variantStyles(variant, accentColor) {
  return {
    // Azione principale: una sola per schermata/dialog. Testo scuro fisso
    // (contrasto >= 4.5:1 su tutti gli accent dei temi, vedi themes.config.test).
    primary: {
      background: accentColor,
      border:     `1px solid ${accentColor}`,
      color:      PRIMARY_TEXT_COLOR,
      fontWeight: 700,
    },
    // Azione secondaria: tinta al 7%, bordo al 35%.
    secondary: {
      background: `color-mix(in srgb, ${accentColor} 7%, transparent)`,
      border:     `1px solid color-mix(in srgb, ${accentColor} 35%, transparent)`,
      color:      accentColor,
      fontWeight: 700,
    },
    danger: {
      background: DANGER_BACKGROUND,
      border:     'none',
      color:      '#ffffff',
    },
    // Ghost/outline rosso — per conferme distruttive dove il "danger" pieno
    // sopra risulterebbe più aggressivo dell'impatto reale dell'azione
    // (pattern nato in ConfirmDialog, riusato da GroupToggleDialog).
    dangerGhost: {
      background: 'color-mix(in srgb, #f87171 7%, transparent)',
      border:     '1px solid color-mix(in srgb, #f87171 35%, transparent)',
      color:      '#f87171',
      fontWeight: 700,
    },
    ghost: {
      background: 'transparent',
      border:     `1px solid color-mix(in srgb, ${accentColor} 30%, transparent)`,
      color:      accentColor,
    },
    // Cancel/dismiss neutro — pattern già dominante nei dialog (ConfirmDialog,
    // CreateMemberForm, GroupToggleDialog, ecc.) ma finora sempre ricopiato a mano.
    neutral: {
      background: 'transparent',
      border:     '1px solid rgba(255,255,255,0.1)',
      color:      'rgba(255,255,255,0.6)',
    },
  }[variant]
}

// Touch target minimo (px) di ogni bottone
const BUTTON_MIN_HEIGHT = 44

export function Button({ variant = 'secondary', size = 'md', padding: customPadding, loading, disabled, accentColor = 'var(--rx-accent)', className = '', children, ...props }) {
  const padding = customPadding ?? (size === 'sm' ? '8px 14px' : '12px 16px')
  return (
    <button
      disabled={loading || disabled}
      className={`
        px-4 font-display text-[13px] font-bold tracking-wider
        transition-all duration-200
        ${loading || disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:opacity-85'}
        ${className}
      `}
      style={{
        ...variantStyles(variant, accentColor),
        borderRadius: '3px',
        padding,
        minHeight: BUTTON_MIN_HEIGHT,
      }}
      {...props}
    >
      {loading ? 'ATTENDERE...' : children}
    </button>
  )
}

// ─── Field ────────────────────────────────────────────────────────────────────
export function Field({ label, error, htmlFor, children }) {
  const errorId = htmlFor ? `${htmlFor}-error` : undefined
  const child = (error && errorId && isValidElement(children))
    ? cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], errorId].filter(Boolean).join(' '),
        'aria-invalid': true,
      })
    : children

  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="text-white/40 text-[11px] font-display tracking-[3px] mb-1.5 block"
      >
        {label.toUpperCase()}
      </label>
      {child}
      {error && (
        <p id={errorId} role="alert" className="m-0 mt-1 text-red-400 font-body text-[12px]">{error}</p>
      )}
    </div>
  )
}

// ─── WarningNote ──────────────────────────────────────────────────────────────
// Avviso ambra in linea (--rx-warning, uguale su tutti i temi): informa senza
// bloccare, es. informativa mancante o percorso non standard. `action` opzionale
// a destra (es. un <Button>), `id` per collegarlo con aria-describedby.
export function WarningNote({ id, title, children, action, className = '' }) {
  return (
    <div
      id={id}
      className={`flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 rounded-[4px] ${className}`}
      style={{
        background: 'color-mix(in srgb, var(--rx-warning) 7%, transparent)',
        border:     '1px solid color-mix(in srgb, var(--rx-warning) 30%, transparent)',
      }}
    >
      <div className="flex-1 min-w-0 font-body text-[12px] leading-relaxed" style={{ color: 'var(--rx-text-muted)' }}>
        {title && (
          <span className="font-display text-[9px] font-bold tracking-[2px] uppercase mr-2 align-middle" style={{ color: 'var(--rx-warning)' }}>
            {title}
          </span>
        )}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, color = 'var(--rx-accent)', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center gap-3">
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center"
        style={{ background: `color-mix(in srgb, ${color} 14%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 30%, transparent)` }}
      >
        <div style={{ color: `color-mix(in srgb, ${color} 85%, transparent)` }}>{icon}</div>
      </div>
      <div className="font-display font-bold text-[13px] text-white/50">{title}</div>
      {description && (
        <div className="font-body text-[12px] text-white/60 max-w-[200px] leading-relaxed">{description}</div>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="font-display"
          style={{
            marginTop: 4,
            padding: '7px 16px',
            fontSize: 10, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase',
            cursor: 'pointer',
            background: `color-mix(in srgb, ${color} 14%, transparent)`,
            border: `1px solid color-mix(in srgb, ${color} 40%, transparent)`,
            borderRadius: 3,
            color,
            transition: 'opacity 150ms',
          }}
          onMouseEnter={e => { e.currentTarget.style.opacity = '0.75' }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}
        >
          {action.label}
        </button>
      )}
    </div>
  )
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
// Riquadro numero+label per dashboard aggregate (super_admin, org_admin) — prima
// duplicato identico in AdminDashboard.jsx e OrgDashboard.jsx, con lo stesso bug
// silenzioso di CLAUDE.md P1.3 (`color + '22'` produceva un bordo invisibile
// quando `color` era una CSS var come `var(--rx-accent)`, non un hex).
export function StatCard({ label, value, color }) {
  return (
    <div
      className="p-5 rounded-[4px]"
      style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid color-mix(in srgb, ${color} 13%, transparent)` }}
    >
      <div className="font-display font-black text-[32px] mb-1" style={{ color }}>
        {value}
      </div>
      <div className="font-body text-[12px] text-white/40">{label}</div>
    </div>
  )
}

// ─── ActivityLog ──────────────────────────────────────────────────────────────
export function ActivityLog({ log = [], color, limit = 5 }) {
  return (
    <div
      className="rounded-[4px] p-5 rx-card"
    >
      <SectionLabel>◈ Attività recenti</SectionLabel>
      {log.length === 0 && (
        <EmptyState
          color={color}
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
          title="Nessuna attività"
          description="Sessioni e campionamenti appariranno qui man mano che vengono registrati."
        />
      )}
      {log.slice(0, limit).map((entry, i) => (
        <div key={i} className="flex gap-2.5 items-start mb-2.5">
          <div className="flex flex-col items-center pt-1.5 gap-1">
            <div className="w-[5px] h-[5px] rounded-full shrink-0" style={{ background: color ? `${color}88` : 'color-mix(in srgb, var(--rx-accent) 55%, transparent)' }} />
            {i < Math.min(log.length, limit) - 1 && (
              <div className="w-px flex-1 min-h-[12px]" style={{ background: 'rgba(255,255,255,0.06)' }} />
            )}
          </div>
          <div className="flex-1 pb-1">
            <div className="font-body text-[13px] text-white/70">{entry.action}</div>
            <div className="flex gap-2 mt-0.5">
              <span className="font-body text-[11px] text-white/60">{entry.date}</span>
              {entry.xp > 0 && (
                <span className="font-display text-[10px]" style={{ color: color ?? 'var(--rx-accent)' }}>+{entry.xp} XP</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── StatsSection ─────────────────────────────────────────────────────────────
export function StatsSection({ stats = {}, prevStats = null, categoria = 'health', color, pentagonSize = 130, rankObj }) {
  const config     = getStatsConfig(categoria)
  const statKeys   = config.map(t => t.stat)
  const statLabels = config.map(t => t.label)

  return (
    <div className="grid gap-6 grid-cols-1 sm:grid-cols-[3fr_2fr]" data-testid="stats-section">
      {/* Barre statistiche */}
      <div className="flex flex-col justify-center gap-3">
        {statKeys.map((key, i) => {
          const val   = stats[key] ?? 0
          const prev  = prevStats?.[key] ?? null
          const delta = prev !== null ? val - prev : null

          return (
            <div key={key} className="flex items-center gap-3">
              <span className="font-body text-[12px] text-white/50 w-20 shrink-0">
                {statLabels[i]}
              </span>
              <div
                data-testid="stats-track"
                className="flex-1 h-[5px] rounded-full overflow-hidden"
                style={{ background: 'color-mix(in srgb, var(--rx-accent-2) 10%, transparent)' }}
              >
                <div
                  className="h-full rounded-full transition-[width] duration-700"
                  style={{ width: `${val}%`, background: color }}
                />
              </div>
              <span
                className="font-display text-[13px] font-bold w-7 text-right tabular-nums"
                style={{ color }}
              >
                {val}
              </span>
              {delta !== null && (
                <span
                  className="font-display text-[10px] w-8 text-right tabular-nums"
                  style={{ color: delta > 0 ? '#34d399' : delta < 0 ? '#f87171' : 'rgba(255,255,255,0.2)' }}
                >
                  {delta > 0 ? `+${delta}` : delta === 0 ? '—' : delta}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {/* Pentagon + rank */}
      <div className="flex flex-col items-center justify-center gap-2">
        <Pentagon
          stats={stats}
          statKeys={statKeys}
          statLabels={statLabels}
          color={color}
          size={pentagonSize}
        />
        {rankObj && (
          <div className="font-display font-black px-2.5 py-0.5 rounded-[3px]"
            style={{ fontSize: 10, background: color + '1e', color, border: `1px solid ${color}40` }}>
            {rankObj.label}
          </div>
        )}
      </div>
    </div>
  )
}
