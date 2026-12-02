import { describe, it, expect } from 'vitest'
import { trainerReducer, ACTIONS } from '../../context/TrainerContext.jsx'
import { getVisibleTabIds, resolveActiveTab, ASSESSMENTS_TAB_ID } from '../../features/client/client-dashboard/dashboardTabs.js'
import { getModule, MODULES } from '../../config/modules.config.js'

const baseState = { selectedClient: null, selectedClientTab: null }
const client = { id: 'c1', name: 'Anna' }

describe('trainerReducer — tab iniziale della scheda cliente', () => {
  it('SELECT_CLIENT con initialTab: lo memorizza', () => {
    const state = trainerReducer(baseState, { type: ACTIONS.SELECT_CLIENT, payload: client, initialTab: ASSESSMENTS_TAB_ID })
    expect(state.selectedClient).toBe(client)
    expect(state.selectedClientTab).toBe('valutazioni')
  })

  it('SELECT_CLIENT senza initialTab (aggiornamento ottimistico): non cambia la tab', () => {
    const opened  = trainerReducer(baseState, { type: ACTIONS.SELECT_CLIENT, payload: client, initialTab: 'valutazioni' })
    const updated = trainerReducer(opened, { type: ACTIONS.SELECT_CLIENT, payload: { ...client, peso: 70 } })
    expect(updated.selectedClientTab).toBe('valutazioni')
  })

  it('apertura normale: nessuna tab richiesta', () => {
    expect(trainerReducer(baseState, { type: ACTIONS.SELECT_CLIENT, payload: client }).selectedClientTab).toBeNull()
  })

  it('DESELECT_CLIENT azzera la tab', () => {
    const opened = trainerReducer(baseState, { type: ACTIONS.SELECT_CLIENT, payload: client, initialTab: 'valutazioni' })
    expect(trainerReducer(opened, { type: ACTIONS.DESELECT_CLIENT }).selectedClientTab).toBeNull()
  })
})

describe('VALUTA: tab Valutazioni con ripiego (resolveActiveTab)', () => {
  const open = moduleType => resolveActiveTab(ASSESSMENTS_TAB_ID, getVisibleTabIds(getModule(moduleType), true))

  it('Lipedema: apre Valutazioni', () => {
    expect(open(MODULES.LIPEDEMA)).toBe('valutazioni')
  })

  it('PT e soccer (tab assente): ripiega sulla prima visibile', () => {
    expect(open(MODULES.PERSONAL_TRAINING)).toBe('test')
    expect(open(MODULES.SOCCER_ACADEMY)).toBe('test')
  })
})
