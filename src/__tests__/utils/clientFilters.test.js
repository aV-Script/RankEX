import { describe, it, expect } from 'vitest'
import {
  FILTER_ALL, SORT_KEYS,
  getAvailableSortKeys, resolveSortKey, getCategoriaFilterField,
  getCategoriaOptions, getFasciaOptions, filterAndSortClients, getLastTestDate,
  formatLastTestDate, getLastAssessmentAt, formatLastAssessmentDate, formatAssessmentMeta,
} from '../../utils/clientFilters.js'
import { getModule, MODULES } from '../../config/modules.config.js'

const PT       = getModule(MODULES.PERSONAL_TRAINING)
const SOCCER   = getModule(MODULES.SOCCER_ACADEMY)
const LIPEDEMA = getModule(MODULES.LIPEDEMA)

const PT_CLIENTS = [
  { id: 'a', name: 'Bruno',  categoria: 'health',  media: 40, level: 3 },
  { id: 'b', name: 'Anna',   categoria: 'athlete', media: 80, level: 1 },
  { id: 'c', name: 'Carlo',  categoria: 'health',  media: 60, level: 7 },
]

const SOCCER_CLIENTS = [
  { id: 's1', name: 'Zeno',  categoria: 'soccer',       ruolo: 'forward',    media: 50, level: 2 },
  { id: 's2', name: 'Elia',  categoria: 'soccer_youth', ruolo: 'goalkeeper', media: 70, level: 5 },
  { id: 's3', name: 'Marco', categoria: 'soccer',       ruolo: 'forward',    media: 30, level: 9 },
]

// Pazienti con campi legacy di gamification valorizzati: non devono influenzare nulla
const LIPEDEMA_CLIENTS = [
  { id: 'l1', name: 'Paola',   media: 10, level: 9, categoria: 'health' },
  { id: 'l2', name: 'Barbara', media: 90, level: 1, categoria: 'athlete' },
]

const names = (list) => list.map(client => client.name)

describe('getAvailableSortKeys', () => {
  it('PT e soccer: nome, rank, livello, ultimo test', () => {
    const keys = [SORT_KEYS.NAME, SORT_KEYS.RANK, SORT_KEYS.LEVEL, SORT_KEYS.LAST_TEST]
    expect(getAvailableSortKeys(PT)).toEqual(keys)
    expect(getAvailableSortKeys(SOCCER)).toEqual(keys)
  })

  it('lipedema: nome e ultima valutazione (niente rank, livello, ultimo test)', () => {
    expect(getAvailableSortKeys(LIPEDEMA)).toEqual([SORT_KEYS.NAME, SORT_KEYS.LAST_ASSESSMENT])
  })

  it('modulo sconosciuto: solo nome (default restrittivo)', () => {
    expect(getAvailableSortKeys(getModule('ignoto'))).toEqual([SORT_KEYS.NAME])
  })
})

describe('resolveSortKey', () => {
  it('una chiave disponibile resta invariata', () => {
    expect(resolveSortKey(SORT_KEYS.RANK, PT)).toBe(SORT_KEYS.RANK)
  })

  it('rank/livello senza capability ricadono sul nome', () => {
    expect(resolveSortKey(SORT_KEYS.RANK, LIPEDEMA)).toBe(SORT_KEYS.NAME)
    expect(resolveSortKey(SORT_KEYS.LEVEL, LIPEDEMA)).toBe(SORT_KEYS.NAME)
  })
})

describe('getCategoriaFilterField', () => {
  it('PT → categoria, soccer → ruolo, lipedema → nessuno', () => {
    expect(getCategoriaFilterField(PT)).toBe('categoria')
    expect(getCategoriaFilterField(SOCCER)).toBe('ruolo')
    expect(getCategoriaFilterField(LIPEDEMA)).toBeNull()
  })
})

describe('getCategoriaOptions', () => {
  it('PT: categorie presenti, senza duplicati', () => {
    expect(getCategoriaOptions(PT_CLIENTS, PT)).toEqual([FILTER_ALL, 'health', 'athlete'])
  })

  it('soccer: ruoli presenti', () => {
    expect(getCategoriaOptions(SOCCER_CLIENTS, SOCCER)).toEqual([FILTER_ALL, 'forward', 'goalkeeper'])
  })

  it('lipedema: nessuna opzione oltre "tutti", anche con categoria legacy sui pazienti', () => {
    expect(getCategoriaOptions(LIPEDEMA_CLIENTS, LIPEDEMA)).toEqual([FILTER_ALL])
  })
})

