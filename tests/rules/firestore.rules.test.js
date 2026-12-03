/**
 * Test sulle Firestore Rules — copre gli invarianti che nella storia del progetto
 * hanno già avuto bug reali (vedi commit "fix: hardening ..." su clientCount,
 * memberCount, escalation di ruolo, rollback createClientUseCase) più l'isolamento
 * multi-tenant di base. Gira contro l'emulatore Firestore, non contro il progetto
 * reale — nessun dato di rankex-dev viene toccato.
 *
 * Esecuzione: npm run test:rules  (avvia l'emulatore e poi lancia questi test)
 */
import { readFileSync } from 'fs'
import { beforeAll, afterAll, beforeEach, describe, it } from 'vitest'
import {
  initializeTestEnvironment, assertSucceeds, assertFails,
} from '@firebase/rules-unit-testing'
import {
  doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, addDoc, query, where, arrayUnion,
} from 'firebase/firestore'
import { MODULE_CAPABILITIES } from '../../functions/src/shared/modules.js'

const PROJECT_ID = 'demo-rankex-rules-test'

let testEnv

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
      host:  '127.0.0.1',
      port:  8180,
    },
  })
})

afterAll(async () => {
  await testEnv.cleanup()
})

beforeEach(async () => {
  await testEnv.clearFirestore()
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()

    // Org1 — free plan, già al limite clienti per i test sui limiti
    await setDoc(doc(db, 'organizations/org1'), {
      name: 'Org Uno', plan: 'free', memberCount: 1, clientCount: 1,
    })
    // Org2 — per i test di isolamento multi-tenant
    await setDoc(doc(db, 'organizations/org2'), {
      name: 'Org Due', plan: 'free', memberCount: 1, clientCount: 0,
    })

    // Membri org1
    await setDoc(doc(db, 'organizations/org1/members/admin1'), { role: 'org_admin', name: 'Admin Uno' })
    await setDoc(doc(db, 'organizations/org1/members/trainer1'), { role: 'trainer', name: 'Trainer Uno' })
    await setDoc(doc(db, 'organizations/org1/members/staff1'), { role: 'staff_readonly', name: 'Staff Uno' })
    // Membri org2
    await setDoc(doc(db, 'organizations/org2/members/admin2'), { role: 'org_admin', name: 'Admin Due' })

    // Profili utente (/users/{uid}) — usati da userProfile()/memberRole()
    await setDoc(doc(db, 'users/admin1'),   { role: 'org_admin', orgId: 'org1' })
    await setDoc(doc(db, 'users/trainer1'), { role: 'trainer',   orgId: 'org1' })
    await setDoc(doc(db, 'users/staff1'),   { role: 'staff_readonly', orgId: 'org1' })
    await setDoc(doc(db, 'users/admin2'),   { role: 'org_admin', orgId: 'org2' })
    await setDoc(doc(db, 'users/clientUser1'), {
      role: 'client', orgId: 'org1', clientId: 'client1', mustChangePassword: false,
    })
    await setDoc(doc(db, 'users/superadmin1'), { role: 'super_admin' })

    // Cliente in org1, con nota root del trainer
    await setDoc(doc(db, 'organizations/org1/clients/client1'), {
      name: 'Cliente Uno', xp: 100, level: 1,
    })
    await setDoc(doc(db, 'organizations/org1/clients/client1/notes/rootNote'), {
      text: 'Nota trainer', authorId: 'trainer1', authorRole: 'trainer', parentId: null,
    })
    await setDoc(doc(db, 'organizations/org1/clients/client1/goals/goal1'), {
      testKey: 'sprint_20m', targetPercentile: 70, deadline: '2099-01-01',
      status: 'active', createdBy: 'trainer1',
    })
  })
})

// email di default deterministica per uid — usata dalla regola create di
// /audit_logs/{logId} (STORY-015/EPIC-007), che confronta
// request.resource.data.email con request.auth.token.email.
function ctxFor(uid, email = `${uid}@test.local`) {
  return testEnv.authenticatedContext(uid, { email })
}

// ── Isolamento multi-tenant ──────────────────────────────────────────────────
describe('Isolamento multi-tenant', () => {
  it('un trainer di org1 non può leggere organizations/org2', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertFails(getDoc(doc(db, 'organizations/org2')))
  })

  it('un trainer di org1 non può leggere i clienti di org2', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'organizations/org2/clients/clientX'), { name: 'Cliente Due' })
    })
    const db = ctxFor('trainer1').firestore()
    await assertFails(getDoc(doc(db, 'organizations/org2/clients/clientX')))
  })

  it('un client legge il proprio org ma non un org diverso', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertSucceeds(getDoc(doc(db, 'organizations/org1')))
    await assertFails(getDoc(doc(db, 'organizations/org2')))
  })
})

