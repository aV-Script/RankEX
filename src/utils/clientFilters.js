import { calcBiaScore } from './bia'
import { calcAge }      from './validation'
import { LOCAL_TIME_ZONE, formatShortDate } from './timezone'

/**
 * Filtri e ordinamento della lista clienti — funzioni pure usate da
 * features/trainer/useClientFilters.js. Ogni opzione dipende dalle capability
 * del modulo (getModule), mai da `!isSoccer` (ADR-007).
 */

export const FILTER_ALL = 'tutti'

export const SORT_KEYS = {
  NAME:  'name',
  RANK:  'rank',
  LEVEL: 'level',
  LAST_TEST: 'lastTest',
  LAST_ASSESSMENT: 'lastAssessment',
}

// Mesi come li scrive toLocaleDateString('it-IT', { month: 'short' }) nei campionamenti
const SHORT_MONTHS_IT = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']

const SORT_FNS = {
  [SORT_KEYS.NAME]:  (a, b) => (a.name ?? '').localeCompare(b.name ?? ''),
  [SORT_KEYS.LEVEL]: (a, b) => (b.level ?? 1) - (a.level ?? 1),
  [SORT_KEYS.RANK]:  (a, b) => getEffectiveScore(b) - getEffectiveScore(a),
  // Più recente per primo, chi non ha mai fatto un test in fondo
  [SORT_KEYS.LAST_TEST]: (a, b, now) =>
    (getLastTestDate(b, now)?.getTime() ?? -Infinity) - (getLastTestDate(a, now)?.getTime() ?? -Infinity),
  // Più recente per primo, assente o null (nessuna valutazione) in fondo
  [SORT_KEYS.LAST_ASSESSMENT]: (a, b) => {
    const lastA = getLastAssessmentAt(a) ?? null
    const lastB = getLastAssessmentAt(b) ?? null
    if (lastA === lastB) return 0
    if (lastA === null)  return 1
    if (lastB === null)  return -1
    return lastA < lastB ? 1 : -1
  },
}

// performedAt di una valutazione: 'YYYY-MM-DDTHH:mm', ora locale dello studio (ADR-009)
const ASSESSMENT_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}$/

/**
 * Data dell'ultimo campionamento, letta da `client.campionamenti[0]` (il più recente).
 * Con `ts` è esatta. Senza (campionamenti precedenti al TD-020) il campo `date` è salvato
 * senza anno ("02 dic"): si assume l'anno più recente che non cade nel futuro, quindi un
 * campionamento più vecchio di un anno risulta di un anno dopo il reale (limite del formato
 * salvato, nessun backfill: l'anno non è ricostruibile).
 * @param {object} client
 * @param {Date}   [now]
 * @returns {Date|null}
 */
export function getLastTestDate(client, now = new Date()) {
  // Dal TD-020 ogni nuovo campionamento ha `ts` (ms): data esatta, anno compreso
  const ts = client?.campionamenti?.[0]?.ts
  if (Number.isFinite(ts)) return new Date(ts)
  const raw = client?.campionamenti?.[0]?.date
  if (typeof raw !== 'string') return null
  const match = raw.trim().toLowerCase().match(/^(\d{1,2})\s+([a-zà-ú]{3})/)
  if (!match) return null
  const month = SHORT_MONTHS_IT.indexOf(match[2])
  if (month === -1) return null
  const date = new Date(now.getFullYear(), month, Number(match[1]))
  return date > now ? new Date(now.getFullYear() - 1, month, Number(match[1])) : date
}

/** Anno in Europe/Rome di una data (stesso fuso con cui il server scrive le date di log) */
function getLocalYear(date) {
  return Number(date.toLocaleDateString('en-US', { year: 'numeric', timeZone: LOCAL_TIME_ZONE }))
}

