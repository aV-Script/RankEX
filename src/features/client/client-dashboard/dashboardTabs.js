/**
 * Tab della dashboard cliente (vista trainer) e capability richieste per
 * mostrarle — senza JSX, così la regola di visibilità è testabile da sola.
 * Label e icone restano in ClientDashboardHeader.jsx.
 *
 * `capability`:    flag di getModule(moduleType) senza il quale la tab non esiste
 * `requiresTests`: in più, il profilo del cliente deve includere i test
 * `hiddenInUi`:    tab mai mostrata, anche se la capability c'è
 */
export const ASSESSMENTS_TAB_ID = 'valutazioni'
export const STORICO_TAB_ID      = 'storico'

export const DASHBOARD_TABS = [
  { id: ASSESSMENTS_TAB_ID, capability: 'hasAssessments' },
  { id: STORICO_TAB_ID, capability: 'hasAssessments' },
  { id: 'test',       capability: 'hasPercentileTests', requiresTests: true },
  { id: 'bia',         capability: 'hasBia' },
  { id: 'allenamento' },
  { id: 'obiettivi',   capability: 'hasGoals' },
  { id: 'calendario' },
  { id: 'note' },
  { id: 'attivita',    capability: 'hasGamification' },
  { id: 'misure' },
  // Nascosta solo in UI finché non si risolve RX-63 (token wearable leggibile da ogni membro
  // dell'org): `hasWearable` e la copia server (shared/modules.js) restano invariati
  { id: 'wearable',    capability: 'hasWearable', hiddenInUi: true },
  { id: 'trofei',      capability: 'hasGamification' },
]

/**
 * @param {object}  capabilities — getModule(moduleType)
 * @param {boolean} hasTests     — il profilo del cliente include i test
 * @returns {string[]} id delle tab visibili, nell'ordine della tab bar
 */
export function getVisibleTabIds(capabilities, hasTests) {
  return DASHBOARD_TABS
    .filter(tab => !tab.hiddenInUi)
    .filter(tab => !tab.capability || capabilities[tab.capability])
    .filter(tab => !tab.requiresTests || hasTests)
    .map(tab => tab.id)
}

/**
 * Tab da mostrare: quella scelta se esiste ancora, altrimenti la prima visibile
 * (tab iniziale, o tab sparita dopo un cambio di profilo). Senza tab visibili: null.
 * @param {string|null} activeTab
 * @param {string[]}    visibleTabIds — getVisibleTabIds(...)
 */
export function resolveActiveTab(activeTab, visibleTabIds) {
  return visibleTabIds.includes(activeTab) ? activeTab : (visibleTabIds[0] ?? null)
}