// ── users/{uid} — mustChangePassword self-service ────────────────────────────
describe('users/{uid} — mustChangePassword', () => {
  it('un utente può azzerare il proprio mustChangePassword', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertSucceeds(updateDoc(doc(db, 'users/clientUser1'), { mustChangePassword: false }))
  })

  it('un utente NON può reimpostare il proprio mustChangePassword a true', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(updateDoc(doc(db, 'users/clientUser1'), { mustChangePassword: true }))
  })

  it('un utente NON può modificare il proprio role', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(updateDoc(doc(db, 'users/clientUser1'), { role: 'org_admin' }))
  })
})

// ── Escalation di ruolo (isOrgAdminForMember) ────────────────────────────────
describe('Escalation di ruolo', () => {
  it('org_admin può cambiare il role di un proprio membro tra i valori ammessi', async () => {
    const db = ctxFor('admin1').firestore()
    await assertSucceeds(updateDoc(doc(db, 'users/trainer1'), { role: 'staff_readonly' }))
  })

  it('org_admin NON può promuovere un membro a super_admin', async () => {
    const db = ctxFor('admin1').firestore()
    await assertFails(updateDoc(doc(db, 'users/trainer1'), { role: 'super_admin' }))
  })

  it('org_admin NON può cambiare role insieme ad altri campi nello stesso update', async () => {
    const db = ctxFor('admin1').firestore()
    await assertFails(updateDoc(doc(db, 'users/trainer1'), { role: 'staff_readonly', orgId: 'org2' }))
  })

  it('org_admin di org1 non può toccare i membri di org2', async () => {
    const db = ctxFor('admin1').firestore()
    await assertFails(updateDoc(doc(db, 'users/admin2'), { role: 'trainer' }))
  })
})

// ── users/{uid} create — escalation tramite profilo nuovo ────────────────────
// I profili li crea solo l'Admin SDK (creaCliente / creaMembroTeam). Prima un
// trainer poteva creare users/{nuovoUid} con role 'super_admin'.
describe('users/{uid} — create', () => {
  it('un trainer NON può creare un profilo super_admin per un nuovo uid', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertFails(setDoc(doc(db, 'users/nuovoUid'), { role: 'super_admin', orgId: 'org1' }))
  })

  it('un org_admin NON può creare un profilo, nemmeno con un ruolo ammesso', async () => {
    const db = ctxFor('admin1').firestore()
    await assertFails(setDoc(doc(db, 'users/nuovoUid'), { role: 'trainer', orgId: 'org1' }))
  })

  it('un nuovo account senza profilo NON può crearsi il proprio profilo', async () => {
    const db = ctxFor('nuovoUid').firestore()
    await assertFails(setDoc(doc(db, 'users/nuovoUid'), { role: 'super_admin' }))
  })

  it('super_admin può creare un profilo', async () => {
    const db = ctxFor('superadmin1').firestore()
    await assertSucceeds(setDoc(doc(db, 'users/nuovoUid'), { role: 'trainer', orgId: 'org1' }))
  })
})

// ── organizations/{orgId} — create/delete ────────────────────────────────────
describe('organizations/{orgId} — create/delete', () => {
  it('org_admin NON può cancellare la propria org', async () => {
    const db = ctxFor('admin1').firestore()
    await assertFails(deleteDoc(doc(db, 'organizations/org1')))
  })

  it('super_admin può cancellare un\'org', async () => {
    const db = ctxFor('superadmin1').firestore()
    await assertSucceeds(deleteDoc(doc(db, 'organizations/org2')))
  })

  it('org_admin può ancora aggiornare il nome della propria org', async () => {
    const db = ctxFor('admin1').firestore()
    await assertSucceeds(updateDoc(doc(db, 'organizations/org1'), { name: 'Nuovo nome' }))
  })
})

