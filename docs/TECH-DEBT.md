# Technical Debt — RankEX

Debito tracciato esplicitamente dal Tech Lead (quando approva una scorciatoia) o dalla
Retrospective (quando emerge a posteriori). Non è una lista di "cose belle da avere" —
solo compromessi presi consapevolmente che andranno ripagati.

Formato:

```
## [TD-XXX] Titolo
**Data:**
**Cosa si è scelto di rimandare:**
**Perché:**
**Rischio se non risolto:**
**Status:** OPEN | RESOLVED
```

---

## [TD-001] 2 test firestore.rules falliscono, non collegati a nessun lavoro in corso
**Data:** 2026-09-14 (trovato durante il lavoro su EPIC-004, `npm run test:rules`)
**Cosa si è scelto di rimandare:** non sono stati toccati per non mischiare fix non
richiesti nel commit di una feature diversa (Obiettivi).
**Dettaglio:**
1. `Note del cliente > il client può creare un commento` — fallisce con
   PERMISSION_DENIED. Le rules attuali (`allow create: if canWrite(orgId)`) bloccano
   **qualunque** scrittura client sulle note, commenti inclusi — coerente con quanto
   CLAUDE.md dice nella sezione "Nota" ("il client è sempre in sola lettura... non può
   creare né commenti né note proprie"), ma il test è rimasto scritto per un
   comportamento precedente (client poteva commentare). O il test è da aggiornare, o —
   se il comportamento voluto è davvero "client può commentare" — le rules sono più
   restrittive del previsto.
2. `Client self-update > il client può aggiornare il proprio campo avatar` — fallisce
   con PERMISSION_DENIED. La rule attuale accetta `hasOnly(['wearable', 'avatarId',
   'badgeShowcase'])` ma il test scrive un campo chiamato `avatar` (non `avatarId`) —
   probabile rename mai propagato al test.
**Rischio se non risolto:** basso (i test falliscono in modo rumoroso, non silenzioso
— non è un buco di sicurezza nascosto, è "solo" un test rosso che chiunque lanci
`npm run test:rules` vede). Ma è lo stesso pattern di drift doc/codice trovato 3 volte
in Sprint #1/#2 (percentili, wearable, streak) — qui è drift test/codice invece che
doc/codice.
**Fix (2026-09-14):** entrambi erano il test sbagliato, non la rule — confermato che
il comportamento attuale (client mai può scrivere note, campo si chiama `avatarId`) è
quello voluto, documentato altrove, e coerente col resto del codice. Test aggiornati
di conseguenza in `tests/rules/firestore.rules.test.js`. **44/44 verdi** su emulatore.
**Status:** RESOLVED

---

## [TD-002] 2 test e2e falliscono su main da almeno il 3 agosto 2026
**Data trovato:** 2026-09-14 (verifica post-deploy prod di Obiettivi/Runbook)
**Non è una regressione di oggi** — confrontato l'errore del run E2E su questo push
(commit 708bf77) con l'ultimo E2E fallito su `main` prima di questa sessione (3 agosto,
commit c273002): stessi due test, stessa riga, stesso identico messaggio d'errore.
Girano rotti da 6+ settimane su ogni push a `main`, mai notato perché E2E non blocca
il deploy (gira indipendente da CI, vedi CLAUDE.md → deploy.yml).

**Dettaglio:**
1. `e2e/tests/clients.spec.js:20` — "ricerca testuale filtra i risultati": fallisce con
   `strict mode violation: getByPlaceholder(/cerca per nome/i) resolved to 2 elements`.
   Probabile causa: due input con lo stesso placeholder "Cerca per nome..." renderizzati
   contemporaneamente nel viewport di test (versione desktop + mobile del filtro?).
2. `e2e/tests/staff-readonly.spec.js:19` — "nessun bottone di modifica nella lista
   clienti": fallisce con `expect(addBtn).not.toBeVisible()` — il bottone
   "+ NUOVO CLIENTE" **è visibile** per `staff_readonly` su ClientsPage. Questo è un
   bug comportamentale reale, non solo un test fragile — `staff_readonly` non dovrebbe
   vedere controlli di modifica (principio ReadonlyGuard, CLAUDE.md → "Readonly mode").