describe('getFasciaOptions', () => {
  it('soccer con due fasce: opzioni presenti', () => {
    expect(getFasciaOptions(SOCCER_CLIENTS, SOCCER)).toEqual([FILTER_ALL, 'soccer', 'soccer_youth'])
  })

  it('soccer con una sola fascia: nessun filtro', () => {
    expect(getFasciaOptions(SOCCER_CLIENTS.filter(client => client.categoria === 'soccer'), SOCCER)).toEqual([])
  })

  it('PT e lipedema: mai', () => {
    expect(getFasciaOptions(PT_CLIENTS, PT)).toEqual([])
    expect(getFasciaOptions(LIPEDEMA_CLIENTS, LIPEDEMA)).toEqual([])
  })
})

describe('filterAndSortClients', () => {
  it('PT: ordinamento per rank (media decrescente)', () => {
    expect(names(filterAndSortClients(PT_CLIENTS, [], { sortBy: SORT_KEYS.RANK }, PT))).toEqual(['Anna', 'Carlo', 'Bruno'])
  })

  it('PT: ordinamento per livello', () => {
    expect(names(filterAndSortClients(PT_CLIENTS, [], { sortBy: SORT_KEYS.LEVEL }, PT))).toEqual(['Carlo', 'Bruno', 'Anna'])
  })

  it('PT: filtro categoria', () => {
    expect(names(filterAndSortClients(PT_CLIENTS, [], { filterCategoria: 'health' }, PT))).toEqual(['Bruno', 'Carlo'])
  })

  it('soccer: filtro ruolo + fascia', () => {
    const list = filterAndSortClients(SOCCER_CLIENTS, [], { filterCategoria: 'forward', filterFascia: 'soccer' }, SOCCER)
    expect(names(list)).toEqual(['Marco', 'Zeno'])
  })

  it('lipedema: sortBy rank/livello ignorati → ordinamento per nome', () => {
    expect(names(filterAndSortClients(LIPEDEMA_CLIENTS, [], { sortBy: SORT_KEYS.RANK }, LIPEDEMA))).toEqual(['Barbara', 'Paola'])
    expect(names(filterAndSortClients(LIPEDEMA_CLIENTS, [], { sortBy: SORT_KEYS.LEVEL }, LIPEDEMA))).toEqual(['Barbara', 'Paola'])
  })

  it('lipedema: filtro categoria/fascia ignorati anche se valorizzati', () => {
    const list = filterAndSortClients(LIPEDEMA_CLIENTS, [], { filterCategoria: 'health', filterFascia: 'soccer' }, LIPEDEMA)
    expect(names(list)).toEqual(['Barbara', 'Paola'])
  })

  it('ricerca per nome e filtro gruppo valgono in ogni modulo', () => {
    const groups = [{ id: 'g1', clientIds: ['l1'] }]
    expect(names(filterAndSortClients(LIPEDEMA_CLIENTS, groups, { filterGroup: 'g1' }, LIPEDEMA))).toEqual(['Paola'])
    expect(names(filterAndSortClients(LIPEDEMA_CLIENTS, [], { query: ' barb ' }, LIPEDEMA))).toEqual(['Barbara'])
  })

  it('non modifica l\'array di input', () => {
    const input = [...PT_CLIENTS]
    filterAndSortClients(input, [], { sortBy: SORT_KEYS.RANK }, PT)
    expect(input).toEqual(PT_CLIENTS)
  })
})