// ── organizations/{orgId} — cambio modulo (ADR-015 §6, STORY-030) ───────────
// Da o verso 'lipedema' solo con clientCount 0: i dati non sono convertibili.
// PT ↔ soccer resta libero. org1 = PT legacy (moduleType assente) con 1 cliente,
// org2 = 0 clienti.
describe('organizations/{orgId} — cambio modulo', () => {
  beforeEach(async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'organizations/orgLip'), {
        name: 'Org Lipedema', plan: 'pro', moduleType: 'lipedema', memberCount: 1, clientCount: 2,
      })
    })
  })

  it('super_admin: PT con clienti → lipedema rifiutato', async () => {
    const db = ctxFor('superadmin1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/org1'), { moduleType: 'lipedema' }))
  })

  it('super_admin: lipedema con clienti → PT o soccer rifiutato', async () => {
    const db = ctxFor('superadmin1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/orgLip'), { moduleType: 'personal_training' }))
    await assertFails(updateDoc(doc(db, 'organizations/orgLip'), { moduleType: 'soccer_academy' }))
  })

  it('super_admin: PT con clienti → soccer resta permesso (non regressione)', async () => {
    const db = ctxFor('superadmin1').firestore()
    await assertSucceeds(updateDoc(doc(db, 'organizations/org1'), { moduleType: 'soccer_academy' }))
  })

  it('super_admin: org senza clienti → lipedema e ritorno permessi', async () => {
    const db = ctxFor('superadmin1').firestore()
    await assertSucceeds(updateDoc(doc(db, 'organizations/org2'), { moduleType: 'lipedema', terminologyVariant: 'lipedema' }))
    await assertSucceeds(updateDoc(doc(db, 'organizations/org2'), { moduleType: 'personal_training', terminologyVariant: 'pt' }))
  })

  it('super_admin: altri campi di un\'org lipedema con clienti restano modificabili', async () => {
    const db = ctxFor('superadmin1').firestore()
    await assertSucceeds(updateDoc(doc(db, 'organizations/orgLip'), { plan: 'enterprise', name: 'Rinominata' }))
  })

  it('super_admin: org legacy senza clientCount → lipedema rifiutato (fail-closed)', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'organizations/orgLegacy'), { name: 'Org Legacy', plan: 'free' })
    })
    const db = ctxFor('superadmin1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/orgLegacy'), { moduleType: 'lipedema' }))
  })

  it('super_admin: org legacy senza clientCount → PT ↔ soccer resta permesso', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'organizations/orgLegacy'), { name: 'Org Legacy', plan: 'free' })
    })
    const db = ctxFor('superadmin1').firestore()
    await assertSucceeds(updateDoc(doc(db, 'organizations/orgLegacy'), { moduleType: 'soccer_academy' }))
    await assertSucceeds(updateDoc(doc(db, 'organizations/orgLegacy'), { moduleType: 'personal_training' }))
  })

  it('org_admin non può cambiare il modulo nemmeno senza clienti', async () => {
    const db = ctxFor('admin2').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/org2'), { moduleType: 'lipedema' }))
  })
})

// ── Counter memberCount/clientCount — solo Cloud Functions ───────────────────
// creaCliente/creaMembroTeam leggono i counter per applicare il limite piano:
// se il client potesse decrementarli, aggirerebbe il limite.
describe('Counter memberCount/clientCount', () => {
  it('org_admin NON può modificare memberCount', async () => {
    const db = ctxFor('admin1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/org1'), { memberCount: 2 }))
  })

  it('org_admin NON può decrementare clientCount', async () => {
    const db = ctxFor('admin1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/org1'), { clientCount: 0 }))
  })

  it('un trainer NON può decrementare clientCount', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/org1'), { clientCount: 0 }))
  })

  it('org_admin NON può modificare memberCount insieme ad altri campi', async () => {
    const db = ctxFor('admin1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/org1'), { memberCount: 2, name: 'Nome falsificato' }))
  })
})

// ── Creazione diretta di clienti/membri — solo Cloud Functions ───────────────
// Una create diretta salterebbe sia il limite piano sia l'incremento del counter.
describe('Creazione diretta clienti/membri', () => {
  it('un trainer NON può creare un cliente direttamente, anche sotto al limite', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertFails(setDoc(doc(db, 'organizations/org1/clients/nuovoCliente'), { name: 'Nuovo' }))
  })

  it('un org_admin NON può creare un membro direttamente', async () => {
    const db = ctxFor('admin1').firestore()
    await assertFails(setDoc(doc(db, 'organizations/org1/members/trainer2'), { role: 'trainer' }))
  })
})

