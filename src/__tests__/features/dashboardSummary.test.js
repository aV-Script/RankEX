import { describe, it, expect } from 'vitest'
import { getSummaryBlocks, getPrimaryAction } from '../../features/client/client-dashboard/dashboardSummary.js'
import { getModule, MODULES } from '../../config/modules.config.js'

const pt       = getModule(MODULES.PERSONAL_TRAINING)
const soccer   = getModule(MODULES.SOCCER_ACADEMY)
const lipedema = getModule(MODULES.LIPEDEMA)
const unknown  = getModule('sconosciuto')

const trueKeys = blocks => Object.keys(blocks).filter(key => blocks[key]).sort()

describe('getSummaryBlocks', () => {
  it('PT tests_only: rank, livello, striscia, Monete, profilo; niente rank BIA', () => {
    const blocks = getSummaryBlocks(pt, { profileType: 'tests_only' })
    expect(trueKeys(blocks)).toEqual([
      'avatar', 'campionamenti', 'coins', 'level', 'profile', 'rank', 'roleLabel', 'sessionsPerWeek', 'streak',
    ])
  })

  it('PT bia_only e complete: in più il rank BIA', () => {
    expect(getSummaryBlocks(pt, { profileType: 'bia_only' }).biaRank).toBe(true)
    expect(getSummaryBlocks(pt, { profileType: 'complete' }).biaRank).toBe(true)
  })

  it('PT bia_only: niente rank da test né contatore campionamenti; complete li tiene', () => {
    const biaOnly = getSummaryBlocks(pt, { profileType: 'bia_only' })
    expect(biaOnly.rank).toBe(false)
    expect(biaOnly.campionamenti).toBe(false)
    const complete = getSummaryBlocks(pt, { profileType: 'complete' })
    expect(complete.rank).toBe(true)
    expect(complete.campionamenti).toBe(true)
  })

  it('soccer: come PT senza profilo né rank BIA; ruolo al posto della categoria', () => {
    const blocks = getSummaryBlocks(soccer, { profileType: 'tests_only' })
    expect(blocks.profile).toBe(false)
    expect(blocks.biaRank).toBe(false)
    expect(blocks.roleLabel).toBe(true)
    expect(blocks.rank).toBe(true)
    expect(blocks.coins).toBe(true)
  })

  it('lipedema: solo identità, striscia BIA e informativa (niente avatar, rank, LV, XP, Monete)', () => {
    expect(trueKeys(getSummaryBlocks(lipedema, { profileType: 'tests_only' }))).toEqual(['biaHistory', 'privacyNotice'])
  })

  it('modulo sconosciuto: nessun blocco opzionale (resta solo l\'identità)', () => {
    expect(trueKeys(getSummaryBlocks(unknown, { profileType: 'tests_only' }))).toEqual([])
  })
})

describe('getPrimaryAction', () => {
  it('PT tests_only e complete: campionamento', () => {
    expect(getPrimaryAction(pt, { hasTests: true, profileType: 'tests_only' })).toBe('campionamento')
    expect(getPrimaryAction(pt, { hasTests: true, profileType: 'complete' })).toBe('campionamento')
  })

  it('PT bia_only: rilevamento BIA', () => {
    expect(getPrimaryAction(pt, { hasTests: false, profileType: 'bia_only' })).toBe('bia')
  })

  it('soccer: campionamento', () => {
    expect(getPrimaryAction(soccer, { hasTests: true, profileType: 'tests_only' })).toBe('campionamento')
  })

  it('lipedema: nuova valutazione', () => {
    expect(getPrimaryAction(lipedema, { hasTests: false, profileType: 'tests_only' })).toBe('valutazione')
  })

  it('modulo sconosciuto: nessuna azione', () => {
    expect(getPrimaryAction(unknown, { hasTests: false, profileType: 'tests_only' })).toBeNull()
  })

  it('staff_readonly: nessuna azione in nessun modulo', () => {
    expect(getPrimaryAction(pt,       { hasTests: true,  profileType: 'tests_only', readonly: true })).toBeNull()
    expect(getPrimaryAction(pt,       { hasTests: false, profileType: 'bia_only',   readonly: true })).toBeNull()
    expect(getPrimaryAction(soccer,   { hasTests: true,  profileType: 'tests_only', readonly: true })).toBeNull()
    expect(getPrimaryAction(lipedema, { hasTests: false, profileType: 'tests_only', readonly: true })).toBeNull()
  })
})