**Rischio se non risolto:** basso/medio — il bottone probabilmente non porta a nulla di
scrivibile (le Cloud Function validano il ruolo comunque), ma è un'affordance UI
sbagliata visibile a un ruolo che non dovrebbe vederla da 6+ settimane in produzione.
**Fix (2026-09-14):**
1. `ClientsPage.jsx` — i due bottoni "+ NUOVO" (desktop sidebar + header mobile) e
   l'azione "Aggiungi cliente" nell'EmptyState (stesso leak, non coperto dal test ma
   stesso principio) ora avvolti in `ReadonlyGuard`/condizionati su `useReadonly()`.
2. `e2e/tests/clients.spec.js` — la duplicazione dell'input "Cerca per nome..." è
   **intenzionale** (sidebar desktop `hidden lg:flex` + header mobile `lg:hidden`,
   entrambi nel DOM sempre, Playwright non filtra per visibilità CSS di default) — non
   un bug di componente. Test corretto per scegliere esplicitamente `aside` (la sidebar
   desktop, visibile nel progetto Playwright "app" che gira su Desktop Chrome) invece
   di affidarsi all'ordine nel DOM.

Verificato in locale (non solo assunto): 44/44 rules verdi, i 2 e2e specifici passano
isolati e nel giro completo, `npm run build` + `npm run lint` + `vitest run` puliti.
Nel giro e2e completo (59 test contro rankex-dev reale, non emulatore) emerge ~1
fallimento isolato diverso a ogni run (`staff-readonly.spec.js:47` la prima volta,
`plans.spec.js:46` la seconda) — flakiness ambientale sotto carico sequenziale contro
Firebase reale, non collegata a questo fix (verificato: nessuno dei due tocca codice
di questo diff, entrambi passano da soli). Non tracciata come nuovo TD — comportamento
atteso di un giro e2e locale lungo contro un servizio reale, CI non lo mostra.
**Status:** RESOLVED

---

<!-- Nuove voci aggiunte qui dal Tech Lead o dalla Retrospective -->

---
## [TD-004] Numerazione ADR/TD divergente tra `dev` e `feature/mobile-app`
**Data:** 2026-10-24 (trovato durante il design di EPIC-010)
**Cosa si è scelto di rimandare:** il riallineamento dei due file. Questo design ha
solo scelto numeri liberi su entrambi i rami (ADR-006…014, TD-004/005).
**Dettaglio:** su `dev` `docs/DECISIONS.md` ha `ADR-004` = "Log dei login falliti";
su `feature/mobile-app` `ADR-004` = "Processo di cancellazione dati" e `ADR-005` =
"Back button". `docs/TECH-DEBT.md` su `dev` arriva a TD-002, qui a TD-003. Al merge ci
saranno due ADR-004 diversi.
**Rischio se non risolto:** medio-basso. Riferimenti "vedi ADR-004" ambigui nei
commenti di codice e nel backlog (es. STORY-029 cita "ADR-004 cancellazione").
**Status:** OPEN. Al merge rinumerare uno dei due ADR-004 (es. login falliti →
ADR-015) e aggiornare i riferimenti.

---