// ── Note — client crea solo commenti ─────────────────────────────────────────
describe('Note del cliente', () => {
  it('il client NON può creare una nota root (parentId null)', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(addDoc(collection(db, 'organizations/org1/clients/client1/notes'), {
      text: 'Tentativo di nota root', authorId: 'clientUser1', parentId: null,
    }))
  })

  it('il client NON può creare un commento — le note sono sempre in sola lettura per il client (TD-001, era invertito)', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(addDoc(collection(db, 'organizations/org1/clients/client1/notes'), {
      text: 'Risposta cliente', authorId: 'clientUser1', parentId: 'rootNote',
    }))
  })

  it('il client NON può creare un commento a nome di qualcun altro', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(addDoc(collection(db, 'organizations/org1/clients/client1/notes'), {
      text: 'Spoofing', authorId: 'trainer1', parentId: 'rootNote',
    }))
  })

  it('il client NON può eliminare la nota del trainer', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(deleteDoc(doc(db, 'organizations/org1/clients/client1/notes/rootNote')))
  })

  it('il trainer può eliminare qualsiasi nota del cliente', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertSucceeds(deleteDoc(doc(db, 'organizations/org1/clients/client1/notes/rootNote')))
  })
})

// ── Obiettivi — solo trainer/org_admin scrivono, client legge soltanto ───────
describe('Obiettivi del cliente', () => {
  it('il client NON può creare un obiettivo', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(addDoc(collection(db, 'organizations/org1/clients/client1/goals'), {
      testKey: 'sprint_20m', targetPercentile: 80, deadline: '2099-01-01', status: 'active',
    }))
  })

  it('il client può leggere i propri obiettivi', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertSucceeds(getDoc(doc(db, 'organizations/org1/clients/client1/goals/goal1')))
  })

  it('il client NON può annullare un obiettivo (update)', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/org1/clients/client1/goals/goal1'), { status: 'cancelled' }))
  })

  it('il trainer può creare un obiettivo', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertSucceeds(addDoc(collection(db, 'organizations/org1/clients/client1/goals'), {
      testKey: 'sprint_20m', targetPercentile: 80, deadline: '2099-01-01', status: 'active',
    }))
  })

  it('il trainer può annullare un obiettivo attivo', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertSucceeds(updateDoc(doc(db, 'organizations/org1/clients/client1/goals/goal1'), { status: 'cancelled' }))
  })

  it('nessuno può eliminare un obiettivo (solo cancel via update)', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertFails(deleteDoc(doc(db, 'organizations/org1/clients/client1/goals/goal1')))
  })

  it('staff_readonly NON può creare un obiettivo', async () => {
    const db = ctxFor('staff1').firestore()
    await assertFails(addDoc(collection(db, 'organizations/org1/clients/client1/goals'), {
      testKey: 'sprint_20m', targetPercentile: 80, deadline: '2099-01-01', status: 'active',
    }))
  })
})

// ── Valutazioni Lipedema — lettura ai membri, scrittura solo Admin SDK ───────
describe('Valutazioni (assessments)', () => {
  const ASSESSMENT  = 'organizations/org1/clients/client1/assessments/a1'
  const ASSESSMENTS = 'organizations/org1/clients/client1/assessments'
  const DATA = { testId: 'lipedema_2mwt', status: 'valid', result: { distanceM: 142 } }

  beforeEach(async () => {
    await testEnv.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), ASSESSMENT), DATA))
  })

  it.each(['admin1', 'trainer1', 'staff1', 'superadmin1'])('%s legge le valutazioni (doc e lista)', async (uid) => {
    const db = ctxFor(uid).firestore()
    await assertSucceeds(getDoc(doc(db, ASSESSMENT)))
    await assertSucceeds(getDocs(collection(db, ASSESSMENTS)))
  })

  it('un membro di un\'altra org e il cliente non le leggono', async () => {
    await assertFails(getDoc(doc(ctxFor('admin2').firestore(), ASSESSMENT)))
    await assertFails(getDoc(doc(ctxFor('clientUser1').firestore(), ASSESSMENT)))
  })

  it.each(['admin1', 'trainer1', 'staff1', 'superadmin1'])('%s non crea, modifica né cancella direttamente', async (uid) => {
    const db = ctxFor(uid).firestore()
    await assertFails(addDoc(collection(db, ASSESSMENTS), DATA))
    await assertFails(setDoc(doc(db, `${ASSESSMENTS}/nuova`), DATA))
    await assertFails(updateDoc(doc(db, ASSESSMENT), { status: 'voided' }))
    await assertFails(deleteDoc(doc(db, ASSESSMENT)))
  })
})

