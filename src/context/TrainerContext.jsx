import { createContext, useContext, useReducer } from 'react'
import { DEFAULT_TERMINOLOGY } from '../config/modules.config'

// ── Azioni ────────────────────────────────────────────────────────────────────
export const ACTIONS = Object.freeze({
  SELECT_CLIENT:   'SELECT_CLIENT',
  DESELECT_CLIENT: 'DESELECT_CLIENT',
})

// ── Stato iniziale ────────────────────────────────────────────────────────────
const initialState = {
  selectedClient: null,
  selectedClientTab: null,
  // Info org — popolate dal Provider
  orgId:       null,
  moduleType:  null,
  terminology: null,
  userRole:    null,
  // Nome di chi usa l'app: profile.name → email → uid, come getActorName lato
  // server (functions/src/shared/actor.js). Solo per mostrarlo in anteprima
  userName:    null,
  orgPlan:     'free',
}

// ── Reducer ───────────────────────────────────────────────────────────────────
// `initialTab` (opzionale) = tab con cui aprire la scheda del cliente; le SELECT_CLIENT
// senza (aggiornamenti ottimistici dello stesso cliente) non lo toccano.
export function trainerReducer(state, { type, payload, initialTab }) {
  switch (type) {
    case ACTIONS.SELECT_CLIENT:
      return { ...state, selectedClient: payload, selectedClientTab: initialTab ?? state.selectedClientTab }

    case ACTIONS.DESELECT_CLIENT:
      return { ...state, selectedClient: null, selectedClientTab: null }

    default:
      return state
  }
}

// ── Context ───────────────────────────────────────────────────────────────────
const StateCtx    = createContext(null)
const DispatchCtx = createContext(null)

// ── Provider ──────────────────────────────────────────────────────────────────
/**
 * @param {{ orgId, moduleType, terminology, userRole, userName, orgPlan, children }} props
 */
export function TrainerProvider({ orgId, moduleType, terminology, userRole, userName, orgPlan, children }) {
  const [state, dispatch] = useReducer(trainerReducer, {
    ...initialState,
    orgId,
    moduleType,
    // Unico punto di fallback: i consumer leggono sempre una terminologia valida
    terminology: terminology ?? DEFAULT_TERMINOLOGY,
    userRole,
    userName: userName ?? null,
    orgPlan: orgPlan ?? 'free',
  })

  return (
    <StateCtx.Provider value={state}>
      <DispatchCtx.Provider value={dispatch}>
        {children}
      </DispatchCtx.Provider>
    </StateCtx.Provider>
  )
}

// ── Hook consumers ────────────────────────────────────────────────────────────
export function useTrainerState() {
  const ctx = useContext(StateCtx)
  if (!ctx) throw new Error('useTrainerState deve essere usato dentro <TrainerProvider>')
  return ctx
}

export function useTrainerDispatch() {
  const ctx = useContext(DispatchCtx)
  if (!ctx) throw new Error('useTrainerDispatch deve essere usato dentro <TrainerProvider>')
  return ctx
}
