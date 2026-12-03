// Fuso degli studi (ADR-009: performedAt è in ora locale Europe/Rome).
// Speculare a functions/src/shared/timezone.js (test di parità).
export const LOCAL_TIME_ZONE = 'Europe/Rome'

/** Data breve di log e notifiche ("02 dic") in Europe/Rome, non nel fuso del dispositivo (ADR-024 §6, TD-016). */
export function formatShortDate(date = new Date()) {
  return date.toLocaleDateString('it-IT', { day: '2-digit', month: 'short', timeZone: LOCAL_TIME_ZONE })
}