describe('getLastTestDate', () => {
  const NOW = new Date(2026, 11, 2) // 2 dicembre 2026
  const withDate = (date) => ({ campionamenti: [{ date }] })

  it('legge giorno e mese dal primo campionamento, anno più recente non futuro', () => {
    expect(getLastTestDate(withDate('15 nov'), NOW)).toEqual(new Date(2026, 10, 15))
    expect(getLastTestDate(withDate('02 dic'), NOW)).toEqual(new Date(2026, 11, 2))
  })

  it('una data futura nell’anno corrente è dell’anno prima', () => {
    expect(getLastTestDate(withDate('20 dic'), NOW)).toEqual(new Date(2025, 11, 20))
  })

  it('accetta il punto finale del mese abbreviato', () => {
    expect(getLastTestDate(withDate('05 set.'), NOW)).toEqual(new Date(2026, 8, 5))
  })

  it('senza campionamenti o con formato ignoto: null', () => {
    expect(getLastTestDate({}, NOW)).toBeNull()
    expect(getLastTestDate({ campionamenti: [] }, NOW)).toBeNull()
    expect(getLastTestDate(withDate('boh'), NOW)).toBeNull()
    expect(getLastTestDate(withDate(undefined), NOW)).toBeNull()
  })
})

describe('filterAndSortClients — ordinamento "Ultimo test"', () => {
  const clients = [
    { id: 'a', name: 'Anna',  campionamenti: [{ date: '10 ott' }] },
    { id: 'b', name: 'Bruno' },
    { id: 'c', name: 'Carlo', campionamenti: [{ date: '01 mar' }, { date: '20 gen' }] },
    { id: 'd', name: 'Dora',  campionamenti: [{ date: '28 nov' }] },
  ]

  it('PT: più recente per primo, chi non ha test in fondo', () => {
    const sorted = filterAndSortClients(clients, [], { sortBy: SORT_KEYS.LAST_TEST }, PT)
    expect(names(sorted)).toEqual(['Dora', 'Anna', 'Carlo', 'Bruno'])
  })

  it('lipedema: la chiave ricade sul nome', () => {
    const sorted = filterAndSortClients(clients, [], { sortBy: SORT_KEYS.LAST_TEST }, LIPEDEMA)
    expect(names(sorted)).toEqual(['Anna', 'Bruno', 'Carlo', 'Dora'])
  })

  it('con ts l\'ordine è esatto anche oltre i 12 mesi', () => {
    const withTs = [
      { id: 'a', name: 'Anna',  campionamenti: [{ date: '27 nov', ts: new Date('2025-11-27T10:00:00Z').getTime() }] },
      { id: 'b', name: 'Bruno', campionamenti: [{ date: '02 dic', ts: new Date('2026-12-02T10:00:00Z').getTime() }] },
    ]
    const sorted = filterAndSortClients(withTs, [], { sortBy: SORT_KEYS.LAST_TEST }, PT)
    expect(names(sorted)).toEqual(['Bruno', 'Anna'])
  })
})

describe('getLastTestDate — con ts (TD-020)', () => {
  it('usa ts se è un numero finito, ignorando il testo della data', () => {
    const ts = new Date('2025-11-27T10:00:00Z').getTime()
    expect(getLastTestDate({ campionamenti: [{ date: '02 dic', ts }] }, new Date(2026, 11, 2))).toEqual(new Date(ts))
  })

  it('ts non numerico: euristica sul testo', () => {
    expect(getLastTestDate({ campionamenti: [{ date: '15 nov', ts: 'x' }] }, new Date(2026, 11, 2))).toEqual(new Date(2026, 10, 15))
  })
})

describe('formatLastTestDate', () => {
  const NOW = new Date('2026-12-03T10:00:00Z')

  it('stesso anno (Europe/Rome): senza anno', () => {
    const ts = new Date('2026-11-27T10:00:00Z').getTime()
    expect(formatLastTestDate({ campionamenti: [{ date: '27 nov', ts }] }, NOW)).toBe('27 nov')
  })

  it('anno diverso: anno aggiunto', () => {
    const ts = new Date('2025-11-27T10:00:00Z').getTime()
    expect(formatLastTestDate({ campionamenti: [{ date: '27 nov', ts }] }, NOW)).toBe('27 nov 2025')
  })

  it('l\'anno è quello di Roma: 23:30Z del 31 dicembre è già l\'anno dopo', () => {
    const ts = new Date('2025-12-31T23:30:00Z').getTime()
    expect(formatLastTestDate({ campionamenti: [{ date: '01 gen', ts }] }, NOW)).toBe('01 gen')
  })

  it('senza ts: il testo salvato, mai un anno inventato', () => {
    expect(formatLastTestDate({ campionamenti: [{ date: '27 nov' }] }, NOW)).toBe('27 nov')
  })

  it('senza campionamenti: null', () => {
    expect(formatLastTestDate({}, NOW)).toBeNull()
    expect(formatLastTestDate({ campionamenti: [] }, NOW)).toBeNull()
  })
})

