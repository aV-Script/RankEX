# Sprint — RankEX

Gestito dallo Scrum Master. Un solo sprint attivo alla volta. Qui stanno lo sprint corrente e l'ultimo chiuso con la sua retro;
gli sprint più vecchi sono in `docs/SPRINT-ARCHIVE.md` (non vanno cancellati: serve alla Retrospective).

---

## Sprint corrente

# SPRINT #25 — Interfaccia, seconda ondata (liste, scheda cliente, rifiniture) — aperto il 2026-12-02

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
| 11 | Rilascio `dev → main` (solo hosting; functions solo se la voce 5 le tocca), CHANGELOG, smoke | - | sessione principale + utente | - | DONE (03/12): `main` `6065ae4..1088be8`, CI 47067467974, `deploy.yml` 47067725167 `deploy-prod` ok 08:35 UTC, `version.json` 1796286891522 su entrambi i siti. Smoke super_admin e banner RICARICA: passi dell'utente (esito in CHANGELOG `[2026.12.03]`) |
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

---

## Sprint chiuso (storico)

# SPRINT #24 — Interfaccia, prima ondata (design e stati, Lipedema) — aperto il 2026-11-27, chiuso il 2026-12-02 (goal raggiunto, in prod; voce 1 PARZIALE, smoke autenticato e banner RICARICA non verificati)

**Goal:** i componenti comuni seguono le tavole della review 1 (contrasto di neutral e danger, toast, modal dal basso su mobile,
eliminazione con conferma del nome, sessione con conto alla rovescia), il modulo Lipedema non mostra più "Allenamento",
"Trainer" o "Clienti", `index.html` non resta in cache dopo un deploy, e il segnale dei test torna pulito (BUG-042 e
`lipedema.spec.js:103`). Se QA e pre-flight sono verdi, rilascio `dev → main` (solo hosting, con via libera).

**Fonti:** review 1 `https://claude.ai/artifact/4GMo38ECoouHK71CPLPcpd`, review 2
`https://claude.ai/artifact/WTgVYpedaBdKX8RtPaTn78`; story in `docs/BACKLOG.md` → EPIC-012. Decisione: lo sprint tocca solo
le aree già passate in review (design/stati e Lipedema). Le proposte della review 2 (STORY-061…063) e le BASSA della review 1
(STORY-058) non entrano: sono da decidere.

**Branch:** `feature/lipedema-module`, HEAD = `origin/dev` = `93669ec` all'apertura (`git rev-parse` 27/11), più i docs di
questa sessione (non ancora committati). Prod: hosting + rules `924734d`, functions `478a157` (codice `fb08a28`), 40 callable
`nodejs22`. Non tracciati `lipidemia/`, `mobile-app/`.

**Vincoli:** nessuna modifica a `firestore.rules` né a `functions/`; ogni passo su prod con via libera, un comando per chiamata;
dati Lipedema: nessun nome di paziente o dato dell'org reale in docs, commit o spec.