// ── Informativa paziente — solo via callable ────────────────────────────────
describe('client.privacyNotice', () => {
  const CLIENT = 'organizations/org1/clients/client1'
  const NOTICE = { informativaVersion: 'v1', deliveredAt: '2026-10-01', recordedBy: 'trainer1' }

  it.each(['admin1', 'trainer1', 'staff1'])('%s non lo scrive direttamente', async (uid) => {
    const db = ctxFor(uid).firestore()
    await assertFails(updateDoc(doc(db, CLIENT), { privacyNotice: NOTICE }))
    await assertFails(updateDoc(doc(db, CLIENT), { peso: 70, privacyNotice: NOTICE }))
  })

  it('il cliente non lo scrive sul proprio documento', async () => {
    await assertFails(updateDoc(doc(ctxFor('clientUser1').firestore(), CLIENT), { privacyNotice: NOTICE }))
  })
})

// ── Runbook manuale (qa_runs) — solo super_admin ─────────────────────────────
describe('Runbook (qa_runs)', () => {
  it('super_admin può creare un giro', async () => {
    const db = ctxFor('superadmin1').firestore()
    await assertSucceeds(addDoc(collection(db, 'qa_runs'), {
      suiteIds: ['auth'], results: {}, counts: { pass: 1, fail: 0, skip: 0, total: 1 },
    }))
  })

  it('super_admin può leggere lo storico', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'qa_runs/run1'), { suiteIds: ['auth'] })
    })
    const db = ctxFor('superadmin1').firestore()
    await assertSucceeds(getDoc(doc(db, 'qa_runs/run1')))
  })

  it('org_admin NON può leggere né scrivere qa_runs', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'qa_runs/run1'), { suiteIds: ['auth'] })
    })
    const db = ctxFor('admin1').firestore()
    await assertFails(getDoc(doc(db, 'qa_runs/run1')))
    await assertFails(addDoc(collection(db, 'qa_runs'), { suiteIds: [] }))
  })

  it('trainer NON può scrivere qa_runs', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertFails(addDoc(collection(db, 'qa_runs'), { suiteIds: [] }))
  })
})

// ── Client — self-update ristretto ───────────────────────────────────────────
describe('Client self-update', () => {
  it('il client può aggiornare il proprio campo avatarId (TD-001, era "avatar" — mai rinominato dopo il rename del campo)', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertSucceeds(updateDoc(doc(db, 'organizations/org1/clients/client1'), { avatarId: 'avatar-03' }))
  })

  it('il client NON può modificare il proprio xp', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/org1/clients/client1'), { xp: 999999 }))
  })
})

// ── Avatar — sblocco per livello e acquisto ──────────────────────────────────
// Prima il cliente poteva impostare qualsiasi avatarId e saltare livello/acquisto.
describe('Avatar — sblocco', () => {
  const CLIENT = 'organizations/org1/clients/client1'   // level 1, nessun acquisto
  const setClient = data => testEnv.withSecurityRulesDisabled(ctx => updateDoc(doc(ctx.firestore(), CLIENT), data))

  it('avatar di default (01-03) sempre selezionabile', async () => {
    await assertSucceeds(updateDoc(doc(ctxFor('clientUser1').firestore(), CLIENT), { avatarId: 'vdp5_02' }))
  })

  it('avatar a livello (04 = liv. 5) NON selezionabile al livello 1', async () => {
    await assertFails(updateDoc(doc(ctxFor('clientUser1').firestore(), CLIENT), { avatarId: 'vdp5_04' }))
  })

  it('avatar a livello selezionabile raggiunto il livello', async () => {
    await setClient({ level: 5 })
    await assertSucceeds(updateDoc(doc(ctxFor('clientUser1').firestore(), CLIENT), { avatarId: 'vdp5_04' }))
  })

  it('avatar a pagamento (07) NON selezionabile senza acquisto', async () => {
    await assertFails(updateDoc(doc(ctxFor('clientUser1').firestore(), CLIENT), { avatarId: 'vdp5_07' }))
  })

  it('avatar a pagamento selezionabile dopo l\'acquisto', async () => {
    await setClient({ avatarPurchased: ['vdp5_07'] })
    await assertSucceeds(updateDoc(doc(ctxFor('clientUser1').firestore(), CLIENT), { avatarId: 'vdp5_07' }))
  })

  it('il cliente NON può aggiungersi un avatar agli acquisti', async () => {
    await assertFails(updateDoc(doc(ctxFor('clientUser1').firestore(), CLIENT), { avatarPurchased: ['vdp5_09'] }))
  })
})

