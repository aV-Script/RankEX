import { httpsCallable } from 'firebase/functions'
import { functions }     from '../firebase/config'

const _annullaValutazione = httpsCallable(functions, 'annullaValutazione')

/**
 * Annulla una valutazione (resta nello storico, esclusa dai confronti).
 * @returns {Promise<{ lastAssessmentAt: string|null }>} nuova data dell'ultima valutazione
 *   del paziente, calcolata dal server (ADR-024)
 */
export async function voidAssessmentUseCase(orgId, clientId, assessmentId, voidReason) {
  const { data } = await _annullaValutazione({ orgId, clientId, assessmentId, voidReason })
  return { lastAssessmentAt: data.lastAssessmentAt ?? null }
}
