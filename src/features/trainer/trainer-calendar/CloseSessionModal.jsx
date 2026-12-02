import { useState, useRef } from 'react'
import { calcSessionXP, calcStreakPreview } from '../../../utils/gamification'
import { countLabel } from '../../../utils/plural'
import { useFocusTrap } from '../../../hooks/useFocusTrap'
import { Button } from '../../../components/ui'
import { COINS_PER_SESSION } from '../../../constants'
import { useEscapeKey } from '../../../hooks/useEscapeKey'

export function CloseSessionModal({ slot, clients, hasGamification, terminology, onClose, onConfirm }) {
  const slotClients = slot.clientIds
    .map(id => clients.find(c => c.id === id))
    .filter(Boolean)

  const [attendees, setAttendees] = useState(slot.clientIds) // default tutti presenti
  const dialogRef = useRef(null)
  useFocusTrap(dialogRef, true)

  useEscapeKey(onClose)

  const toggleAttendee = (id) =>
    setAttendees(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )

  const absentCount  = slot.clientIds.length - attendees.length
  const presentCount = attendees.length

  // Preview XP e streak per UI — solo nei moduli con gamification
  const getPresentLabel = (client) => {
    if (!hasGamification) return 'Presente'
    const streak = calcStreakPreview(client)
    const xp = calcSessionXP(client.baseXP ?? 50, streak)
    return `+${xp} XP · streak ${streak}`
  }

  // Il bottone resta disabilitato finché la chiusura non risponde: un doppio
  // tap chiamava chiudiSessione due volte.
  const [saving, setSaving] = useState(false)

  const handleConfirm = async () => {
    if (saving) return
    setSaving(true)
    try {
      await onConfirm(attendees)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(8,12,18,0.9)' }}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="close-session-title"
        className="rounded-[4px] p-6 w-full max-w-sm"
        style={{
          background: 'var(--rx-surface)',
          border: '1px solid var(--rx-border)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.8)'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-5">
          <h3 id="close-session-title" className="font-display font-black text-[16px] text-white mb-1">
            Chiudi {terminology.session.toLowerCase()}
          </h3>
          <p className="font-body text-[13px] text-white/40 m-0">
            {slot.date} · {slot.startTime}
            {slot.endTime ? ` → ${slot.endTime}` : ''}
          </p>
        </div>

        {/* Lista presenze */}
        <div className="font-display text-[11px] font-semibold text-white/30 tracking-[2px] mb-3">
          PRESENZE
        </div>

        <div className="flex flex-col gap-2 mb-5">
          {slotClients.map(client => {
            const isPresent = attendees.includes(client.id)

            return (
              <button
                key={client.id}
                onClick={() => toggleAttendee(client.id)}
                aria-pressed={isPresent}
                className="flex items-center gap-3 px-4 py-3 rounded-[3px] cursor-pointer border transition-all text-left"
                style={isPresent
                  ? { background: 'rgba(52,211,153,0.08)', borderColor: '#34d39944' }
                  : { background: 'rgba(248,113,113,0.06)', borderColor: '#f8717133' }
                }
              >
                <div
                  className="w-6 h-6 rounded-[3px] flex items-center justify-center shrink-0"
                  style={{ background: isPresent ? '#34d39922' : '#f8717122' }}
                >
                  <span style={{ color: isPresent ? '#34d399' : '#f87171', fontSize: 12 }}>
                    {isPresent ? '✓' : '✗'}
                  </span>
                </div>

                <div className="flex-1">
                  <div className="font-display font-bold text-[13px] text-white/80">
                    {client.name}
                  </div>
                  <div
                    className="font-display text-[10px] mt-0.5"
                    style={{ color: isPresent ? '#34d399' : '#f87171' }}
                  >
                    {isPresent ? getPresentLabel(client) : 'Assente'}
                  </div>
                </div>

                <div
                  className="font-display text-[10px] shrink-0"
                  style={{ color: isPresent ? '#34d39988' : '#f8717188' }}
                >
                  {isPresent ? 'PRESENTE' : 'ASSENTE'}
                </div>
              </button>
            )
          })}
        </div>

        {/* Riepilogo */}
        <div
          className="rounded-[3px] px-4 py-3 mb-5 flex items-center justify-between"
          style={{
            background: 'var(--rx-card-bg)',
            border: '1px solid color-mix(in srgb, var(--rx-accent) 10%, transparent)'
          }}
        >
          <div className="flex items-center gap-3">
            <span className="font-display text-[12px] text-emerald-400">
              {countLabel(presentCount, 'presente', 'presenti')}
            </span>
            {absentCount > 0 && (
              <>
                <span className="text-white/20">·</span>
                <span className="font-display text-[12px] text-red-400">
                  {countLabel(absentCount, 'assente', 'assenti')}
                </span>
              </>
            )}
          </div>
        </div>

        {hasGamification && (
          <p className="font-body text-[12px] text-white/40 leading-relaxed m-0 mb-5">
            Per ogni presente: +{COINS_PER_SESSION} Monete e una sessione in più sulla scheda attiva.
          </p>
        )}

        {/* Azioni */}
        <div className="flex gap-3">
          <Button variant="neutral" size="sm" className="flex-1" onClick={onClose}>
            ANNULLA
          </Button>

          <Button
            variant="primary"
            size="sm"
            className="flex-1"
            onClick={handleConfirm}
            loading={saving}
            disabled={presentCount === 0 && slotClients.length > 0}
          >
            CHIUDI {terminology.session.toUpperCase()}
          </Button>
        </div>
      </div>
    </div>
  )
}

