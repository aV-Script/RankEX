import { describe, it, expect } from 'vitest'
import { getVisibleTabIds, resolveActiveTab } from '../../features/client/client-dashboard/dashboardTabs.js'
import { getModule, MODULES } from '../../config/modules.config.js'

const ALL_TABS = ['test', 'bia', 'allenamento', 'obiettivi', 'calendario', 'note', 'attivita', 'misure', 'trofei']

describe('getVisibleTabIds', () => {
  it('PT con test: tutte le tab (invariato), senza tab Atleta (il riepilogo è il pannello fisso)', () => {
    const tabIds = getVisibleTabIds(getModule(MODULES.PERSONAL_TRAINING), true)
    expect(tabIds).toEqual(ALL_TABS)
    expect(tabIds).not.toContain('atleta')
  })

  it('soccer: tutte tranne BIA (hasBia: false, BUG-005)', () => {
    expect(getVisibleTabIds(getModule(MODULES.SOCCER_ACADEMY), true)).toEqual(ALL_TABS.filter(id => id !== 'bia'))
  })

  it('modulo sconosciuto: nessuna tab BIA', () => {
    expect(getVisibleTabIds(getModule('sconosciuto'), true)).not.toContain('bia')
  })

  it('PT bia_only: tutte tranne Test (invariato)', () => {
    expect(getVisibleTabIds(getModule(MODULES.PERSONAL_TRAINING), false)).toEqual(ALL_TABS.filter(id => id !== 'test'))
  })

  it('lipedema: Valutazioni e Storico e trend per prime; niente Test, Obiettivi, Attività, Wearable, Trofei', () => {
    expect(getVisibleTabIds(getModule(MODULES.LIPEDEMA), true))
      .toEqual(['valutazioni', 'storico', 'bia', 'allenamento', 'calendario', 'note', 'misure'])
  })

  it('wearable: nascosta in UI (RX-63) anche se hasWearable è true', () => {
    expect(getModule(MODULES.PERSONAL_TRAINING).hasWearable).toBe(true)
    expect(getModule(MODULES.SOCCER_ACADEMY).hasWearable).toBe(true)
    expect(getVisibleTabIds(getModule(MODULES.PERSONAL_TRAINING), true)).not.toContain('wearable')
    expect(getVisibleTabIds(getModule(MODULES.SOCCER_ACADEMY), true)).not.toContain('wearable')
  })

  it('PT e soccer: nessuna tab Valutazioni né Storico e trend', () => {
    for (const moduleType of [MODULES.PERSONAL_TRAINING, MODULES.SOCCER_ACADEMY]) {
      const tabIds = getVisibleTabIds(getModule(moduleType), true)
      expect(tabIds).not.toContain('valutazioni')
      expect(tabIds).not.toContain('storico')
    }
  })
})

describe('resolveActiveTab — tab iniziale = prima visibile', () => {
  const firstTab = (moduleType, hasTests) => resolveActiveTab(null, getVisibleTabIds(getModule(moduleType), hasTests))

  it('PT e soccer: Test', () => {
    expect(firstTab(MODULES.PERSONAL_TRAINING, true)).toBe('test')
    expect(firstTab(MODULES.SOCCER_ACADEMY, true)).toBe('test')
  })

  it('PT bia_only: BIA', () => {
    expect(firstTab(MODULES.PERSONAL_TRAINING, false)).toBe('bia')
  })

  it('lipedema: Valutazioni', () => {
    expect(firstTab(MODULES.LIPEDEMA, false)).toBe('valutazioni')
  })

  it('modulo sconosciuto: Allenamento', () => {
    expect(firstTab('sconosciuto', false)).toBe('allenamento')
  })

  it('tab scelta ancora visibile: resta quella', () => {
    expect(resolveActiveTab('note', ['test', 'note'])).toBe('note')
  })

  it('tab scelta sparita (upgrade di profilo): ricade sulla prima visibile', () => {
    expect(resolveActiveTab('bia', ['test', 'note'])).toBe('test')
  })

  it('nessuna tab visibile: null', () => {
    expect(resolveActiveTab('note', [])).toBeNull()
  })
})
