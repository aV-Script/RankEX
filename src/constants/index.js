import { TESTS }          from './tests.js'
import { applyFormula }   from './formulas.js'
export { PROFILE_CATEGORIES, getProfileCategory, BIA_PARAMS, BIA_EMPTY } from './bia'

// ── Test ──────────────────────────────────────────────────────────────────────
export const ALL_TESTS = TESTS

export function getTestsForCategoria(categoriaId) {
  return ALL_TESTS.filter(t => t.categories.includes(categoriaId))
}

export function getStatsConfig(categoria = 'health') {
  return getTestsForCategoria(categoria)
}

export { applyFormula }

// ── Rank ──────────────────────────────────────────────────────────────────────
export const RANKS = [
  { min: 95, label: 'EX',  color: '#ffd700' },  // oro
  { min: 90, label: 'SS+', color: '#ff4560' },  // rosso vivo
  { min: 85, label: 'SS',  color: '#ff7043' },  // arancio caldo
  { min: 80, label: 'S+',  color: '#1aff6e' },  // verde brillante RankEX
  { min: 75, label: 'S',   color: '#0fd65a' },  // verde logo RankEX
  { min: 70, label: 'A+',  color: '#00c8ff' },  // ciano logo RankEX
  { min: 65, label: 'A',   color: '#4db8ff' },  // ciano chiaro
  { min: 60, label: 'B+',  color: '#38bdf8' },  // azzurro
  { min: 55, label: 'B',   color: '#0066cc' },  // blu RankEX
  { min: 50, label: 'C+',  color: '#a3e635' },  // lime
  { min: 45, label: 'C',   color: '#facc15' },  // giallo
  { min: 40, label: 'D+',  color: '#fb923c' },  // arancio
  { min: 35, label: 'D',   color: '#f97316' },  // arancio scuro
  { min: 30, label: 'E+',  color: '#d97757' },  // terracotta — evita family "errore" (#f87171/#ef4444)
  { min: 25, label: 'E',   color: '#b5563a' },  // terracotta scuro
  { min: 20, label: 'F+',  color: '#8a9bb0' },  // metallo chiaro
  { min: 0,  label: 'F',   color: '#4a5568' },  // metallo scuro
]

export function getRankFromMedia(media) {
  return RANKS.find(r => media >= r.min) ?? RANKS[RANKS.length - 1]
}

// ── Categorie ─────────────────────────────────────────────────────────────────
export const CATEGORIE = [
  {
    id:    'health',
    label: 'Health',
    color: '#34d399',
    desc:  'Soggetti sedentari o con bassa attività fisica. Focus su mobilità, equilibrio e resistenza di base.',
  },
  {
    id:    'active',
    label: 'Active',
    color: '#00c8ff',
    desc:  'Soggetti fisicamente attivi. Test orientati a performance funzionale e forza esplosiva.',
  },
  {
    id:    'athlete',
    label: 'Athlete',
    color: '#0066cc',
    desc:  'Atleti agonisti o con alto livello prestativo. Test di performance avanzati.',
  },
]

export function getCategoriaById(id) {
  return CATEGORIE.find(c => c.id === id) ?? CATEGORIE[0]
}

// ── Costanti gamification ─────────────────────────────────────────────────────
export const LOG_MAX_ENTRIES         = 200
export const XP_PER_LEVEL_MULTIPLIER = 1.08

// Scheda allenamento ↔ calendario: ogni sessione chiusa con presenza fa avanzare
// la scheda attiva; al raggiungimento delle sessioni previste, bonus XP una volta sola
// (speculare a functions/src/shared/constants.js)
export const PLAN_COMPLETION_XP = 100
export const MAX_PLAN_SESSIONS  = 200

// Monete per ogni presente a una sessione chiusa: solo per la nota di CloseSessionModal.
// Copia speculare di COINS_PER_SESSION in functions/src/callable/chiudiSessione.js
// (il valore assegnato davvero è quello server: aggiornare entrambe)
export const COINS_PER_SESSION = 10