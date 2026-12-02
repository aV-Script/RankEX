import { useState, useEffect, useCallback } from 'react'
import { getTrainerSlots }       from '../../../firebase/services/calendar'
import { closeSessionUseCase }   from '../../../usecases/closeSessionUseCase'
import { useToast }              from '../../../hooks/useToast'
import { toLocalDateStr }        from '../../../utils/calendarUtils'
import {
  getSlotRowAction, isSingleClientSlot, SLOT_ROW_ACTION,
} from '../../../utils/todaySlots'
import { SLOT_STATUS }           from '../../../constants/slotStatus'
import { bySessionGender }       from '../../../config/modules.config'
import { Button }                from '../../../components/ui'
import { CloseSessionModal }     from '../trainer-calendar/CloseSessionModal'

import { ASSESSMENTS_TAB_ID }    from '../../client/client-dashboard/dashboardTabs'

const ACTION_LABELS = {
  [SLOT_ROW_ACTION.OPEN]:     'APRI',
  [SLOT_ROW_ACTION.EVALUATE]: 'VALUTA',
  [SLOT_ROW_ACTION.CLOSE]:    'CHIUDI',
}

/**
 * Appuntamenti di oggi in cima alla lista clienti. Una sola lettura (getDocs) al
 * montaggio e dopo ogni chiusura; assente se oggi non c'è nessuno slot.
 * VALUTA apre la scheda del paziente sulla tab Valutazioni.
 */
export function TodayPanel({
  orgId, clients, groups, capabilities, terminology, readonly,
  onOpenClient, onOpenCalendar, onRefreshClients,
}) {
  const [slots,     setSlots]     = useState([])
  const [closeSlot, setCloseSlot] = useState(null)
  const { error: toastError, success: toastSuccess } = useToast()

  const loadSlots = useCallback(async () => {
    const today = toLocalDateStr()
    try {
      setSlots(await getTrainerSlots(orgId, today, today))
    } catch {
      // Pannello secondario: senza dati resta assente, la lista clienti non ne risente
      setSlots([])
    }
  }, [orgId])

  useEffect(() => {
    loadSlots()
  }, [loadSlots])

  const handleConfirmClose = useCallback(async (attendeeIds) => {
    const slot = closeSlot
    try {
      await closeSessionUseCase(orgId, slot, attendeeIds)
      toastSuccess(`${terminology.session} ${bySessionGender(terminology, 'chiuso', 'chiusa')}`)
    } catch {
      // La modale resta aperta con i presenti selezionati: si può riprovare
      toastError(`Impossibile chiudere ${terminology.theSession}`)
      return
    }
    setCloseSlot(null)
    await loadSlots()
    onRefreshClients?.()
  }, [closeSlot, orgId, terminology, toastSuccess, toastError, loadSlots, onRefreshClients])

  if (slots.length === 0) return null

  const now = new Date()
  const sessionsLabel = (slots.length === 1 ? terminology.session : terminology.sessions).toLowerCase()

  const handleAction = (slot, action) => {
    if (action === SLOT_ROW_ACTION.CLOSE) return setCloseSlot(slot)
    const client = isSingleClientSlot(slot) ? clients.find(item => item.id === slot.clientIds[0]) : null
    if (!client) return onOpenCalendar()
    // VALUTA apre la scheda sulla tab Valutazioni; dove non esiste ripiega sulla prima (resolveActiveTab)
    onOpenClient(client, action === SLOT_ROW_ACTION.EVALUATE ? { initialTab: ASSESSMENTS_TAB_ID } : undefined)
  }

  const getSlotName = (slot) => {
    const groupNames = (slot.groupIds ?? []).map(id => groups.find(group => group.id === id)?.name).filter(Boolean)
    if (groupNames.length > 0) return groupNames.join(', ')
    const clientNames = (slot.clientIds ?? []).map(id => clients.find(item => item.id === id)?.name).filter(Boolean)
    return clientNames.join(', ') || '—'
  }

  const getStatusLabel = (slot) => {
    if (slot.status === SLOT_STATUS.COMPLETED) return bySessionGender(terminology, 'Chiuso', 'Chiusa')
    if (slot.status === SLOT_STATUS.SKIPPED)   return bySessionGender(terminology, 'Saltato', 'Saltata')
    return null
  }

  return (
    <section className="rx-card p-4 mb-4" aria-label="Oggi">
      <h2 className="font-display text-[10px] tracking-[2px] text-white/40 m-0 mb-3">
        OGGI · {slots.length} {sessionsLabel}
      </h2>

      <ul className="list-none m-0 p-0 flex flex-col gap-2">
        {slots.map(slot => {
          const action      = getSlotRowAction({ slot, now, capabilities, readonly })
          const statusLabel = getStatusLabel(slot)
          return (
            <li key={slot.id} className="flex items-center gap-3">
              <span className="font-display text-[12px] text-white/50 shrink-0 w-12">{slot.startTime}</span>
              <span className="font-body text-[13px] text-white/80 flex-1 min-w-0 truncate">{getSlotName(slot)}</span>
              {statusLabel && (
                <span className="font-display text-[10px] tracking-[1px] text-white/40 shrink-0">{statusLabel.toUpperCase()}</span>
              )}
              {action && (
                <Button size="sm" variant={action === SLOT_ROW_ACTION.CLOSE ? 'primary' : 'ghost'}
                  className="shrink-0" onClick={() => handleAction(slot, action)}>
                  {ACTION_LABELS[action]}
                </Button>
              )}
            </li>
          )
        })}
      </ul>

      {closeSlot && (
        <CloseSessionModal
          slot={closeSlot}
          clients={clients}
          hasGamification={capabilities.hasGamification}
          terminology={terminology}
          onClose={() => setCloseSlot(null)}
          onConfirm={handleConfirmClose}
        />
      )}
    </section>
  )
}
