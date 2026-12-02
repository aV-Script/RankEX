import { describe, it, expect } from 'vitest'
import { getSlotRowAction, getSlotEnd, isSingleClientSlot, SLOT_ROW_ACTION } from '../../utils/todaySlots.js'
import { getModule, MODULES } from '../../config/modules.config.js'

const PT       = getModule(MODULES.PERSONAL_TRAINING)
const SOCCER   = getModule(MODULES.SOCCER_ACADEMY)
const LIPEDEMA = getModule(MODULES.LIPEDEMA)

const slot = (extra = {}) => ({
  id: 's1', date: '2026-12-02', startTime: '10:00', endTime: '11:00',
  clientIds: ['c1'], groupIds: [], status: 'planned', ...extra,
})
const BEFORE_END = new Date(2026, 11, 2, 10, 30)
const AFTER_END  = new Date(2026, 11, 2, 11, 0)

const action = (params) => getSlotRowAction({ now: BEFORE_END, capabilities: PT, readonly: false, slot: slot(), ...params })

describe('getSlotRowAction', () => {
  it('PT e Soccer prima della fine: APRI', () => {
    expect(action({})).toBe(SLOT_ROW_ACTION.OPEN)
    expect(action({ capabilities: SOCCER })).toBe(SLOT_ROW_ACTION.OPEN)
  })

  it('dopo endTime (incluso): CHIUDI in ogni modulo', () => {
    for (const capabilities of [PT, SOCCER, LIPEDEMA]) {
      expect(action({ capabilities, now: AFTER_END })).toBe(SLOT_ROW_ACTION.CLOSE)
    }
  })

  it('Lipedema prima della fine, un solo paziente: VALUTA', () => {
    expect(action({ capabilities: LIPEDEMA })).toBe(SLOT_ROW_ACTION.EVALUATE)
  })

  it('Lipedema, slot di gruppo o più pazienti: APRI', () => {
    expect(action({ capabilities: LIPEDEMA, slot: slot({ groupIds: ['g1'] }) })).toBe(SLOT_ROW_ACTION.OPEN)
    expect(action({ capabilities: LIPEDEMA, slot: slot({ clientIds: ['c1', 'c2'] }) })).toBe(SLOT_ROW_ACTION.OPEN)
  })

  it('completed e skipped: nessuna azione, solo etichetta', () => {
    expect(action({ slot: slot({ status: 'completed' }), now: AFTER_END })).toBeNull()
    expect(action({ slot: slot({ status: 'skipped' }) })).toBeNull()
  })

  it('staff_readonly: sempre e solo APRI, anche dopo la fine e in Lipedema', () => {
    expect(action({ readonly: true, now: AFTER_END })).toBe(SLOT_ROW_ACTION.OPEN)
    expect(action({ readonly: true, capabilities: LIPEDEMA })).toBe(SLOT_ROW_ACTION.OPEN)
    expect(action({ readonly: true, slot: slot({ status: 'completed' }) })).toBeNull()
  })

  it('senza endTime vale l\'ora di inizio', () => {
    const noEnd = slot({ endTime: undefined })
    expect(action({ slot: noEnd, now: new Date(2026, 11, 2, 9, 59) })).toBe(SLOT_ROW_ACTION.OPEN)
    expect(action({ slot: noEnd, now: new Date(2026, 11, 2, 10, 0) })).toBe(SLOT_ROW_ACTION.CLOSE)
  })
})

describe('getSlotEnd / isSingleClientSlot', () => {
  it('getSlotEnd compone data e ora locali; dato incompleto: null', () => {
    expect(getSlotEnd(slot())).toEqual(new Date(2026, 11, 2, 11, 0))
    expect(getSlotEnd({ date: '2026-12-02' })).toBeNull()
  })

  it('isSingleClientSlot: un cliente e nessun gruppo', () => {
    expect(isSingleClientSlot(slot())).toBe(true)
    expect(isSingleClientSlot(slot({ groupIds: ['g1'] }))).toBe(false)
    expect(isSingleClientSlot(slot({ clientIds: [] }))).toBe(false)
  })
})