/**
 * Data dell'ultimo campionamento per la card ("27 nov"): con `ts` e anno (Europe/Rome)
 * diverso da quello corrente l'anno si aggiunge ("27 nov 2025"; stessa data di
 * `formatShortDate`, quindi senza punto dopo il mese). Senza `ts` resta il testo salvato,
 * senza anno: l'euristica di getLastTestDate è affidabile solo per l'ordinamento.
 * @returns {string|null}
 */
export function formatLastTestDate(client, now = new Date()) {
  const campionamento = client?.campionamenti?.[0]
  if (!campionamento) return null
  const { ts, date } = campionamento
  if (!Number.isFinite(ts)) return typeof date === 'string' ? date : null
  const when = new Date(ts)
  const year = getLocalYear(when)
  return year === getLocalYear(now) ? formatShortDate(when) : `${formatShortDate(when)} ${year}`
}

/**
 * `lastAssessmentAt` del paziente (Lipedema, ADR-024): 'YYYY-MM-DDTHH:mm' valido, `null`
 * se il paziente non ha valutazioni valide, `undefined` se il campo non è ancora stato
 * calcolato (documento precedente al backfill). Ogni altro valore conta come assente.
 * @returns {string|null|undefined}
 */
export function getLastAssessmentAt(client) {
  const value = client?.lastAssessmentAt
  if (value === null) return null
  return typeof value === 'string' && ASSESSMENT_DATE_RE.test(value) ? value : undefined
}

/**
 * Data dell'ultima valutazione per la card: "gg/mm", con l'anno ("gg/mm/aaaa") se
 * diverso da quello corrente a Roma. Nessun fuso da convertire: performedAt è già ora locale.
 * @param {string} lastAssessmentAt — 'YYYY-MM-DDTHH:mm'
 * @param {Date}   [now]
 * @returns {string|null}
 */
export function formatLastAssessmentDate(lastAssessmentAt, now = new Date()) {
  const match = typeof lastAssessmentAt === 'string' ? lastAssessmentAt.match(ASSESSMENT_DATE_RE) : null
  if (!match) return null
  const [, year, month, day] = match
  const dayMonth = `${day}/${month}`
  return Number(year) === getLocalYear(now) ? dayMonth : `${dayMonth}/${year}`
}

/**
 * Riga meta della card Lipedema: "36 anni · ultima valutazione 12/11". Senza valutazioni
 * valide (`null`) "· nessuna valutazione"; campo non ancora calcolato (assente) solo l'età;
 * età assente la parte data da sola con l'iniziale maiuscola. Mai valori dei test.
 * @param {object} client
 * @param {number|null} age
 * @param {Date} [now]
 * @returns {string}
 */
export function formatAssessmentMeta(client, age, now = new Date()) {
  const lastAssessmentAt = getLastAssessmentAt(client)
  let datePart = null
  if (lastAssessmentAt === null) datePart = 'nessuna valutazione'
  else if (lastAssessmentAt !== undefined) datePart = `ultima valutazione ${formatLastAssessmentDate(lastAssessmentAt, now)}`

  const agePart = age !== null && age !== undefined ? `${age} anni` : null
  if (agePart && datePart) return `${agePart} · ${datePart}`
  if (agePart) return agePart
  return datePart ? datePart.charAt(0).toUpperCase() + datePart.slice(1) : ''
}

/**
 * Ordinamenti disponibili: per rank solo con `hasRank`, per livello solo con
 * `hasGamification`, per ultimo test solo con `hasPercentileTests`, per ultima
 * valutazione solo con `hasAssessments`. Il nome è sempre disponibile.
 * @param {object} capabilities — risultato di getModule(moduleType)
 * @returns {string[]}
 */
export function getAvailableSortKeys(capabilities = {}) {
  return [
    SORT_KEYS.NAME,
    capabilities.hasRank         && SORT_KEYS.RANK,
    capabilities.hasGamification && SORT_KEYS.LEVEL,
    capabilities.hasPercentileTests && SORT_KEYS.LAST_TEST,
    capabilities.hasAssessments     && SORT_KEYS.LAST_ASSESSMENT,
  ].filter(Boolean)
}