describe('ultima valutazione (Lipedema, ADR-024)', () => {
  const NOW = new Date('2026-12-03T10:00:00Z')

  it('getLastAssessmentAt distingue null (nessuna valutazione) da assente', () => {
    expect(getLastAssessmentAt({ lastAssessmentAt: '2026-11-12T09:30' })).toBe('2026-11-12T09:30')
    expect(getLastAssessmentAt({ lastAssessmentAt: null })).toBeNull()
    expect(getLastAssessmentAt({})).toBeUndefined()
    expect(getLastAssessmentAt({ lastAssessmentAt: 'boh' })).toBeUndefined()
    expect(getLastAssessmentAt({ lastAssessmentAt: 12 })).toBeUndefined()
  })

  it('formatLastAssessmentDate: gg/mm nell\'anno corrente, gg/mm/aaaa altrimenti', () => {
    expect(formatLastAssessmentDate('2026-11-12T09:30', NOW)).toBe('12/11')
    expect(formatLastAssessmentDate('2025-11-12T09:30', NOW)).toBe('12/11/2025')
    expect(formatLastAssessmentDate('boh', NOW)).toBeNull()
  })

  it('formatLastAssessmentDate: l\'anno corrente è quello di Roma (31 dic 23:30Z = 1 gen)', () => {
    expect(formatLastAssessmentDate('2026-12-31T22:00', new Date('2026-12-31T23:30:00Z'))).toBe('31/12/2026')
    expect(formatLastAssessmentDate('2026-12-31T22:00', new Date('2026-12-31T20:00:00Z'))).toBe('31/12')
  })

  it('formatAssessmentMeta: età e data', () => {
    expect(formatAssessmentMeta({ lastAssessmentAt: '2026-11-12T09:30' }, 36, NOW)).toBe('36 anni · ultima valutazione 12/11')
  })

  it('formatAssessmentMeta: null → nessuna valutazione', () => {
    expect(formatAssessmentMeta({ lastAssessmentAt: null }, 36, NOW)).toBe('36 anni · nessuna valutazione')
  })

  it('formatAssessmentMeta: campo assente → solo età', () => {
    expect(formatAssessmentMeta({}, 36, NOW)).toBe('36 anni')
  })

  it('formatAssessmentMeta: età assente → solo la parte data, iniziale maiuscola', () => {
    expect(formatAssessmentMeta({ lastAssessmentAt: '2026-11-12T09:30' }, null, NOW)).toBe('Ultima valutazione 12/11')
    expect(formatAssessmentMeta({ lastAssessmentAt: null }, null, NOW)).toBe('Nessuna valutazione')
    expect(formatAssessmentMeta({}, null, NOW)).toBe('')
  })

  describe('ordinamento "Ultima valutazione"', () => {
    const clients = [
      { id: 'a', name: 'Anna',  lastAssessmentAt: '2026-10-10T09:00' },
      { id: 'b', name: 'Bruno' },
      { id: 'c', name: 'Carla', lastAssessmentAt: '2026-11-20T08:00' },
      { id: 'd', name: 'Dora',  lastAssessmentAt: null },
      { id: 'e', name: 'Elia',  lastAssessmentAt: '2026-11-20T15:00' },
    ]

    it('più recente prima (a pari giorno vale l\'ora), assente e null in fondo', () => {
      const sorted = filterAndSortClients(clients, [], { sortBy: SORT_KEYS.LAST_ASSESSMENT }, LIPEDEMA)
      expect(names(sorted).slice(0, 3)).toEqual(['Elia', 'Carla', 'Anna'])
      expect(names(sorted).slice(3).sort()).toEqual(['Bruno', 'Dora'])
    })

    it('PT: la chiave ricade sul nome', () => {
      const sorted = filterAndSortClients(clients, [], { sortBy: SORT_KEYS.LAST_ASSESSMENT }, PT)
      expect(names(sorted)).toEqual(['Anna', 'Bruno', 'Carla', 'Dora', 'Elia'])
    })
  })
})