// ── Trainer — scritture dirette sul cliente ──────────────────────────────────
// XP, livello, Monete, rank, stats e storico li scrivono solo le Cloud Functions.
describe('Trainer — update diretto del cliente', () => {
  const CLIENT = 'organizations/org1/clients/client1'
  const trainerDb = () => ctxFor('trainer1').firestore()

  it.each([
    ['misure (useMisure)',          { peso: 72, altezza: 180 }],
    ['trofeo (useBadges)',          { 'badges.prima_sessione': { awardedAt: 1, awardedBy: 'system' } }],
    ['vetrina trofei',              { badgeShowcase: ['prima_sessione'] }],
    ['wearable (useWearable)',      { wearableEnabled: false }],
  ])('consentito: %s', async (_label, data) => {
    await assertSucceeds(updateDoc(doc(trainerDb(), CLIENT), data))
  })

  it.each([
    ['xp',            { xp: 99999 }],
    ['level',         { level: 30 }],
    ['coins',         { coins: 99999 }],
    ['rank',          { rank: 'EX', rankColor: '#ffd700' }],
    ['stats e media', { stats: { forza: 100 }, media: 100 }],
    ['avatarPurchased', { avatarPurchased: ['vdp5_09'] }],
    ['misure insieme a xp', { peso: 72, xp: 99999 }],
  ])('negato: %s', async (_label, data) => {
    await assertFails(updateDoc(doc(trainerDb(), CLIENT), data))
  })

  it('il trainer NON può cancellare un cliente direttamente (solo via eliminaCliente)', async () => {
    await assertFails(deleteDoc(doc(trainerDb(), CLIENT)))
  })
})

