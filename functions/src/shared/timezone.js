// Ora locale degli studi (ADR-009: performedAt è in ora locale Europe/Rome).
// Stesso valore di LOCAL_TIME_ZONE in src/utils/timezone.js (test di parità).
// File senza dipendenze: il test di parità lo importa anche in CI, dove
// functions/node_modules non è installato.
export const LOCAL_TIME_ZONE = 'Europe/Rome'

/** Data breve di log e notifiche ("02 dic") in Europe/Rome, non in UTC (ADR-024 §6, TD-016). */
export function formatShortDate(date = new Date()) {
  return date.toLocaleDateString('it-IT', { day: '2-digit', month: 'short', timeZone: LOCAL_TIME_ZONE })
}