## Voci dello sprint
| # | ID | Taglia | Chi | Review | Stato |
|---|----|--------|-----|--------|-------|
| 1 | Retro #23 AI 4: ADR in `docs/DECISIONS.md` sullo sblocco Lipedema senza DPA (rischio accettato 27/11) + orgId dell'org reale in CHANGELOG `[2026.11.27.2]` | S | sessione principale | - | PARZIALE: ADR-022 `279951e`; orgId non fornito al 02/12 → passa al #25 |
| 2 | Retro #23 AI 5: regola in `.claude/agents/scrum-master.md` (voci con Chi = utente: chiedere "fatto fuori sessione?" prima della chiusura) | S | sessione principale | - | DONE (da committare): slot +2 gg creato dal setup in qa-pt/qa-soccer (`e2e/qa-dev/cleanup.js` `createUpcomingSlots`, marker `E2E-slot-<runId>`), errore chiaro se fallisce; `clientHomeLayout.spec.js` 24/24 sull'hosting dev. La notifica non letta resta dal seed |
| 3 | STORY-060 no-cache `index.html` (`firebase.json`), provato su rankex-dev con `curl -I` | S | sessione principale | controllo AC | IN CORSO: `workflow_dispatch` + step "Verifica CI verde" in `deploy.yml`, CLAUDE.md passo 2-3 aggiornati; prova su dev dopo il push |
| 4 | STORY-052 contrasto neutral/danger + STORY-054 modal dal basso (stesso file `ui/index.jsx`) | S+S | developer | /code-review medium | DONE (da committare): `DeleteDialog` dentro `Modal` (TD-017 RESOLVED), decisioni scritte sotto TD-018/019; non visto dal vivo |
| 5 | STORY-053 toast + STORY-056 sessione in scadenza | S+S | developer | /code-review medium | DONE PT/Soccer (da committare): età in tutti i moduli, "Ultimo test" e ordinamento con `hasPercentileTests`; data senza anno → TD-020. Lipedema: solo età (A) |
| 6 | STORY-055 eliminazione con conferma del nome | S | developer | /code-review high (cancellazione dati) | DONE (da committare): `TodayPanel.jsx` + `utils/todaySlots.js` (test), VALUTA apre la tab valutazioni (`initialTab`) |
| 7 | STORY-059 terminologia Lipedema residua | S | developer | /code-review medium | DONE (da committare): 063a+063b, TP-096 nuovo nel runbook, `clientSummaryPanel.spec.js` nuovo, `lipedema*.spec.js` aggiornati (da eseguire dopo deploy dev). `roles.spec.js:101-112` non toccato: è il dettaglio gruppo, riferimento di ADR-023 errato |
| 8 | Retro #23 AI 2: BUG-042, `e2e/qa-dev/tests/lipedema.spec.js:103` instabile, login lento nel global setup di `qa:dev` | S | developer | controllo AC + test verdi | DONE (da committare): 3, 4 (`COINS_PER_SESSION` + test di parità), 5, 11; STORY-058: bottoni 44 px, stati vuoti dalla tavola StatiVuoti (calendario e BIA vuoti: nessun EmptyState nel codice), colori di partenza = tema `rankex` |
| 9 | QA dal vivo sul nuovo (1366 e 360×640) su rankex-dev, `qa:dev` completo dopo l'ultimo deploy dev | - | sessione principale | - | DONE (da committare): barra sotto `lg` con test compilati e rank proiettato, `countFilledTests` testato |
| 10 | Rilascio `dev → main` (solo hosting), CHANGELOG, smoke sola lettura | - | sessione principale | - | DONE (02/12): main `924734d..6065ae4`, CI 46931513192 verde ma `deploy.yml` non partito (evento perso, errori API GitHub 17:11-17:19 UTC) → rerun CI (attempt 2, via libera) → `deploy.yml` 46986476129 `deploy-prod` ok 22:35:57 UTC. HTTP: `version.json` 1796250942129 su entrambi i siti, `index.html` `no-cache`, `/assets/*.js` `immutable`, XFO. Smoke super_admin non fatto (login non disponibile alla sessione: a cura dell'utente); banner RICARICA non verificato (nessuna scheda vecchia aperta) |

Ordine: 1-3 subito (docs e config), poi 4 → 5 → 6 → 7 con un agente `developer` per voce, 8 in parallelo; 9 solo dopo l'ultimo
deploy dev, mai in parallelo a un deploy; 10 con via libera.

## Tabella ambiente/modulo — voce 3 (STORY-060)
| Caso | dev | UAT | prod |
|------|-----|-----|------|
| `index.html` e route riscritte (`firebase.json:24` e `:46`, rewrite `**` → `/index.html`; regola `**` `:31-39` e `:53-60` senza `Cache-Control`) | oggi default hosting `max-age=3600` (visto il 27/11) → dopo `no-cache`, da provare con `curl -I` su rankex-app-dev e rankex-admin-dev | nessun deploy UAT nel repo: non verificato | come dev, dopo il merge su `main` (`deploy.yml` → `deploy-prod`) |
| Asset con hash (`firebase.json:27-28`, `:49-50`) | `public,max-age=31536000,immutable`: invariato | non verificato | invariato |
| Moduli | nessuna differenza: header di hosting, uguali per PT/GYM/Soccer/Lipedema | - | - |

## Tabella ambiente/modulo — voce 6 (STORY-055)
| Modulo | Cosa elenca il dialog (capability da `config/modules.config.js:82-92`) | dev / prod |
|--------|-------------------------------------------------------------------|------------|
| PT / GYM (`personal_training`) | account (`hasClientLogin`), campionamenti (`hasPercentileTests`), BIA, note, obiettivi | uguale: nessun flag d'ambiente in `DeleteDialog.jsx:31-47` |
| Soccer | account, campionamenti, note, obiettivi (niente BIA) | uguale |
| Lipedema | valutazioni (`hasAssessments`), BIA, note; niente account né obiettivi; "paziente" da `terminology.client` (`ClientDashboard.jsx:528`) | uguale |
| Legacy `moduleType` null | mappato a PT nei punti di ingresso (`TrainerView`), come PT | uguale |
Flag riletti in `modules.config.js:80-93` all'apertura (27/11); il developer li riconferma prima di implementare.

## Tabella ambiente/modulo — voce 7 (STORY-059)
| Caso | PT / GYM / Soccer | Lipedema | dev / prod |
|------|-------------------|----------|------------|
| Tab scheda (`client-dashboard/ClientDashboardHeader.jsx:15` label fissa "Allenamento", `dashboardTabs.js:14`) | "Allenamento" invariato | parola decisa dall'utente | uguale, nessun flag d'ambiente |
| Barre utilizzo dettaglio org (`admin/admin-pages/OrgDetailView.jsx:254,261`) | PT "Trainer/Clienti", GYM e Soccer dalla loro terminologia | "Professionisti/Pazienti" | uguale |
| "Creato il" (`OrgDetailView.jsx:229`) | stesso fix per tutti i moduli | idem | uguale |

## Chiusura sprint

**Stato del repo a fine sprint (CHANGELOG `[2026.12.02]`, sezione "Esito del rilascio"):** hosting prod = `6065ae4` (main `924734d..6065ae4`, `deploy-prod` 46986476129 ok 22:35:57 UTC dopo rerun della CI 46931513192); rules, indici e `functions/` invariati (functions prod `478a157`, 40 callable `nodejs22`).

### Completato
- Voci 2-10 DONE; voce 1 PARZIALE (ADR-022 fatta, orgId dell'org Lipedema reale non fornito: passa al #25).
- 5 commit nel range `93669ec..6065ae4`: 2 di codice/config (`279951e` no-cache, `2196aa0` UI), 3 docs. `qa:dev` 69/69 dopo reseed; E2E CI verde.

### Non verificato
| Cosa | Motivo |
|------|--------|
| Smoke super_admin post-deploy su `rankex-admin` | la sessione non ha credenziali: passo dell'utente |
| Banner RICARICA su build vecchia | nessuna scheda aperta sulla build precedente |
| Posizione toast a 360 e dialog sessione in scadenza | misurati solo parzialmente (voce 9) |
| Costi Firebase a 24 ore | non controllati |

### Debito emerso
- TD-017/018/019 aperti (residui non bloccanti, `docs/TECH-DEBT.md`); TD-020 deliberatamente non aperto (dialog modale). Testo server `functions/src/shared/terminology.js:46` non toccato (vincolo: niente `functions/`).

### Passa al #25
- Azioni 1-5 sotto; voce 1 (orgId); TD-017/018/019.

## Retrospettiva
Dati (`git log --oneline 93669ec..6065ae4`, 02/12/2026): 5 commit (2 codice, 3 docs), 9 voci su 10 DONE + 1 PARZIALE, 1 rilascio hosting in prod. Non verificato: tempi per voce.

**Verifica dei 5 action item del #23**
1. `no-cache` su `index.html`: **raggiunto** (`279951e`, `curl -I` su dev e in prod: `no-cache` su `index.html`, `immutable` su `/assets/*.js`).
2. Segnale test pulito (BUG-042, `lipedema.spec.js:103`, login): **raggiunto** (`2196aa0`, E2E CI verde, `lipedema.spec.js` 7/7). `qa:dev` NON al primo tentativo: 45/69 per altro motivo (vedi sotto).
3. Superficie scheda Lipedema: **raggiunto** nella forma di voce 7 (terminologia, tab "Esercizi"); resta il testo server (`terminology.js:46`, non visibile).
4. ADR sblocco senza DPA + orgId: **parziale** (ADR-022 fatta, orgId non fornito).
5. Stato delle voci utente: **raggiunto** (regola in `scrum-master.md`, non tracciato); la voce 1 resta però aperta per un dato che manca.

**WHAT WENT WELL**
- Superficie UI chiusa in un solo commit (`2196aa0`) con contrasti misurati (4,83:1 e 7,2:1 in 7 temi) e QA dal vivo a 360/1366. Causa: regola "effetto visivo = una misura" (#21) e tabelle ambiente/modulo per voce.
- Stato di prod sempre sicuro durante l'incidente di rilascio: solo hosting, functions e rules invariate, client vecchio compatibile. Causa: regola "si rilascia il layer compatibile" in CLAUDE.md.

**WHAT WENT WRONG / WAS SLOW**
- **`qa:dev` 45/69 al primo run.** ROOT CAUSE: `clientHomeLayout.spec.js` richiede uno slot FUTURO creato solo da `npm run qa:dev:seed` (data fissa del 27/11, scaduta il 02/12): precondizione temporale non autosufficiente, il fallimento non dice "seed scaduto". IMPACT: 24 rossi falsi, un giro di reseed + rerun. ACTION: azione 1.
- **`deploy.yml` non partito dopo CI verde, scoperto dopo ~5h30.** ROOT CAUSE: il trigger `workflow_run` ha perso l'evento (errori API GitHub 17:11-17:19 UTC) e il controllo del passo 3 di "Rilascio in produzione" non era continuo: il polling è stato interrotto dagli stessi errori di rete e nessuno l'ha ripreso con un timeout. `deploy.yml` non ha un avvio manuale. IMPACT: prod ferma a `924734d` ~5h30 (stato sicuro), finestra A prolungata; sbloccato con `gh run rerun`. ACTION: azione 2.
- **Passi del rilascio non eseguibili dalla sessione scoperti a rilascio fatto** (smoke autenticato, banner RICARICA). ROOT CAUSE: il CHANGELOG non dichiara in anticipo quali passi sono dell'utente. IMPACT: "Verifica post-deploy" incompleta senza una decisione esplicita. ACTION: azione 3.
- **Voce 1 PARZIALE per due sprint di fila.** ROOT CAUSE: dipende da un dato (orgId) che solo l'utente ha, e non c'è una scadenza né un ripiego. IMPACT: ADR-022 senza il riferimento all'org reale. ACTION: azione 4.

**WHAT CAUSED REWORK / BUGS**
- Nessun bug nuovo in BUGS.md nello sprint. L'unico rework è il reseed del seed QA (azione 1).

**WHAT CREATED TECHNICAL DEBT**
- TD-017/018/019 aperti (residui non bloccanti). TD-020 non aperto per scelta (dialog modale).

**ACTION ITEM per lo Sprint #25** (max 5; vincoli: deploy su prod solo con via libera uno per passo, comandi prod non concatenati)
1. **Precondizione slot futuro autosufficiente in `clientHomeLayout.spec.js` (developer, ~1 h, review controllo AC).** Il global setup (o `beforeAll` dello spec) crea con Admin SDK uno slot a data relativa (domani) marcato `E2E-slot-<runId>` e lo cancella nel teardown; se manca, lo spec fallisce con "slot futuro assente: lanciare qa:dev:seed". *Fatto quando:* `qa:dev` 69/69 senza lanciare `qa:dev:seed` con il seed più vecchio di 7 giorni.
2. **Riavvio e controllo attivo di `deploy.yml` (sessione principale, ~1 h).** Aggiungere `workflow_dispatch` a `deploy.yml` (job filtrati per branch scelto, non per `head_branch` della run), oppure documentare `gh run rerun <id CI>` in CLAUDE.md → "Rilascio in produzione" passo 3; più un controllo con timeout: dopo la CI verde, `gh run list --workflow deploy.yml` entro 10 min, altrimenti riavvio. Il polling interrotto da errori di rete va ripreso, non dato per fatto. *Fatto quando:* la procedura è in CLAUDE.md (e/o `workflow_dispatch` presente e provato su `dev`/rankex-dev) con il timeout scritto.
3. **Passi dell'utente dichiarati in anticipo (sessione principale, ~15 min).** Nello script di sessione e nella voce CHANGELOG "in rilascio": elenco esplicito "a cura dell'utente" per smoke super_admin e banner RICARICA (con scheda vecchia aperta prima del deploy), con casella di esito. *Fatto quando:* il prossimo rilascio ha quell'elenco prima del push e nessun passo resta "non verificato" senza owner.
4. **Voce 1: orgId reale o chiusura (utente, ~5 min).** L'utente fornisce l'orgId per CHANGELOG `[2026.11.27.2]`, oppure si scrive "non fornito, non annotato per scelta" e la voce è chiusa. Prima voce del #25 con scadenza a inizio sprint. *Fatto quando:* `grep` dell'orgId in CHANGELOG o dichiarazione di chiusura.
5. **TD-017/018/019: valutare e chiudere il più economico (developer, ~2 h).** Scegliere in apertura quello con più impatto utente tra i tre; gli altri restano aperti con motivo. *Fatto quando:* almeno uno FIXED con test, gli altri con decisione scritta in TECH-DEBT.md.

---

Sprint #23 e precedenti: `docs/SPRINT-ARCHIVE.md` (#23 spostato il 2026-12-02, contenuto invariato).