/**
 * Ordinamento effettivo: una chiave non disponibile nel modulo ricade sul nome.
 */
export function resolveSortKey(sortBy, capabilities = {}) {
  return getAvailableSortKeys(capabilities).includes(sortBy) ? sortBy : SORT_KEYS.NAME
}

/**
 * Campo cliente su cui filtra il filtro "Categoria/Ruolo": `ruolo` con
 * `hasPlayerRoles`, `categoria` con `hasCategories`, nessuno altrimenti.
 * @returns {'ruolo'|'categoria'|null}
 */
export function getCategoriaFilterField(capabilities = {}) {
  if (capabilities.hasPlayerRoles) return 'ruolo'
  if (capabilities.hasCategories)  return 'categoria'
  return null
}

/**
 * Opzioni del filtro Categoria/Ruolo — `[FILTER_ALL, ...valori presenti]`,
 * oppure solo `[FILTER_ALL]` se il modulo non ha né categorie né ruoli.
 */
export function getCategoriaOptions(clients, capabilities = {}) {
  const field = getCategoriaFilterField(capabilities)
  if (!field) return [FILTER_ALL]
  const values = new Set(clients.map(client => client[field]).filter(Boolean))
  return [FILTER_ALL, ...values]
}

/**
 * Opzioni del filtro Fascia — solo soccer (fasce d'età), e solo se tra i
 * clienti ci sono almeno due fasce diverse.
 */
export function getFasciaOptions(clients, capabilities = {}) {
  if (!capabilities.isSoccer) return []
  const values = new Set(clients.map(client => client.categoria).filter(Boolean))
  return values.size > 1 ? [FILTER_ALL, ...values] : []
}

/**
 * Lista filtrata e ordinata. I filtri non supportati dal modulo vengono
 * ignorati anche se valorizzati.
 * @param {object[]} clients
 * @param {object[]} groups
 * @param {{ query?, filterCategoria?, filterFascia?, filterGroup?, sortBy? }} filters
 * @param {object} capabilities
 */
export function filterAndSortClients(clients, groups, filters, capabilities = {}) {
  const {
    query = '', filterCategoria = FILTER_ALL, filterFascia = FILTER_ALL,
    filterGroup = null, sortBy = SORT_KEYS.NAME,
  } = filters
  let list = [...clients]

  if (filterGroup) {
    const group = groups.find(candidate => candidate.id === filterGroup)
    if (group) list = list.filter(client => group.clientIds.includes(client.id))
  }

  const categoriaField = getCategoriaFilterField(capabilities)
  if (categoriaField && filterCategoria !== FILTER_ALL) {
    list = list.filter(client => client[categoriaField] === filterCategoria)
  }

  if (capabilities.isSoccer && filterFascia !== FILTER_ALL) {
    list = list.filter(client => client.categoria === filterFascia)
  }

  const trimmedQuery = query.trim().toLowerCase()
  if (trimmedQuery) {
    list = list.filter(client => client.name?.toLowerCase().includes(trimmedQuery))
  }

  const compare = SORT_FNS[resolveSortKey(sortBy, capabilities)]
  const now = new Date()
  return list.sort((a, b) => compare(a, b, now))
}

/**
 * Score effettivo per ordinamento rank — dipende dal profileType:
 * - tests_only → media test
 * - bia_only   → BIA score
 * - complete   → media dei due score
 */
function getEffectiveScore(client) {
  const profileType = client.profileType ?? 'tests_only'
  const testScore   = client.media ?? 0
  const biaScore    = calcBiaScore(client.lastBia, client.sesso, calcAge(client.dataNascita))

  if (profileType === 'bia_only')  return biaScore
  if (profileType === 'complete')  return Math.round((testScore + biaScore) / 2)
  return testScore
}
