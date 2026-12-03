# Sprint — RankEX

Gestito dallo Scrum Master. Un solo sprint attivo alla volta. Qui stanno lo sprint corrente e l'ultimo chiuso con la sua retro;
gli sprint più vecchi sono in `docs/SPRINT-ARCHIVE.md` (non vanno cancellati: serve alla Retrospective).

---

## Sprint corrente

# SPRINT #26 — Allineamento al prototipo: mappa, card Lipedema, review 4 e 5 — aperto il 2026-12-03

**Goal:** l'app rispecchia il prototipo del canvas (`https://claude.ai/artifact/XxYxNXzRYT7gRLko4HEeuL`, 212 tavole). Misura:
% tavole allineate o superate in `docs/PROTOTYPE-MAP.md` (69% all'apertura, 147/212). Debito tecnico e processo solo se servono
a questo o costano poco.

**Branch:** `feature/lipedema-module`, HEAD = `origin/dev` = `ffc57f2` all'apertura. Prod: hosting + rules `1088be8`
(`deploy.yml` 47067725167), functions `478a157` (codice `fb08a28`), 40 callable `nodejs22`.

**Vincoli:** `firestore.rules` invariate (ADR-024 le conferma); functions: deploy dev → backfill dev → `qa:dev` → functions prod
(via libera, `checkPrev.mjs 478a157` prima di annotare il rollback) → backfill prod (via libera) → merge `dev → main`; ogni passo
su prod con via libera, un comando per chiamata; banner RICARICA con una scheda `rankex-app` aperta nel gruppo di Claude PRIMA del
push su `main`; mai deploy hosting mentre gira `qa:dev`; dati Lipedema: nessun nome di paziente o dato dell'org reale in docs,
commit o spec.

## Voci dello sprint
| # | ID | Taglia | Chi | Review | Stato |
|---|----|--------|-----|--------|-------|
| a | Mappa `docs/PROTOTYPE-MAP.md`: una riga per tavola (area, stato, nota), dalle review 1-5 | S | sessione principale | - | DONE (03/12, `7354b3c`; dopo la voce b 71%, 151/212): 212 tavole, 137 allineate, 6 superate, 4 tavola da correggere, 42 differiscono, 23 non viste (calendario/gruppi/form comuni: la review 2 non le elenca) |
| b | STORY-061 Lipedema (card lista: età, ultima valutazione, informativa, NUOVA VALUTAZIONE / REGISTRA INFORMATIVA + APRI SCHEDA, mai valori dei test) + `lastAssessmentAt` server + TD-020 (`ts` nel campionamento) + TD-016 (date Europe/Rome) + backfill | M | tech-lead → developer | /code-review high (dati sanitari, functions) | DONE (03/12): review high APPROVED (0 bloccanti, 3 LOW accettati), `9867b8d` + spec `4b5bb26`; functions dev, backfill dev 5/5; in prod con la voce f |
| c | Review 4 (cliente e accesso, 24 tavole) e review 5 (admin org e super admin, 27 tavole): artifact con proposta per riga; le accettate diventano story in EPIC-012 | M | sessione principale | - | DONE (03/12): review 4 `https://claude.ai/artifact/WjdZYWUujJgGPQHhgGwsmN` (8 codice, 3 canvas), review 5 `https://claude.ai/artifact/6xbaAGC1DMan82YRkbQvYr` (7 codice, 2 canvas). Decisione utente 03/12: tutte accettate → STORY-065…073 in EPIC-012, STORY-057 P1, STORY-044 in STORY-070, sospensione org non serve; TD-021 aperto |
| d | Retro #25 AI 1-3 nei docs + pulizia stati BACKLOG | S | sessione principale | - | DONE (03/12, `7354b3c`): CLAUDE.md "Regole di efficienza" (spec qa-dev con `--grep` sull'hosting dev, misure dalla tavola, mappa) e "Deploy" passo 2 (esito / data, PARZIALE); `scrum-master.md` (misure, rilascio PARZIALE, mappa); BACKLOG: STORY-049, 052-056, 058-060, 062-064 → DONE, STORY-057 sbloccabile |
| e | QA dal vivo del nuovo (1366 e 360×640) su rankex-dev, spec nuovi con `--grep` prima del merge, `qa:dev` completo dopo l'ultimo deploy dev | - | sessione principale | - | DONE (03/12): lipedema.spec 10/10 al primo run (2 test nuovi: card 1366 con bottoni ≥ 44 px, 360×640 senza bottoni né scroll orizzontale, staff senza azioni; 0 rossi per errore di spec), `qa:dev` 81/81 su hosting dev `9867b8d`. QA manuale col browser non fatta (estensione Chrome scollegata): copertura dalla spec |
| f | Rilascio: functions prod, backfill prod, merge `dev → main`, CHANGELOG, smoke super_admin e banner RICARICA con esito / data | - | sessione principale + utente | - | PARZIALE (03/12): functions prod a `4b5bb26` (40, nodejs22), backfill prod 0 pazienti, `main` `1088be8..57a0264`, CI 47110670313, `deploy.yml` 47110913825 ok; mancano esito smoke super_admin e banner RICARICA (CHANGELOG [2026.12.03.2]) |
| g | Retro #25 AI 4: 10 branch remoti già in `main` (comando nella retro #25) | S | utente | - | TODO (a mano) |

Ordine: a, c, d subito; b dopo l'ADR; e dopo l'ultimo deploy dev; f con via libera.

### Domande aperte voce b (ADR-024) — risposte proposte, confermate dall'utente il 03/12 ("procedi come meglio credi")
1. NUOVA VALUTAZIONE in card apre la scheda sulla tab Valutazioni (come VALUTA del pannello Oggi).
2. REGISTRA INFORMATIVA in card apre la scheda (il pannello ha già il bottone), nessun `initialAction` nuovo.
3. staff_readonly da desktop: layout di MobileStaffPazienti, senza APRI SCHEDA né avviso.
4. staff_readonly non vede l'avviso "Informativa non registrata".
5. "ultima valutazione" ovunque (la tavola mobile dice "valutata").
6. CLAUDE.md (modello Cliente, Lipedema) aggiornato dalla sessione principale a fine voce con `lastAssessmentAt` e `campionamenti[].ts`.

### Tabelle ambiente/modulo
Voce b: tabella modulo/ruolo e ambiente in `docs/BACKLOG.md` → STORY-061 "parte Lipedema + TD-020 + TD-016" (file:riga letti
dal tech-lead il 03/12) e in ADR-024. Nessuna voce usa `isDev`/`isProduction`.

---

## Ultimo sprint chiuso

# SPRINT #25 — Interfaccia, seconda ondata (liste, scheda cliente, rifiniture) — aperto il 2026-12-02, chiuso il 2026-12-03 (goal raggiunto, in prod; voce 12 PARZIALE, smoke autenticato e banner RICARICA non verificati)

**Goal:** lista clienti/pazienti e scheda cliente seguono le tavole delle review 2 e 3 in tutti i moduli (card con età e ultimo
test/valutazione, pannello "Oggi", struttura della scheda con riepilogo fisso), il campionamento su mobile mostra il riepilogo, le
rifiniture BASSA (review 1 e 3) entrano in una voce sola; in più le azioni della retro #24 (spec `qa:dev` autosufficiente,
riavvio di `deploy.yml`). Rilascio `dev → main` (solo hosting) con via libera se QA e pre-flight sono verdi.