// ── Update cliente consapevole del modulo (ADR-020) ──────────────────────────
describe('Update cliente consapevole del modulo (ADR-020)', () => {
  const NOTICE = { informativaVersion: 'v1', deliveredAt: '2026-10-01', recordedBy: 'trainerLip' }
  const BADGE  = { 'badges.champion': { awardedAt: 1, awardedBy: 'trainerLip' } }
  const MISURE = [
    ['peso',                 { peso: 70 }],
    ['altezza',              { altezza: 165 }],
    ['peso + misureHistory', { peso: 70, misureHistory: arrayUnion({ date: '2026-11-01', peso: 70 }) }],
  ]
  const dbOf = (uid) => ctxFor(uid).firestore()

  async function seedOrg(db, orgId, moduleType, trainerUid) {
    await setDoc(doc(db, `organizations/${orgId}`), moduleType === undefined ? { name: orgId } : { name: orgId, moduleType })
    await setDoc(doc(db, `organizations/${orgId}/members/${trainerUid}`), { role: 'trainer', name: trainerUid })
    await setDoc(doc(db, `users/${trainerUid}`), { role: 'trainer', orgId })
  }

  beforeEach(async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore()
      await seedOrg(db, 'orgLip', 'lipedema', 'trainerLip')
      await setDoc(doc(db, 'organizations/orgLip/members/staffLip'), { role: 'staff_readonly', name: 'Staff Lip' })
      await setDoc(doc(db, 'users/staffLip'), { role: 'staff_readonly', orgId: 'orgLip' })
      await setDoc(doc(db, 'organizations/orgLip/clients/patNoNotice'), { name: 'Senza informativa' })
      await setDoc(doc(db, 'organizations/orgLip/clients/patNotice'), { name: 'Con informativa', privacyNotice: NOTICE })

      await seedOrg(db, 'orgSoc', 'soccer_academy', 'trainerSoc')
      await setDoc(doc(db, 'organizations/orgSoc/clients/c1'), { name: 'Allievo' })
      await seedOrg(db, 'orgPt', 'personal_training', 'trainerPt')
      await setDoc(doc(db, 'organizations/orgPt/clients/c1'), { name: 'Cliente' })

      // Nessun documento org: solo la subcollection (prova cortocircuito e fail-closed)
      await setDoc(doc(db, 'organizations/orgGhost/members/trainerGhost'), { role: 'trainer', name: 'Ghost' })
      await setDoc(doc(db, 'users/trainerGhost'), { role: 'trainer', orgId: 'orgGhost' })
      await setDoc(doc(db, 'organizations/orgGhost/clients/c1'), { name: 'Cliente' })
    })
  })

  describe('lipedema', () => {
    it.each(MISURE)('senza informativa: %s rifiutato', async (_label, data) => {
      await assertFails(updateDoc(doc(dbOf('trainerLip'), 'organizations/orgLip/clients/patNoNotice'), data))
    })

    it.each(MISURE)('con informativa: %s accettato', async (_label, data) => {
      await assertSucceeds(updateDoc(doc(dbOf('trainerLip'), 'organizations/orgLip/clients/patNotice'), data))
    })

    it.each(['patNotice', 'patNoNotice'])('trofei rifiutati su %s', async (patient) => {
      const ref = doc(dbOf('trainerLip'), `organizations/orgLip/clients/${patient}`)
      await assertFails(updateDoc(ref, BADGE))
      await assertFails(updateDoc(ref, { badgeShowcase: ['champion'] }))
    })

    it('misure valide non fanno passare i trofei nello stesso update', async () => {
      await assertFails(updateDoc(doc(dbOf('trainerLip'), 'organizations/orgLip/clients/patNotice'), { peso: 70, ...BADGE }))
    })

    // lastAssessmentAt lo scrivono solo aggiungiValutazione/annullaValutazione (ADR-024 §7)
    it.each(['patNotice', 'patNoNotice'])('lastAssessmentAt rifiutato su %s, anche insieme a misure valide', async (patient) => {
      const ref = doc(dbOf('trainerLip'), `organizations/orgLip/clients/${patient}`)
      await assertFails(updateDoc(ref, { lastAssessmentAt: '2026-11-12T09:30' }))
      await assertFails(updateDoc(ref, { peso: 70, lastAssessmentAt: null }))
    })

    it('wearable accettato anche senza informativa', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('trainerLip'), 'organizations/orgLip/clients/patNoNotice'), { wearableEnabled: false }))
    })

    it('staff_readonly rifiutato anche con informativa', async () => {
      await assertFails(updateDoc(doc(dbOf('staffLip'), 'organizations/orgLip/clients/patNotice'), { peso: 70 }))
    })
  })

  describe.each([
    ['PT esplicito', 'orgPt',  'trainerPt',  'c1'],
    ['Soccer',       'orgSoc', 'trainerSoc', 'c1'],
    ['PT legacy',    'org1',   'trainer1',   'client1'],
  ])('%s', (_label, orgId, uid, clientId) => {
    it.each([...MISURE, ['trofeo', BADGE], ['vetrina', { badgeShowcase: ['champion'] }]])('%s accettato', async (_l, data) => {
      await assertSucceeds(updateDoc(doc(dbOf(uid), `organizations/${orgId}/clients/${clientId}`), data))
    })
  })

  describe('org senza documento (fail-closed e cortocircuito wearable)', () => {
    it('wearable accettato senza leggere l\'org', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('trainerGhost'), 'organizations/orgGhost/clients/c1'), { wearableEnabled: false }))
    })

    it('misure rifiutate', async () => {
      await assertFails(updateDoc(doc(dbOf('trainerGhost'), 'organizations/orgGhost/clients/c1'), { peso: 70 }))
    })
  })

  describe('allow-list speculare a hasGamification (functions/src/shared/modules.js)', () => {
    const modules = [...Object.entries(MODULE_CAPABILITIES).map(([key, caps]) => [key, caps.hasGamification]), ['futuro', false]]

    it.each(modules)('modulo %s: badgeShowcase ammesso solo se hasGamification (%s)', async (moduleType, hasGamification) => {
      await testEnv.withSecurityRulesDisabled(async (ctx) => {
        const db = ctx.firestore()
        await seedOrg(db, 'orgMod', moduleType, 'trainerMod')
        await setDoc(doc(db, 'organizations/orgMod/clients/c1'), { name: 'Cliente', privacyNotice: NOTICE })
      })
      const request = updateDoc(doc(dbOf('trainerMod'), 'organizations/orgMod/clients/c1'), { badgeShowcase: [] })
      await (hasGamification ? assertSucceeds(request) : assertFails(request))
    })
  })
})

// ── Schede allenamento — il cliente legge solo le proprie ────────────────────
describe('Schede allenamento — lettura cliente', () => {
  beforeEach(async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore()
      await setDoc(doc(db, 'organizations/org1/workoutPlans/planMio'),   { clientId: 'client1', status: 'active', title: 'Mia' })
      await setDoc(doc(db, 'organizations/org1/workoutPlans/planAltro'), { clientId: 'client2', status: 'active', title: 'Altrui' })
    })
  })

  it('il cliente legge la propria scheda', async () => {
    await assertSucceeds(getDoc(doc(ctxFor('clientUser1').firestore(), 'organizations/org1/workoutPlans/planMio')))
  })

  it('il cliente NON legge la scheda di un altro cliente', async () => {
    await assertFails(getDoc(doc(ctxFor('clientUser1').firestore(), 'organizations/org1/workoutPlans/planAltro')))
  })

  it('la query filtrata sul proprio clientId funziona (come getClientPlans)', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertSucceeds(getDocs(query(collection(db, 'organizations/org1/workoutPlans'), where('clientId', '==', 'client1'))))
  })

  it('la query su tutte le schede dell\'org viene rifiutata', async () => {
    await assertFails(getDocs(collection(ctxFor('clientUser1').firestore(), 'organizations/org1/workoutPlans')))
  })

  it('il trainer continua a leggere tutte le schede', async () => {
    await assertSucceeds(getDocs(collection(ctxFor('trainer1').firestore(), 'organizations/org1/workoutPlans')))
  })
})

