import { SLOT_STATUS } from '../constants/slotStatus'

/**
 * Logica pura del pannello "Oggi" della lista clienti (STORY-062).
 * Le azioni dipendono dalle capability del modulo, mai da `!isSoccer`.
 */

export const SLOT_ROW_ACTION = Object.freeze({
  OPEN:     'open',      // apre scheda (slot di un solo cliente) o calendario (gruppo)
  EVALUATE: 'evaluate',  // valutazione (solo con hasAssessments, slot di un solo paziente)
  CLOSE:    'close',     // chiude la sessione (CloseSessionModal)
})

/** Slot di un solo cliente, senza gruppi: apribile sulla sua scheda. */
export function isSingleClientSlot(slot) {
  return (slot.clientIds?.length ?? 0) === 1 && !(slot.groupIds?.length)
}

/**
 * Fine dello slot come Date locale; senza `endTime` vale l'inizio.
 * @returns {Date|null}
 */
export function getSlotEnd(slot) {
  const [year, month, day] = String(slot.date ?? '').split('-').map(Number)
  const time = String(slot.endTime || slot.startTime || '')
  if (!/^\d{1,2}:\d{2}$/.test(time)) return null
  const [hours, minutes] = time.split(':').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day, hours, minutes)
}

/**
 * Azione della riga per lo slot, o null se mostra solo l'etichetta di stato
 * (slot `completed`/`skipped`).
 * @param {{ slot: object, now: Date, capabilities: object, readonly: boolean }} params
 * @returns {string|null} uno di SLOT_ROW_ACTION
 */
export function getSlotRowAction({ slot, now, capabilities, readonly }) {
  if (slot.status !== SLOT_STATUS.PLANNED) return null
  if (readonly) return SLOT_ROW_ACTION.OPEN

  const end = getSlotEnd(slot)
  if (end && now >= end) return SLOT_ROW_ACTION.CLOSE

  if (capabilities.hasAssessments && isSingleClientSlot(slot)) return SLOT_ROW_ACTION.EVALUATE
  return SLOT_ROW_ACTION.OPEN
}
