// Data dell'ultima valutazione di un paziente (ADR-024 §1). File senza import:
// lo usano le callable e lo script di backfill.

/**
 * performedAt ('YYYY-MM-DDTHH:mm', ora locale dello studio) più recente tra le
 * valutazioni passate, o null se non ce ne sono. Il chiamante passa solo le
 * valide: qui non si guarda lo stato. Il confronto lessicografico è
 * cronologico perché il formato è fisso.
 */
export function latestAssessmentAt(assessments) {
  let latest = null
  for (const assessment of assessments) {
    const performedAt = assessment?.performedAt
    if (typeof performedAt !== 'string') continue
    if (latest === null || performedAt > latest) latest = performedAt
  }
  return latest
}
