/**
 * backfill-last-assessment.mjs
 *
 * Calcola `lastAssessmentAt` (performedAt della valutazione `valid` più recente,
 * o null) sui pazienti delle org con la capability `hasAssessments`, che hanno
 * valutazioni salvate prima di ADR-024. Stessa query e stessa funzione pura delle
 * callable aggiungiValutazione/annullaValutazione. Una transazione per paziente,
 * scrive solo se il valore cambia: idempotente e sicuro in concorrenza con le
 * callable. Si lancia DOPO il deploy functions.
 * Di default in SOLA LETTURA; scrive solo con --apply.
 *
 * L'output riporta solo conteggi e orgId/clientId: mai nomi né date.
 *
 * Uso: node scripts/backfill-last-assessment.mjs <service-account.json> [--apply]
 */

import { readFileSync } from 'fs'
import admin            from 'firebase-admin'
import { latestAssessmentAt } from '../functions/src/shared/lastAssessment.js'
import { resolveModuleCapabilities } from '../functions/src/shared/modules.js'

const saPath = process.argv[2]
const APPLY  = process.argv.includes('--apply')
if (!saPath) {
  console.error('Uso: node scripts/backfill-last-assessment.mjs <service-account.json> [--apply]')
  process.exit(1)
}

const saJson = JSON.parse(readFileSync(saPath, 'utf-8'))
admin.initializeApp({ credential: admin.credential.cert(saJson) })
const db = admin.firestore()

/** Ricalcola un paziente; restituisce true se il valore va (o è stato) cambiato. */
async function syncClient(orgId, clientId) {
  const clientRef = db.doc(`organizations/${orgId}/clients/${clientId}`)
  const validQuery = db.collection(`${clientRef.path}/assessments`).where('status', '==', 'valid')

  return db.runTransaction(async (tx) => {
    const [clientSnap, validSnap] = await Promise.all([tx.get(clientRef), tx.get(validQuery)])
    if (!clientSnap.exists) return false
    const expected = latestAssessmentAt(validSnap.docs.map(snap => snap.data()))
    const current  = clientSnap.data().lastAssessmentAt
    if (current === expected) return false
    if (APPLY) tx.update(clientRef, { lastAssessmentAt: expected })
    return true
  })
}

async function main() {
  console.log(`Progetto: ${saJson.project_id}   modalità: ${APPLY ? 'APPLY (scrive)' : 'dry-run (sola lettura)'}`)
  let orgsChecked = 0
  let clients     = 0
  const changes   = []

  for (const orgDoc of (await db.collection('organizations').get()).docs) {
    if (!resolveModuleCapabilities(orgDoc.data().moduleType)?.hasAssessments) continue
    orgsChecked++
    for (const clientDoc of (await db.collection(`organizations/${orgDoc.id}/clients`).get()).docs) {
      clients++
      if (await syncClient(orgDoc.id, clientDoc.id)) changes.push(`${orgDoc.id}/${clientDoc.id}`)
    }
  }

  console.log(`\nOrg con valutazioni: ${orgsChecked} · pazienti: ${clients} · da aggiornare: ${changes.length}`)
  changes.forEach(change => console.log(`   - ${change}`))
  console.log(APPLY ? `\nAggiornati: ${changes.length}` : '\nDry-run: nessuna scrittura. Rilanciare con --apply.')
}

main().catch(err => { console.error(err.code ?? err.name); process.exit(1) })