**Fonti:** review 2 `https://claude.ai/artifact/WTgVYpedaBdKX8RtPaTn78`, review 3 `https://claude.ai/artifact/BMY6X4owQ6DsNrD5dUr6uS`
(proposte 1-5, 10, 11 accettate il 02/12; 6-9 = tavole corrette sul canvas il 02/12); story in `docs/BACKLOG.md` → EPIC-012.
STORY-057 resta in BACKLOG (manca la tavola). TD-020 non aperto (avviso sessione modale, per scelta).

**Branch:** `feature/lipedema-module`, HEAD = `origin/dev` = `origin/main` = `6065ae4` all'apertura, più i docs di questa sessione.
Prod: hosting + rules `6065ae4` (`deploy.yml` 46986476129), functions `478a157` (codice `fb08a28`), 40 callable `nodejs22`.

**Vincoli:** `firestore.rules` invariate; `functions/` solo se la voce 5 (parte Lipedema) lo richiede, con deploy functions a sé e
via libera; dati Lipedema: nessun nome di paziente o dato dell'org reale in docs, commit o spec; ogni passo su prod con via libera,
un comando per chiamata; mai deploy hosting mentre gira `qa:dev`.

## Voci dello sprint
| # | ID | Taglia | Chi | Review | Stato |
|---|----|--------|-----|--------|-------|
| 1 | Residuo #24 voce 1: orgId dell'org Lipedema reale in CHANGELOG `[2026.11.27.2]` (retro #24 AI 4) | S | utente → sessione principale | - | DONE (02/12): "non fornito, non annotato per scelta" in CHANGELOG `[2026.11.27.2]` |
| 2 | Retro #24 AI 1: `e2e/qa-dev/tests/clientHomeLayout.spec.js` crea da sé lo slot futuro (data relativa, marker `E2E-slot-<runId>`, cancellato nel teardown); senza, messaggio chiaro | S | developer | controllo AC + test verdi | DONE (da committare): slot +2 gg creato dal setup in qa-pt/qa-soccer (`e2e/qa-dev/cleanup.js` `createUpcomingSlots`, marker `E2E-slot-<runId>`), errore chiaro se fallisce; `clientHomeLayout.spec.js` 24/24 sull'hosting dev. La notifica non letta resta dal seed |
| 3 | Retro #24 AI 2+3: `workflow_dispatch` in `.github/workflows/deploy.yml` (provato su dev) + CLAUDE.md "Rilascio in produzione" passo 3 (controllo con timeout 10 min, riavvio con `gh run rerun <CI>` o dispatch) + passi dell'utente (smoke super_admin, banner RICARICA con scheda vecchia aperta) dichiarati in CHANGELOG prima del push | S | sessione principale | controllo AC | DONE `b0e1da2`/`25e92a3`: push su dev → CI 46991452265 verde → `deploy.yml` 46991654245 (`workflow_run`, `deploy-dev` ok); poi `gh workflow run deploy.yml --ref dev` → 46993132712 (`workflow_dispatch`, "CI verde su 25e92a3", `deploy-dev` ok, `deploy-prod` skipped). Il dispatch funziona anche se `main` non ha ancora il trigger. Nota: `gh run list` mostra i run `workflow_run` col branch `main` (branch di default) anche quando deployano dev: filtrare con `--workflow deploy.yml` e guardare i job |
| 4 | Retro #24 AI 5: TD-017 `DeleteDialog` dentro `Modal` (sale dal basso sotto `lg`); TD-018/019 restano con decisione scritta | S | developer | /code-review medium | DONE (da committare): `DeleteDialog` dentro `Modal` (TD-017 RESOLVED), decisioni scritte sotto TD-018/019; non visto dal vivo |
| 5 | STORY-061 + review 3 proposta 1: card lista con età e data dell'ultimo test/valutazione, ordinamento "Ultimo test" (PT/Soccer) | M | developer (parte Lipedema dopo tech-lead) | /code-review medium | DONE PT/Soccer (da committare): età in tutti i moduli, "Ultimo test" e ordinamento con `hasPercentileTests`; data senza anno → TD-020. Lipedema: solo età (A) |
| 6 | STORY-062 pannello "Oggi" nella lista (una `getDocs` degli slot del giorno) | M | developer | /code-review medium | DONE (da committare): `TodayPanel.jsx` + `utils/todaySlots.js` (test), VALUTA apre la tab valutazioni (`initialTab`) |
| 7 | STORY-063 allargata (review 3 proposta 10): struttura della scheda con riepilogo fisso, per tutti i moduli. ADR-023: 063a struttura comune (`ClientSummaryPanel` + `dashboardSummary.js`, via tab ATLETA, `resolveActiveTab`, ⋮ nascosto da `lg`, testata compatta sotto `lg`) poi 063b Lipedema (VALUTAZIONI a card + tab "Storico e trend") | L (M+M) | developer | /code-review medium | DONE (da committare): 063a+063b, TP-096 nuovo nel runbook, `clientSummaryPanel.spec.js` nuovo, `lipedema*.spec.js` aggiornati (da eseguire dopo deploy dev). `roles.spec.js:101-112` non toccato: è il dettaglio gruppo, riferimento di ADR-023 errato |
| 8 | STORY-058 + review 3 proposte 3 (avviso cambio fascia Soccer), 4 (Monete/scheda in chiudi sessione), 5 (contatore piano in testata, nascosto per enterprise), 11 (tab WEARABLE nascosta solo lato UI) | S×5 | developer | /code-review medium | DONE (da committare): 3, 4 (`COINS_PER_SESSION` + test di parità), 5, 11; STORY-058: bottoni 44 px, stati vuoti dalla tavola StatiVuoti (calendario e BIA vuoti: nessun EmptyState nel codice), colori di partenza = tema `rankex` |
| 9 | STORY-064 (review 3 proposta 2): riepilogo del campionamento sotto `lg` con test compilati + rank proiettato, senza XP previsti | S | developer | /code-review medium | DONE (da committare): barra sotto `lg` con test compilati e rank proiettato, `countFilledTests` testato |
| 10 | QA dal vivo sul nuovo (1366 e 360×640) su rankex-dev, `qa:dev` completo dopo l'ultimo deploy dev | - | sessione principale | - | DONE (03/12): `qa:dev` 74/79 a `25e92a3` (5 rossi per errori del nuovo `clientSummaryPanel.spec.js`, corretto → 9/9), poi **79/79** a `9a5a18b`. Dal vivo (spec usa e getta, 2 slot di oggi creati e cancellati): pannello Oggi PT 1366 CHIUDI/APRI, bottone 44 px, contatore "1 / 100 · PRO", card "36 anni · Ultimo test 27 nov"; staff_readonly nessun CHIUDI; Lipedema 360 CHIUDI+VALUTA → tab Valutazioni, scrollWidth 360; `DeleteDialog` a 360 dal basso (y 165, h 475, larghezza 360), focus sul campo nome, Esc chiude. **Trovato e corretto** (`9a5a18b`): barra campionamento in fondo al form (y 1257 a 360×640) → sticky sopra la nav (SALVA fino a 570, nav da 581,5) |
| 11 | Rilascio `dev → main` (solo hosting; functions solo se la voce 5 le tocca), CHANGELOG, smoke | - | sessione principale + utente | - | DONE (03/12): `main` `6065ae4..1088be8`, CI 47067467974, `deploy.yml` 47067725167 `deploy-prod` ok 08:35 UTC, `version.json` 1796286891522 su entrambi i siti. Smoke super_admin PASS 03/12 (login dell'utente in Chrome, navigazione della sessione); banner RICARICA non fatto |
| 12 | Pulizia branch (richiesta utente 02/12). Già contenuti in `origin/main` (`git branch -r --merged origin/main`, 02/12): remoti e locali `feat/dpa-gaps`, `feat/roadmap-ott`, `fix/data-week2`, `fix/security-p0`, `fix/ui-week5`, `fix/week3`, `fix/week4`, `fix/week6`, `perf/avatar-webp`, più il solo remoto `feat/backend-functions` → cancellare (`git push origin --delete …`, `git branch -d …`, mai `-D`). **Da tenere:** `feature/mobile-app` (non in main, app parcheggiata il 23/10), `feature/lipedema-module` (ramo di lavoro), `origin/dev`, `origin/main`. Locali `dev` e `main` fermi a `f086405`: allinearli con `git fetch` + `git branch -f` solo se non sono il branch corrente, oppure cancellarli (si lavora su `feature/lipedema-module` → `origin/dev`). Ricontrollare l'elenco con `--merged` prima di cancellare | S | sessione principale | - | PARZIALE (03/12): elenco ricontrollato con `--merged` (identico); locali cancellati con `-d` (9). Remoti (10) NON cancellati: `git push origin --delete` bloccato dal classificatore dei permessi della sessione, da lanciare a mano dall'utente |

Ordine: 1 e 3 subito; 2 e 4 con un agente `developer`; 8 e 9 con un secondo `developer` (stessa area: lista e campionamento);
5 (PT/Soccer) dopo 8 (stesso `ClientCard.jsx`/`ClientsPage.jsx`); 7 dopo l'ADR del tech-lead; 6 dopo la risposta B; 10 dopo
l'ultimo deploy dev; 11 con via libera.

### Domande aperte — decise il 02/12 (script di sessione: risposte proposte accettate)
- **A — STORY-061 Lipedema:** la data dell'ultima valutazione non è sul documento paziente: serve un campo scritto da
  `aggiungiValutazione`/`annullaValutazione` (tocca `functions/`, deploy functions prima dell'hosting). *Proposta:* rimandare la
  parte Lipedema al #26 e fare nel #25 solo PT/Soccer (lettura client da `client.campionamenti`); in alternativa l'età da sola
  in Lipedema (già sul doc), senza data.
- **B — STORY-062 moduli:** *Proposta:* tutti i moduli, stesso componente; azioni per capability (VALUTA solo `hasAssessments`,
  CHIUDI e APRI per tutti).
- **C — STORY-061 valori dei test in lista (Lipedema):** *Proposta:* no (dati sanitari a colpo d'occhio), come la review 2.

### Tabelle ambiente/modulo
Nessuna voce usa `isDev`/`isProduction`: dev, UAT (non verificato, nessun deploy) e prod si comportano allo stesso modo. Conta
solo il modulo (capability in `src/config/modules.config.js:80-94`; `moduleType` null legacy = PT, mappato in `TrainerView`/
`OrgAdminView`). GYM = PT con terminologia diversa.

**Voce 5 — card lista (oggi `src/features/trainer/clients-page/ClientCard.jsx`; ordinamenti `src/utils/clientFilters.js:30-34`,
etichette `src/features/trainer/ClientsPage.jsx:20-24`)**
| Modulo | Oggi | Atteso |
|--------|------|--------|
| PT / GYM | rank (`:43-46`, BIA per `complete`/`bia_only` `:37-41`), nome, `LV.` (`:57-66`), categoria (`:70`), barra XP (`:80`) | + età (`calcAge(client.dataNascita)`, già importato `:6`) e data dell'ultimo campionamento (da `client.campionamenti`, nessuna lettura in più); ordinamento "Ultimo test" con `hasPercentileTests` |
| Soccer | come PT con ruolo (`:71`) e badge fascia (`:72-76`) al posto della categoria | come PT |
| Lipedema | iniziale (`:35-36`) e nome, nessun badge (`hasRank`/`hasGamification` false, `modules.config.js:91`) | + età; data ultima valutazione solo dopo la risposta A; nessun valore dei test (C) |

**Voce 8 — rifiniture**
| Proposta | PT / GYM | Soccer | Lipedema |
|----------|----------|--------|----------|
| 3 avviso cambio fascia (funzione pura da data di nascita e `SOCCER_AGE_GROUPS`, `modules.config.js:375`, `getCategoriaFromEta` `:388`) | assente | riga nei 3 mesi prima del cambio fascia, sulla scheda allievo | assente |
| 4 nota "+10 Monete e una sessione in più sulla scheda attiva" in chiudi sessione (oggi solo `+N XP · streak S`, `trainer-calendar/CloseSessionModal.jsx:27-33`) | sì (`hasGamification`) | sì | no (oggi "Presente", `:29`). Il 10 esiste solo lato server (`functions/src/callable/chiudiSessione.js:33` `COINS_PER_SESSION`): costante client nuova = copia speculare da dichiarare in CLAUDE.md, senza toccare `functions/` |
| 5 contatore "N / limite · PIANO" nella testata lista (`getPlanLimits(orgPlan)`, `orgPlan` da `useTrainerState`) | sì; nascosto se `enterprise` (`Infinity`, `config/plans.config.js:8`) | sì, stesso criterio | sì, stesso criterio |
| 11 tab WEARABLE (`client-dashboard/dashboardTabs.js:20`, `capability: 'hasWearable'`; render `ClientDashboard.jsx:504-505`) | nascosta (oggi visibile: `hasWearable` true, `modules.config.js:83`) | nascosta (oggi visibile, `:88`) | già assente (`:93`) |
| STORY-058 (bottoni 44 px, testi stati vuoti, colori di partenza `index.css:34-50`) | tutti i moduli, terminologia del modulo nei testi (`ClientsPage.jsx:243-248`) | idem | idem |
`hasWearable` e la copia server `functions/src/shared/modules.js` restano invariati (decisione 02/12): la tab si nasconde in
`dashboardTabs.js` (es. flag `hidden` con motivo RX-63), con test Vitest su `getVisibleTabIds`.

**Voce 9 — riepilogo campionamento (oggi `src/features/client/CampionamentoView.jsx:66-69` solo INDIETRO/SALVA sotto `lg`,
riepilogo `hidden lg:flex` `:73`)**
| Modulo | Atteso |
|--------|--------|
| PT / GYM / Soccer | barra compatta sotto `lg`: "N di M test compilati" + rank proiettato (stesso `newRankObj` di `RankPreview`, `:74-78`); nessun XP previsto |
| Lipedema | non applicabile: nessun campionamento (`hasPercentileTests` false), le valutazioni hanno i loro form |

**Voce 6 — pannello "Oggi" (STORY-062, decisione B 02/12; tavole Main, MobilePazienti, PtClienti del canvas)**
In cima a `src/features/trainer/ClientsPage.jsx` (oggi nessun pannello; `useTrainerState` `:38`, `useReadonly` `:39`). Una sola
`getTrainerSlots(orgId, oggi, oggi)` (`src/firebase/services/calendar.js:10`, `getDocs`, nessun `onSnapshot`). Titolo "OGGI · N
<sessioni>" con la terminologia del modulo; righe: orario, nome (o gruppo), stato. Nessun appuntamento oggi → pannello assente.
Chiusura riusa `closeSessionUseCase` (come `useCalendar.js:120-140`) e `CloseSessionModal`.
| Modulo | Azione per riga (slot `planned`; `completed`/`skipped` → solo etichetta di stato) | staff_readonly |
|--------|-------------------------------------------------------------------------------|----------------|
| PT / GYM | prima della fine: APRI (scheda del cliente; slot di gruppo → calendario); dopo `endTime`: CHIUDI (`CloseSessionModal`, XP/Monete come nel calendario, `hasGamification` `modules.config.js:81`) | solo APRI |
| Soccer | come PT (`:86`) | solo APRI |
| Lipedema | prima della fine, slot di un solo paziente: VALUTA (scheda sulla tab valutazioni, `hasAssessments` `:91`); dopo `endTime`: CHIUDI ("Presente", nessun XP) | solo APRI |
 Voce 7: tabella per modulo in `docs/BACKLOG.md` → STORY-063 e in ADR-023. Voci 7 e 8 toccano
entrambe `dashboardTabs.js` (via `atleta` e tab WEARABLE con flag `hiddenInUi`): chi arriva secondo aggiorna le liste attese nei test.

## Chiusura sprint

**Stato del repo a fine sprint (CHANGELOG `[2026.12.03]`):** hosting + rules prod = `1088be8` (`main` `6065ae4..1088be8`, CI 47067467974, `deploy.yml` 47067725167 `deploy-prod` ok 08:35 UTC); `functions/` invariate (prod `478a157`, 40 callable `nodejs22`). HEAD `dev` = `6a38e49` (solo docs oltre `1088be8`).

### Completato
- Voci 1-11 DONE; voce 12 PARZIALE (locali cancellati, 10 remoti da cancellare a mano). STORY-061 Lipedema (data ultima valutazione) rinviata al #26.
- 5 commit in `2ef0288..HEAD`, 64 file, +1717/-486: 1 di codice grande (`b0e1da2`, voci 2 e 4-9 insieme), 1 fix QA (`9a5a18b`), 3 docs. `qa:dev` 79/79, review medium: 1 MEDIUM + 3 LOW corretti.

### Non verificato
| Cosa | Motivo |
|------|--------|
| Smoke super_admin post-deploy su `rankex-admin` | login non disponibile alla sessione (secondo rilascio di fila): passo dell'utente |
| Banner RICARICA su build vecchia | nessuna scheda vecchia aperta prima del push (secondo rilascio di fila) |
| Costi Firebase a 24 ore | non controllati |

### Debito emerso
- TD-020 aperto (data campionamenti senza anno). TD-017 RESOLVED, TD-018/019 aperti con decisione scritta. Stati vuoti calendario/BIA non applicati (nessun `EmptyState` nel codice).

### Passa al #26
- Azioni 1-5 sotto; voce 12 (10 remoti); STORY-061 Lipedema; TD-018/019/020.

## Retrospettiva
Dati (`git log --oneline 2ef0288..HEAD`, 03/12/2026): 5 commit, 64 file, 11 voci DONE + 1 PARZIALE, 1 rilascio hosting in prod, 0 bug in BUGS.md (1 difetto UI trovato dalla QA dal vivo e corretto in `9a5a18b`). Non verificato: tempi per voce (i commit di codice sono tutti del 03/12 00:05-00:40, i timestamp non dicono la durata del lavoro).

**Verifica dei 5 action item del #24**
1. Slot futuro autosufficiente in `clientHomeLayout.spec.js`: **raggiunto** (voce 2, 24/24; `qa:dev` 79/79 senza reseed).
2. Riavvio/controllo `deploy.yml`: **raggiunto** (`workflow_dispatch` provato su dev, CLAUDE.md passo 3). Nel rilascio reale `deploy.yml` è partito da sé in 5 s: il riavvio non è stato messo alla prova in prod.
3. Passi dell'utente dichiarati in anticipo: **parziale**. Dichiarati nel CHANGELOG, ma lo smoke super_admin e il banner RICARICA sono di nuovo "non verificati": l'owner c'è, manca chi li esegue prima della chiusura.
4. Voce 1 orgId: **raggiunto** (chiusa come "non fornito, non annotato per scelta").
5. TD-017/018/019: **raggiunto** (TD-017 RESOLVED, gli altri con decisione scritta; il "con test" non era applicabile a un cambio di layout, verificato dal vivo a 360).

**WHAT WENT WELL**
- Sprint largo (12 voci, 3 moduli) chiuso in un giorno con `qa:dev` 79/79 e rilascio senza incidenti. Causa: tabelle ambiente/modulo per voce e ADR-023 prima della voce L; AC con tavole citate.
- La QA dal vivo a 360x640 ha trovato ciò che review e unit test non vedevano (barra campionamento). Causa: regola "QA dal vivo sul nuovo a fine sprint" con misure (y, scrollWidth).
- 3 developer in parallelo sullo stesso working tree senza conflitti, con ordine di voci per area (lista, campionamento, scheda).

**WHAT WENT WRONG / WAS SLOW**
- **Spec nuovo `clientSummaryPanel.spec.js` mai eseguito prima del commit: 5 rossi al primo run** (regex "Torna ai" vs "Torna agli allievi", sticky misurato con la y). ROOT CAUSE: la regola della retro #21 ("eseguire lo spec prima del commit") è in conflitto con il vincolo "qa:dev gira solo contro l'hosting deployato": con il codice non ancora su dev, lo spec non può girare, e la regola è stata aggirata senza un'alternativa scritta. IMPACT: 5 rossi, un giro di correzione e rerun (74/79 -> 79/79); è la seconda retro di fila con lo stesso sintomo (#21, #25). ACTION: azione 1.
- **Barra campionamento mobile in fondo al form invece che fissa.** ROOT CAUSE: l'AC diceva solo "barra compatta" e il developer non ha letto la tavola MobilePtCampionamento del canvas (non accessibile ai developer); trovata solo dalla QA finale. IMPACT: fix post-review (`9a5a18b`), 1 giro in più. ACTION: azione 2.
- **Tavole del canvas non leggibili dai developer** (StatiVuoti/DesignSystem cercata a mano a metà sprint dalla sessione principale). ROOT CAUSE: le story citano tavole per nome ma il developer riceve solo testo. IMPACT: lavoro manuale di estrazione, rischio di AC interpretati. ACTION: azione 2.
- **E2E CI rosso per fuso orario** (`real-flows.spec.js`: runner UTC vs browser Europe/Rome, finestra 23-24 UTC). ROOT CAUSE: lo spec calcolava la data nel fuso del runner. IMPACT: CI rossa, fix `9a5a18b`. Corretto alla radice, nessuna azione.
- **Smoke super_admin e banner RICARICA non fatti per il secondo rilascio di fila.** ROOT CAUSE: la sessione non ha credenziali super_admin e il passo dell'utente non ha una scadenza né un posto dove registrarlo. IMPACT: "Verifica post-deploy" incompleta due volte. ACTION: azione 3.
- **Voce 12 PARZIALE:** `git push origin --delete` bloccato dal classificatore dei permessi nonostante il via libera generico. ROOT CAUSE: il via libera era sulla voce, non sul comando distruttivo esatto. IMPACT: 10 remoti restano. ACTION: azione 4 (a cura dell'utente, comando esatto pronto).

**WHAT CAUSED REWORK / BUGS**
- Review medium: 1 MEDIUM (`bia_only` mostrava "RANK -") + 3 LOW, tutti corretti. ROOT CAUSE del MEDIUM: ramo per profilo cliente non coperto dalla tabella modulo della voce (la tabella ha righe per modulo, non per `profileType`). Il rework di spec (5 rossi, fuso) è descritto sopra.
- Un agente ha toccato un file dell'altro (`ClientsPage.jsx`, una riga) e un lint intermedio ha visto errori di file altrui: rumore, nessun danno. ROOT CAUSE: voci 8 e 5 sullo stesso file, ordine dichiarato ma non imposto. Costo basso: nessuna azione.
- Bug in BUGS.md: 0 nuovi.

**WHAT CAUSED TECHNICAL DEBT**
- TD-020: `campionamenti[].date` salvata senza anno (`functions/src/shared/gamification.js:59`), l'ordinamento "Ultimo test" ricostruisce l'anno con un'euristica. ROOT CAUSE: voce 5 vincolata a "nessun `functions/`" per evitare un deploy functions nello sprint; il costo del vincolo è un'approssimazione oltre i 12 mesi.
- Stati vuoti calendario/BIA non applicati (mancano i punti d'ingresso `EmptyState` nel codice).

**Nota di processo:** un replace della sessione #25 (aggiornamento stati per prefisso di riga `| N |`) aveva scritto gli stati del #25 anche nelle righe 2-9 della tabella del #24; ripristinate in `SPRINT-ARCHIVE.md` da `git show 2ef0288:docs/SPRINT.md` (03/12). Lezione: aggiornare le righe di stato dentro la sezione dello sprint corrente, non per prefisso nell'intero file.

**ACTION ITEM per lo Sprint #26** (max 5; vincoli: deploy su prod solo con via libera uno per passo, comandi prod non concatenati)
1. **Spec nuovi eseguiti prima del commit anche con vincolo "hosting deployato" (sessione principale + developer, ~1 h).** Regola scritta in CLAUDE.md "Regole di efficienza": per ogni spec `qa-dev` nuovo, deploy dev del codice (`deploy:app:dev`, mai in parallelo a `qa:dev`) e run del solo spec con `--grep` PRIMA del commit di codice; nel report del developer: "spec eseguito, N/N". *Fatto quando:* nel #26 ogni spec nuovo ha il suo run verde annotato in SPRINT.md prima del commit, e `qa:dev` completo non ha rossi per errori di spec.
2. **AC visivi con la tavola come allegato leggibile (scrum-master + sessione principale, ~30 min per voce UI).** Ogni voce UI che cita una tavola del canvas riporta nell'AC le misure/posizioni estratte (es. "barra fissa sopra la nav a 360x640, SALVA visibile senza scroll"), non solo il nome della tavola; la sessione principale le estrae prima di passare la voce al developer. *Fatto quando:* nessuna voce UI del #26 passa a READY senza la riga "misure dalla tavola X" e la QA finale non trova difetti di posizione già presenti nell'AC.
3. **Smoke post-deploy con owner e scadenza (utente, ~10 min a rilascio).** Nello script di sessione e in CHANGELOG: smoke super_admin in sola lettura e banner RICARICA (scheda vecchia aperta PRIMA del push) con riga "esito: ___ / data". Se non fatti entro la chiusura sprint, la voce di rilascio resta PARZIALE, non DONE. *Fatto quando:* il prossimo rilascio ha entrambi gli esiti scritti dall'utente, oppure la voce di rilascio è marcata PARZIALE con motivo.
4. **Chiudere la voce 12: 10 remoti (utente, ~2 min).** Lanciare a mano `git push origin --delete feat/dpa-gaps feat/roadmap-ott fix/data-week2 fix/security-p0 fix/ui-week5 fix/week3 fix/week4 fix/week6 perf/avatar-webp feat/backend-functions` (ricontrollando `git branch -r --merged origin/main`). *Fatto quando:* `git branch -r` mostra solo `origin/dev`, `origin/main`, `origin/feature/mobile-app` (+ `feature/lipedema-module` se pubblicato).
5. **TD-020 + data ultima valutazione Lipedema con un solo deploy functions (developer, M, tech-lead per la parte dati).** Aggiungere `ts` al campionamento in `buildCampionamentoUpdate` e il campo "ultima valutazione" scritto da `aggiungiValutazione`/`annullaValutazione`, nello stesso deploy functions (prima dev, poi prod con via libera), con ripiego sull'euristica per i vecchi dati; chiude TD-020 e STORY-061 Lipedema. *Fatto quando:* test Vitest/functions verdi su entrambi i campi, ordinamento "Ultimo test" corretto oltre 12 mesi su un dato di prova in rankex-dev, TD-020 RESOLVED.

---

Sprint #24 e precedenti: `docs/SPRINT-ARCHIVE.md` (#24 spostato il 2026-12-03, contenuto invariato).