// ── Notifiche — il cliente cambia solo lo stato di lettura ───────────────────
describe('Notifiche — update cliente', () => {
  const NOTIF = 'organizations/org1/notifications/n1'
  beforeEach(async () => {
    await testEnv.withSecurityRulesDisabled(ctx =>
      setDoc(doc(ctx.firestore(), NOTIF), { clientId: 'client1', message: 'Ciao', read: false }))
  })

  it('il cliente segna letta la propria notifica', async () => {
    await assertSucceeds(updateDoc(doc(ctxFor('clientUser1').firestore(), NOTIF), { read: true, readAt: '2026-10-23' }))
  })

  it('il cliente NON può riscrivere messaggio o destinatario', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(updateDoc(doc(db, NOTIF), { message: 'Modificato' }))
    await assertFails(updateDoc(doc(db, NOTIF), { clientId: 'client2' }))
  })
})

// ── Audit log — append-only ───────────────────────────────────────────────────
describe('Audit log', () => {
  it('un utente autenticato può creare un audit log con uid/email coerenti con il proprio auth context (flusso di utils/auditLog.js)', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertSucceeds(addDoc(collection(db, 'audit_logs'), {
      action:    'LOGIN',
      uid:       'trainer1',
      email:     'trainer1@test.local',
      timestamp: new Date(),
      userAgent: 'vitest',
      details:   {},
      env:       'test',
    }))
  })

  it('un utente non autenticato non può creare un audit log', async () => {
    const db = testEnv.unauthenticatedContext().firestore()
    await assertFails(addDoc(collection(db, 'audit_logs'), { action: 'LOGIN' }))
  })

  it('un utente non può creare un audit log con uid diverso dal proprio (anti-spoofing identità)', async () => {
    const db = ctxFor('clientUser1').firestore()
    await assertFails(addDoc(collection(db, 'audit_logs'), {
      action: 'LOGIN', uid: 'trainer1', email: 'clientUser1@test.local',
    }))
  })

  it('un utente non può creare un audit log con email diversa dalla propria (anti-spoofing email)', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertFails(addDoc(collection(db, 'audit_logs'), {
      action: 'LOGIN', uid: 'trainer1', email: 'qualcun-altro@test.local',
    }))
  })

  it('un utente non può iniettare campi extra in un audit log (es. role: super_admin)', async () => {
    const db = ctxFor('trainer1').firestore()
    await assertFails(addDoc(collection(db, 'audit_logs'), {
      action: 'LOGIN', uid: 'trainer1', email: 'trainer1@test.local', role: 'super_admin',
    }))
  })

  it('un trainer non può leggere gli audit log', async () => {
    let logId
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const ref = await addDoc(collection(ctx.firestore(), 'audit_logs'), { action: 'LOGIN' })
      logId = ref.id
    })
    const db = ctxFor('trainer1').firestore()
    await assertFails(getDoc(doc(db, 'audit_logs', logId)))
  })

  it('nessuno può modificare un audit log esistente, nemmeno super_admin', async () => {
    let logId
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const ref = await addDoc(collection(ctx.firestore(), 'audit_logs'), { action: 'LOGIN' })
      logId = ref.id
    })
    const db = ctxFor('superadmin1').firestore()
    await assertFails(updateDoc(doc(db, 'audit_logs', logId), { action: 'MODIFICATO' }))
  })
})

// ── staff_readonly — sola lettura ────────────────────────────────────────────
describe('staff_readonly', () => {
  it('staff_readonly può leggere i clienti dell\'org', async () => {
    const db = ctxFor('staff1').firestore()
    await assertSucceeds(getDoc(doc(db, 'organizations/org1/clients/client1')))
  })

  it('staff_readonly NON può creare uno slot', async () => {
    const db = ctxFor('staff1').firestore()
    await assertFails(addDoc(collection(db, 'organizations/org1/slots'), {
      date: '2026-08-01', startTime: '09:00', clientIds: ['client1'],
    }))
  })

  it('staff_readonly NON può modificare un cliente', async () => {
    const db = ctxFor('staff1').firestore()
    await assertFails(updateDoc(doc(db, 'organizations/org1/clients/client1'), { name: 'Modificato' }))
  })
})