## [TD-005] Rules `clients/{id}` non conoscono il modulo: `badges` scrivibile direttamente anche in org lipedema
**Data:** 2026-10-24 (ADR-008, EPIC-010)
**Cosa si è scelto di rimandare:** impedire a livello di rules che un trainer/org_admin
scriva `badges`/`badgeShowcase` su un paziente di un'org con `hasGamification: false`.
**Perché:** il gating della gamification è garantito nelle callable (ADR-008), che sono
l'unico percorso per xp/coins/streak/rank. `badges` è l'unico campo di gamification
ancora nella whitelist di update diretto (assegnazione manuale da `TrophiesSection`,
che in lipedema non è montata). Bloccarlo nelle rules richiederebbe un `get()` dell'org
in ogni update cliente, cioè una lettura in più su ogni scrittura misure/trofei di tutti
i moduli, per un campo cosmetico mai mostrato nel modulo, scrivibile solo da un membro
fidato della stessa org.
**Rischio se non risolto:** basso. Un dato spurio invisibile, nessun confine di
sicurezza attraversato. Diventa medio solo se un giorno il login paziente arriva in
lipedema e i badge vengono mostrati.
**Status:** RESOLVED (Sprint #17, `04a676c`, ADR-020: la rule di update cliente legge il modulo dell'org solo per misure/trofei; in lipedema trofei rifiutati e misure solo con `privacyNotice`. Verificato dal vivo su rankex-dev, vedi BUG-003)

---

## [TD-006] Attestazione informativa non blocca le scritture dirette (misure) nelle org lipedema
**Data:** 2026-10-24 (ADR-015 §1, EPIC-010)
**Cosa si è scelto di rimandare:** il blocco "informativa non registrata" vale solo
per le callable `aggiungiValutazione` e `salvaBia`. Misure (peso/altezza, `updateDoc`
diretto da `useMisure`) restano salvabili anche senza `client.privacyNotice`. Le note
passano da callable, ma volutamente non sono bloccate.
**Perché:** le misure si scrivono direttamente, e le rules non conoscono il modulo
dell'org. Bloccarle richiederebbe un `get()` dell'org più un controllo su
`privacyNotice` nella rule di update cliente, quindi una lettura in più su ogni
scrittura di tutti i moduli, per un dato già raccolto nella stessa visita in cui di
norma si consegna l'informativa. Stessa causa di TD-005.
**Rischio se non risolto:** basso. L'obbligo informativo resta dell'org titolare;
l'attestazione è un aiuto tecnico, non la base del trattamento (art. 9(2)(h)).
Diventa medio se un'org lavora sistematicamente senza registrare l'informativa
(verificabile con una query sui pazienti senza `privacyNotice`).
**Status:** RESOLVED (Sprint #17, `04a676c`, ADR-020: la rule di update cliente legge il modulo dell'org solo per misure/trofei; in lipedema trofei rifiutati e misure solo con `privacyNotice`. Verificato dal vivo su rankex-dev, vedi BUG-003)


---

## [TD-007] Soccer dichiara `hasBia`/`hasProfileTypes` false ma la UI offre la BIA
**Data:** 2026-10-24 (STORY-030, code review)
**Cosa si è scelto di rimandare:** `MODULE_CAPABILITIES.soccer_academy` ha
`hasBia: false` e `hasProfileTypes: false` (ADR-007), ma la vista trainer di un
allievo soccer mostra ancora il tab BIA con `UpgradeCategoryBanner`, che chiama
`aggiornaProfiloCliente` e poi permette `salvaBia`. Le callable quindi **non**
applicano questi due flag: `aggiornaProfiloCliente` controlla `hasPercentileTests`
(rifiuta solo lipedema), `salvaBia` non controlla `hasBia`.
**Perché:** applicare i flag lato server oggi farebbe fallire un flusso raggiungibile in
UI per le org soccer esistenti (regressione visibile, contraria all'AC di non
regressione di STORY-030).
**Cosa serve per chiuderlo:** decidere (prodotto/UX) se la BIA va davvero tolta al
soccer; se sì, nascondere tab BIA e banner per soccer, verificare che nessun allievo
abbia dati BIA da conservare, poi gateare `aggiornaProfiloCliente` su `hasProfileTypes`
e `salvaBia` su `hasBia`. Non gateare prima di aver allineato la UI.
**Rischio se non risolto:** basso. Incoerenza tra capability dichiarate e comportamento
reale; nessun dato esposto.
**Status:** OPEN

---

## [TD-008] OrgDetailView non permette di scegliere `terminologyVariant`
**Data:** 2026-10-24 (STORY-030, code review)
**Cosa si è scelto di rimandare:** cambiando modulo in `OrgDetailView` la variante di
terminologia viene riportata al default del nuovo modulo (necessario: un'org GYM
passata a lipedema mostrava "Membro"/"Classe"). Ma la vista mostra la variante in sola
lettura: un'org PT riportata da soccer a PT riparte da `pt` e non c'è modo, da UI, di
tornare a `gym` (serve una scrittura da console).
**Cosa serve per chiuderlo:** una select "Terminologia" in `OrgDetailView` alimentata
da `TERMINOLOGY_VARIANTS_BY_MODULE[moduleType]` (stesso pattern di `CreateOrgForm`),
con optimistic update.
**Rischio se non risolto:** basso. Caso raro (cambio modulo di un'org GYM), aggirabile
da super_admin.
**Status:** OPEN

---

## [TD-009] Audit `CLIENT_DELETED` solo client-side e `CLIENT_CREATED` doppio
**Data:** 2026-10-25 (STORY-032, code review M2)
**Cosa si è scelto di rimandare:** `CLIENT_DELETED` è scritto solo dal browser
(`hooks/useClients.js`), non da `eliminaCliente`: una chiamata diretta alla callable o
un retry non lasciano traccia. `CLIENT_CREATED` è scritto due volte, da `creaCliente`
(`env: 'functions'`) e da `usecases/createClientUseCase.js`. In STORY-032 il nome del
paziente è omesso lato client con un criterio sul dato (`clientAuthUid` assente), non
sul modulo come chiede ADR-015 §2.
**Perché:** spostare gli audit nelle callable cambia il comportamento degli audit PT/
soccer esistenti (un log in meno lato app) e va oltre lo scope di STORY-032.
**Cosa serve per chiuderlo:** scrivere `CLIENT_DELETED` in `eliminaCliente` (nome solo
se il modulo lo permette, letto con `getOrgCapabilities`), togliere le scritture
client-side di `CLIENT_CREATED`/`CLIENT_DELETED` e aggiornare la tabella "Audit log" in
CLAUDE.md.
**Rischio se non risolto:** medio. Cancellazioni non tracciate se la callable è chiamata
fuori dalla UI; criterio "senza nome" legato al dato e non al modulo.
**Status:** RESOLVED (Sprint #17, `224d1bb`: audit solo da `creaCliente`/`eliminaCliente`, capability `hasClientNameInAudit`, audit atteso prima della risposta). Verificato dal vivo su rankex-dev 12/11 con le callable reali e Admin SDK su `audit_logs`: paziente qa-lipedema → 1 `CLIENT_CREATED` + 1 `CLIENT_DELETED`, env `functions`, details `{clientId, orgId}`; cliente qa-pt → 1 + 1, env `functions`, con `clientName`. La rimozione delle scritture lato app arriva su rankex-dev con il deploy hosting del #17

---

## [TD-010] Codice morto degli step 'test' in `useWizard`
**Data:** 2026-10-25 (STORY-032, code review L4)
**Cosa si è scelto di rimandare:** `wizard.config.js` non genera più step di tipo
`'test'` (BIA e test si inseriscono dopo la creazione), ma `useWizard.js` calcola ancora
`categoryTests`, `currentTest`, `livePercentile`, `allStats`/`media`/`rankObj` e lo
stato `tests`, e `StepAccount` mostra un'anteprima rank sempre a media 0.
**Perché:** rimuoverlo tocca anche `StepAccount` (anteprima rank PT/soccer), fuori
scope di STORY-032.
**Cosa serve per chiuderlo:** togliere il ramo 'test' da `useWizard` e decidere (UX) se
l'anteprima rank in `StepAccount` ha ancora senso senza test inseriti nel wizard.
**Rischio se non risolto:** basso. Calcoli inutili a ogni render e un'anteprima
fuorviante ("Rank F · Media 0").
**Status:** OPEN

## [TD-011] Bottoni principali scritti a mano fuori dalla regola di STORY-043
**Emerso:** Sprint #15 (QA dal vivo e review di STORY-043, 11/11/2026)
**Dove:** `<button>` con stile inline o classi locali invece di `Button`/`.rx-btn-primary`: calendario ("+ APPUNTAMENTO" in testata e "CREA APPUNTAMENTO" in `AddSlotModal`, entrambi tinti: il calendario non ha un primario pieno), ANNULLA di `WorkoutPlanForm`/`RunbookPage`/`GoalsSection`, "+ AGGIUNGI" di `MembersPage` (pieno, ma con i colori ricopiati inline).
**Rischio:** schermate senza bottone pieno o con colori del primario che divergono da `Button`; il testo `#04140a` è ripetuto in 3 punti (`index.css`, `PRIMARY_TEXT_COLOR` in `components/ui/index.jsx`, `MembersPage`).
**Proposta:** passare questi bottoni a `Button` con la variante giusta e un unico token (variabile CSS) per il testo del primario.
**Status:** RESOLVED (Sprint #16, `86fa8af` + `87fa8db`; residuo in TD-013)

## [TD-012] Plurali inline fuori dai 5 file di `utils/plural.js`
**Emerso:** Sprint #15 (action item 1 della retrospettiva #14, limitato a 5 file per decisione dell'utente)
**Dove:** `NotificationsPanel`, `NotesSection`, `GroupCard`, `GroupReportPrint`, `PlanProgress`, `AddSlotModal` (BUG-021), `MonthView`, `AssessmentFormFields`, `SitToStandForm`.
**Proposta:** stessa sostituzione con `pluralize`/`countLabel` di `utils/plural.js`, un test 0/1/2 per ogni testo.
**Status:** RESOLVED (Sprint #16, `06f95cb`; eccezione voluta: `countLabel` nel CORE di `utils/lipedema.js`, che tratta -1 come plurale, D1)

## [TD-013] Bottoni `rx-btn-primary` scritti a mano non migrati a `Button`
**Emerso:** Sprint #16 (censimento di TD-011; esclusi per decisione dell'utente)
**Dove:** `<button className="rx-btn-primary">` in `ClientsPage` (righe ~76 e ~159), `GroupsPage` (~99, alterna `rx-btn-secondary`/`rx-btn-primary`), `WorkoutPlanForm` (CREA SCHEDA, ~317), `AvatarPicker` (~134), `MisureSection` (~158).
**Rischio:** basso. Usano la classe globale (colore e testo coerenti), ma disabilitato, padding e dimensioni sono ricopiati a mano e possono divergere da `Button` (es. `disabled:opacity-40` invece di 0,5).
**Proposta:** passarli a `Button variant="primary"` (e `secondary` per `GroupsPage` a form aperto), poi valutare se `.rx-btn-primary` serve ancora.
**Status:** RESOLVED (Sprint #17: 6 bottoni migrati a `Button`, `.rx-btn-primary` resta in `index.css` per decisione dell'utente; test cursore in `Button.test.js`; verifica dal vivo al deploy)



## [TD-014] Deny git distruttivi solo in `.claude/settings.json`, non tracciato e con buchi noti
**Data:** 2026-11-12 (Sprint #19, voce 2b)
**Cosa si è scelto di rimandare:** la difesa contro `git checkout -- .`/`restore`/`reset --hard` sul working tree sono 72 pattern in `.claude/settings.json`, ignorato da git (`.claude/*`): vale solo su questa macchina, non c'è una copia tracciata né un controllo che le regole ci siano ancora. I pattern sono per costruzione incompleti (la review ha trovato `git -C` e le varianti di `switch -f`; l'elenco dei non coperti è in CLAUDE.md → "Controprove e working tree").
**Aggiornamento 2026-11-13 (Sprint #20 voce 2):** chiuso il "non tracciato" (copia `docs/git-deny.json` + `npm run check:deny`); restano i buchi noti dei pattern (elenco in CLAUDE.md).
**Perché:** i permessi non sono tracciabili col repo; la regola in CLAUDE.md è la difesa primaria, il deny è una cintura.
**Rischio se non risolto:** su una macchina nuova o dopo una modifica di `settings.json` il deny sparisce senza che nessuno se ne accorga; ricomparirebbe l'incidente del #18 (controprova con `git checkout -- .` su modifiche non committate).
**Status:** OPEN

## [TD-015] Rollback functions in prod non eseguibile; ramo "callable nuove" mai provato
**Data:** 2026-11-12 (Sprint #19, voci 3b/3c, decisione 10)
**Cosa si è scelto di rimandare:** il rollback delle functions prod a `744f6f9` (Node 20, runtime dismesso) non è deployabile; si fa solo fix forward. Dal prossimo rilascio `<prev>` = `f086405` (Node 22). Il comportamento della CLI con callable presenti in prod ma assenti nel commit di rollback non è provato: tutti i commit Node 22 hanno le stesse 40 callable.
**Perché:** decisione dell'utente (rischio accettato); provarlo richiede un commit con meno callable.
**Rischio se non risolto:** un rilascio che aggiunge callable e poi va in rollback si ferma o cancella callable senza che il passo sia mai stato eseguito. Si riduce da solo al prossimo rilascio, quando esisterà un `<prev>` Node 22 con meno callable.
**Status:** OPEN

## [TD-016] Campo `date` di notifiche e log scritto senza `timeZone`
**Dove:** `toLocaleDateString('it-IT', { day: '2-digit', month: 'short' })` senza `timeZone` sul server (UTC): `chiudiSessione.js:50`, `shared/gamification.js:30,59,102,109,139,166`, `salvaXP.js:37`, `salvaBia.js:69`, `salvaCampionamento.js:112,133`, `aggiornaProfiloCliente.js:39`.
**Problema:** tra 00:00 e 01:00/02:00 di Roma la data scritta è quella del giorno prima. Preesistente, trovato in ADR-021 e non corretto in BUG-037 (che formatta solo la data dello slot, con `LOCAL_TIME_ZONE`).
**Fix possibile:** un helper con `timeZone: LOCAL_TIME_ZONE` (in `shared/terminology.js` o `timezone.js`) usato da tutte le callable; test sul confine di mezzanotte.
**Status:** RESOLVED (Sprint #26 voce b, ADR-024: `formatShortDate` in `shared/timezone.js` + `src/utils/timezone.js`, parity test
mezzanotte e cambio ora; functions prod a `4b5bb26`, 03/12)

## [TD-017] `DeleteDialog` con overlay proprio: su mobile non sale dal basso come `Modal`
**Data:** 2026-12-02 (Sprint #24, residuo di STORY-054/055, non bloccante per il rilascio — decisione dell'utente)
**Dove:** `src/features/client/client-dashboard/DeleteDialog.jsx:23` (`fixed inset-0 … items-center`), non usa `Modal` di `components/ui/index.jsx`.
**Proposta:** montarlo dentro `Modal` (stesso comportamento sotto `lg`: dal basso, larghezza piena, angoli superiori 16px).
**Status:** RESOLVED (Sprint #25 voce 4: `DeleteDialog` renderizzato dentro `Modal`, focus riportato sul campo nome)

## [TD-018] Toast a 76px dal fondo anche dove non c'è la barra in basso
**Data:** 2026-12-02 (Sprint #24, residuo di STORY-053, non bloccante — decisione dell'utente)
**Dove:** `src/components/common/Toast.jsx:23` (`bottom-[calc(76px+…)]` sotto `lg` sempre): in area super_admin e nelle schermate client senza bottom nav il toast resta staccato dal fondo senza motivo.
**Proposta:** offset passato dalla shell (o variabile CSS impostata solo dove la bottom nav è montata).
**Status:** OPEN
**Decisione Sprint #25:** resta aperto, rinviato, nessuna tavola/priorità nello sprint #25.

## [TD-019] Notifica di fine scheda non adattata a Lipedema
**Data:** 2026-12-02 (Sprint #24, residuo di STORY-059, non bloccante — decisione dell'utente)
**Dove:** `functions/src/shared/terminology.js:46` (`sessionCompletedMessage`: "e scheda … finita"). Oggi invisibile: i pazienti Lipedema non hanno account e non leggono notifiche.
**Proposta:** usare il termine del modulo ("piano esercizi") quando la notifica diventa visibile; tocca `functions/`, quindi deploy functions.
**Status:** OPEN
**Decisione Sprint #25:** resta aperto, motivo: oggi invisibile (i pazienti Lipedema non hanno account e non leggono notifiche) e il fix richiede deploy functions.

## [TD-020] Data dei campionamenti senza anno: ordinamento "Ultimo test" approssimato
**Data:** 2026-12-02 (Sprint #25 voce 5). Numero libero: l'avviso sessione modale citato nell'apertura del #25 non è stato aperto.
**Dove:** `functions/src/shared/gamification.js:59` salva `campionamenti[].date` come `toLocaleDateString('it-IT', { day: '2-digit', month: 'short' })` ("02 dic"), senza anno né timestamp. `getLastTestDate` in `src/utils/clientFilters.js` ricostruisce l'anno come "il più recente non futuro": un campionamento di più di 12 mesi fa risulta di un anno più recente nell'ordinamento.
**Proposta:** aggiungere `ts` (ms) al campionamento in `buildCampionamentoUpdate` (functions, deploy a sé) e usarlo in lista quando c'è, con ripiego sull'euristica per i vecchi.
**Status:** RESOLVED (Sprint #26 voce b, ADR-024, `9867b8d`; functions prod a `4b5bb26`, hosting prod `57a0264`, 03/12)

## [TD-021] Date degli slot ricavate da una stringa UTC in ricorrenze e calendario
**Data:** 2026-12-03 (Sprint #26, emerso in ADR-024, fuori scope della voce b)
**Dove:** `functions/src/callable/estendiRicorrenza.js:29` e `src/utils/calendarUtils.js:16` tagliano la data `YYYY-MM-DD`
da `toISOString()` (UTC).
**Problema:** tra 00:00 e 01:00/02:00 di Roma la data risulta quella del giorno prima. In pratica raro (slot e ricorrenze non
si creano a quell'ora), quindi priorità bassa.
**Proposta:** stessa soluzione di TD-016: formattare con `timeZone: LOCAL_TIME_ZONE` (`src/utils/timezone.js`,
`functions/src/shared/timezone.js`), test sul confine di mezzanotte; la parte server richiede deploy functions.
**Status:** OPEN
