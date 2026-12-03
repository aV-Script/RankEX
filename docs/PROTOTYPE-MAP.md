# Mappa del prototipo — RankEX

Una riga per tavola del canvas (`https://claude.ai/artifact/XxYxNXzRYT7gRLko4HEeuL`, 212 tavole, esclusa `Indice`).
Obiettivo dello sprint #26 in poi: l'app rispecchia il prototipo. Si aggiorna a ogni sprint (stato e nota), non si cancellano righe.

**Stati:** `allineata` (codice come la tavola, o differenza chiusa da una story fatta) · `differisce` (proposta aperta: STORY o proposta di review) ·
`superata dal codice` (ha ragione il codice: tavola già corretta o da aggiornare) · `tavola da correggere` (proposta di correzione del canvas in attesa) · `non vista`.

**Fonti:** review 1 design e stati `4GMo38ECoouHK71CPLPcpd`, 2 Lipedema `WTgVYpedaBdKX8RtPaTn78`, 3 PT/Soccer `BMY6X4owQ6DsNrD5dUr6uS`,
4 cliente e accesso `WjdZYWUujJgGPQHhgGwsmN`, 5 admin `6xbaAGC1DMan82YRkbQvYr` (tutte su claude.ai/artifact/). Le tavole senza nota specifica sono state lette
nella review indicata senza differenze segnalate.

## Misura (03/12/2026, apertura Sprint #26)
| allineata | superata dal codice | tavola da correggere | differisce | non vista | **% allineate o superate** |
|---|---|---|---|---|---|
| 141 | 6 | 4 | 38 | 23 | **71%** (151/212) |

Le "tavola da correggere" contano come allineate per il codice (la differenza è nel canvas).

## Design e stati (27)
| Tavola | Titolo | Stato | Nota |
|---|---|---|---|
| DesignSystem | Sistema di design | allineata | R1 → STORY-052/054/058 (#24-#25) |
| TemiConfronto | Temi a confronto | allineata | R1 → STORY-052 (misure danger/neutral nel test) |
| StatiValutazione | Stati: valutazione Lipedema | superata dal codice | R1/R2: 2MWT 30 m e "Sostituisce" corretti sul canvas 27/11 |
| StatiRuoli | Stati: ruoli e moduli | allineata | R1, nessuna differenza segnalata |
| StatiCampionamento | Stati: campionamento e gamification | allineata | R1, nessuna differenza segnalata |
| StatiVuoti | Stati: pagine vuote e primi passi | differisce | R1: testi stati vuoti di calendario e BIA non applicati (nessun EmptyState) — residuo STORY-058 |
| StatiErrori | Stati: errori e caricamento | allineata | R1, nessuna differenza segnalata |
| Bloccato | Dominio sbagliato | allineata | R1, nessuna differenza segnalata |
| StatoLimitePiano | Stato · Limite del piano | allineata | R1, nessuna differenza segnalata |
| StatoTeamLimite | Stato · Team al limite | allineata | R1, nessuna differenza segnalata |
| StatoSessioneScade | Stato · Sessione in scadenza | allineata | R1 → STORY-056 (#24) |
| ConfermaElimina | Stato · Conferma eliminazione | allineata | R1 → STORY-055 (#24) |
| ConfermaUscita | Stato · Modifiche non salvate | allineata | R1, nessuna differenza segnalata |
| StatoMessaggi | Stato · Messaggi di esito | allineata | R1 → STORY-053 (#24); TD-018 aperto (toast a 76 px anche senza barra) |
| StatoVuoto | Stato · Liste vuote | differisce | R1: come StatiVuoti |
| StatoCaricamento | Stato · Caricamento | allineata | R1, nessuna differenza segnalata |
| StatoErrore | Stato · Errore | allineata | R1, nessuna differenza segnalata |
| MobileStatoLimite | Stato · Limite piano | allineata | R1, nessuna differenza segnalata |
| MobileStatoSessione | Stato · Sessione in scadenza | allineata | R1 → STORY-056 (#24) |
| MobileStatoConferma | Stato · Conferma eliminazione | allineata | R1 → STORY-054/055 (#24) |
| MobileStatoMessaggi | Stato · Messaggi | allineata | R1 → STORY-053 (#24); TD-018 |
| MobileStatoVuoto | Stato · Vuoto | differisce | R1: come StatiVuoti |
| MobileStatoCaricamento | Stato · Caricamento | allineata | R1, nessuna differenza segnalata |
| MobileStatoErrore | Stato · Errore | allineata | R1, nessuna differenza segnalata |
| MobileConfermaUscita | Stato · Modifiche non salvate | allineata | R1, nessuna differenza segnalata |
| MobileStatoTeamLimite | Stato · Team al limite | allineata | R1, nessuna differenza segnalata |
| MobileBloccato | Dominio sbagliato | allineata | R1, nessuna differenza segnalata |

## Lipedema e comuni trainer (72)
| Tavola | Titolo | Stato | Nota |
|---|---|---|---|
| Main | Pazienti | allineata | STORY-061 Lipedema fatta (#26, prod 03/12); pannello Oggi (#25); valori dei test in lista esclusi (decisione C) |
| Paziente | Scheda paziente · Valutazioni | allineata | R2 → STORY-063 (#25) |
| Valutazione | Nuova valutazione · Handgrip | allineata | R2, nessuna differenza segnalata |
| Calendario | Calendario | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| Gruppi | Gruppi | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| Ricorrenze | Ricorrenze | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| Guida | Guida ai test | allineata | R2, nessuna differenza segnalata |
| NuovoPaziente | Nuovo paziente · Informativa | allineata | R2, nessuna differenza segnalata |
| PazienteBia | Scheda paziente · BIA | allineata | R2, nessuna differenza segnalata |
| PazienteAllenamento | Scheda paziente · Allenamento | allineata | R2 → STORY-059 "Esercizi" (#24); tavola ancora con "Allenamento" |
| PazienteNote | Scheda paziente · Note | allineata | R2, nessuna differenza segnalata |
| PazienteMisure | Scheda paziente · Misure | allineata | R2, nessuna differenza segnalata |
| DettaglioValutazione | Dettaglio valutazione | allineata | R2, nessuna differenza segnalata |
| ChiudiAppuntamento | Chiudi appuntamento | allineata | R2; TD-019 (notifica di fine scheda non adattata) |
| MobilePazienti | Pazienti | allineata | STORY-061 Lipedema fatta (#26, prod 03/12) |
| MobilePaziente | Scheda paziente | allineata | R2 → STORY-063 (#25) |
| MobileValutazione | Nuova valutazione | allineata | R2, nessuna differenza segnalata |
| MobileCalendario | Calendario | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileNuovoPaziente | Nuovo paziente | allineata | R2, nessuna differenza segnalata |
| MobileValutazione2MWT | Valutazione 2MWT | superata dal codice | R2: corretta sul canvas 27/11 |
| MobileValutazioneSTS | Valutazione 30s-STS | allineata | R2, nessuna differenza segnalata |
| MobileDettaglioValutazione | Dettaglio valutazione | allineata | R2, nessuna differenza segnalata |
| MobileRegistraInformativa | Registra informativa | allineata | R2, nessuna differenza segnalata |
| MobileBia | Scheda paziente · BIA | allineata | R2, nessuna differenza segnalata |
| MobileAllenamento | Scheda paziente · Allenamento | allineata | R2 → STORY-059 (#24) |
| MobileNote | Scheda paziente · Note | allineata | R2, nessuna differenza segnalata |
| MobileMisure | Scheda paziente · Misure | allineata | R2, nessuna differenza segnalata |
| MobileChiudiAppuntamento | Chiudi appuntamento | allineata | R2; TD-019 |
| MobileGruppi | Gruppi | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileGruppo | Gruppo | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileRicorrenze | Ricorrenze | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileGuida | Guida test | allineata | R2, nessuna differenza segnalata |
| Valutazione2MWT | Nuova valutazione · 2MWT | superata dal codice | R2: corretta sul canvas 27/11 |
| ValutazioneSTS | Nuova valutazione · 30s Sit-to-Stand | allineata | R2, nessuna differenza segnalata |
| RegistraInformativa | Registra informativa | allineata | R2, nessuna differenza segnalata |
| StaffPaziente | Staff · scheda paziente (sola lettura) | allineata | R2, nessuna differenza segnalata |
| MobileStaffPaziente | Staff (sola lettura) | allineata | R2, nessuna differenza segnalata |
| CalendarioGiorno | Calendario · Giorno | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| CalendarioMese | Calendario · Mese | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| NuovoAppuntamento | Nuovo appuntamento | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| NuovaRicorrenza | Nuova ricorrenza | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| NuovoGruppo | Nuovo gruppo | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| GruppoToggle | Aggiunta paziente al gruppo | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| NuovaBia | Nuova misurazione BIA | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| SchedaForm | Nuova scheda allenamento | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| NuovoPaziente1 | Nuovo paziente · Dati anagrafici | allineata | R2, nessuna differenza segnalata |
| NuovoPaziente2 | Nuovo paziente · Contatto | allineata | R2, nessuna differenza segnalata |
| StampaScelta | Stampa · scelta contenuti | superata dal codice | R2: Lipedema stampa diretta delle valutazioni (STORY-040); PT usa la scelta |
| NotificheTrainer | Notifiche del trainer | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileNuovoAppuntamento | Nuovo appuntamento | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileNuovaRicorrenza | Nuova ricorrenza | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileGruppoToggle | Aggiunta al gruppo | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileNuovaBia | Nuova BIA | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileSchedaForm | Nuova scheda | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileNuovoPaziente2 | Nuovo paziente · Contatto | allineata | R2, nessuna differenza segnalata |
| MobileNuovoPaziente3 | Nuovo paziente · Informativa | allineata | R2, nessuna differenza segnalata |
| MobileStampaScelta | Stampa · scelta | superata dal codice | R2: come StampaScelta |
| ValutazioneHHD | Nuova valutazione · HHD quadricipite | allineata | R2, nessuna differenza segnalata |
| ValutazioneOLS | Nuova valutazione · One-Leg Standing | allineata | R2, nessuna differenza segnalata |
| PazienteTrend | Scheda paziente · Storico e trend | allineata | R2 → tab "Storico e trend" (#25) |
| ReportLipedema | PDF paziente Lipedema (A4) | superata dal codice | R2: corretta sul canvas 27/11 |
| MobileValutazioneHHD | Valutazione HHD | allineata | R2, nessuna differenza segnalata |
| MobileValutazioneOLS | Valutazione OLS | allineata | R2, nessuna differenza segnalata |
| MobilePazienteTrend | Storico e trend | allineata | R2 → tab "Storico e trend" (#25) |
| AnnullaValutazione | Annulla valutazione | allineata | R2, nessuna differenza segnalata |
| PazienteSenzaInformativa | Scheda paziente · senza informativa | allineata | R2, nessuna differenza segnalata |
| MembroPazienti | Professionista · Pazienti (senza menu organizzazione) | allineata | STORY-061 Lipedema fatta (#26, prod 03/12) |
| StaffPazienti | Staff · Pazienti (sola lettura) | differisce | R2 → STORY-061 Lipedema (voce b #26), senza valori dei test |
| MobileAnnullaValutazione | Annulla valutazione | allineata | R2, nessuna differenza segnalata |
| MobileStaffPazienti | Staff · Pazienti | allineata | STORY-061 Lipedema fatta (#26, prod 03/12) |
| MobileCalendarioMese | Calendario · Mese | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |
| MobileNuovoGruppo | Nuovo gruppo | non vista | comuni trainer (calendario, gruppi, ricorrenze, form): la review 2 dichiara 51 tavole senza elencarle, questa non risulta citata |

## PT e Soccer (62)
| Tavola | Titolo | Stato | Nota |
|---|---|---|---|
| PtClienti | PT · Clienti | allineata | R3 → STORY-061 PT/Soccer, 062, 058 (#25); anno della data con TD-020 (voce b #26) |
| PtCliente | PT · Scheda cliente · Atleta | allineata | R3 → STORY-063 (#25) |
| PtClienteTest | PT · Scheda cliente · Test | allineata | R3, nessuna differenza segnalata |
| PtCampionamento | PT · Nuovo campionamento | allineata | R3 → STORY-064 (#25); XP previsti esclusi per decisione 02/12 |
| PtClienteObiettivi | PT · Scheda cliente · Obiettivi | allineata | R3, nessuna differenza segnalata |
| PtClienteAttivita | PT · Scheda cliente · Attività | allineata | R3, nessuna differenza segnalata |
| PtClienteTrofei | PT · Scheda cliente · Trofei | allineata | R3, nessuna differenza segnalata |
| PtNuovoClienteProfilo | PT · Nuovo cliente · Profilo | allineata | R3, nessuna differenza segnalata |
| PtNuovoCliente | PT · Nuovo cliente · Categoria | allineata | R3, nessuna differenza segnalata |
| PtNuovoClienteAccount | PT · Nuovo cliente · Account | allineata | R3, nessuna differenza segnalata |
| PtGruppoClassifica | PT · Gruppo · Classifica | allineata | R3, nessuna differenza segnalata |
| PtGruppoAnalisi | PT · Gruppo · Analisi | allineata | R3, nessuna differenza segnalata |
| PtGruppoConfronto | PT · Gruppo · Confronto | allineata | R3, nessuna differenza segnalata |
| CalendarioPt | PT · Calendario settimana | allineata | R3 proposta 7: "+ SESSIONE" corretto sul canvas 02/12 |
| ChiudiSessionePt | PT · Chiudi sessione (con XP) | allineata | R3 → STORY-058 proposta 4 (#25) |
| SoccerAllievi | Soccer · Allievi | allineata | R3 → #25; TD-020 in voce b |
| SoccerAllievo | Soccer · Scheda allievo | allineata | R3 → STORY-063, avviso fascia (#25); tab BIA tolta dal canvas 02/12 |
| SoccerCampionamento | Soccer · Nuovo campionamento | tavola da correggere | R3 proposta 9: valori corretti sul canvas 02/12 |
| SoccerNuovoAllievo | Soccer · Nuovo allievo · Ruolo | allineata | R3, nessuna differenza segnalata |
| SoccerSquadra | Soccer · Squadra · Classifica | allineata | R3, nessuna differenza segnalata |
| MobilePtClienti | PT · Clienti | allineata | R3 → #25; TD-020 in voce b |
| MobilePtCliente | PT · Scheda cliente | allineata | R3 → STORY-063 (#25) |
| MobilePtClienteTest | PT · Test cliente | allineata | R3, nessuna differenza segnalata |
| MobilePtClienteObiettivi | PT · Obiettivi cliente | allineata | R3, nessuna differenza segnalata |
| MobilePtClienteTrofei | PT · Trofei cliente | allineata | R3, nessuna differenza segnalata |
| MobilePtCampionamento | PT · Campionamento | allineata | R3 → STORY-064 (#25) |
| MobilePtGruppo | PT · Gruppo | allineata | R3, nessuna differenza segnalata |
| MobilePtNuovoCliente | PT · Nuovo cliente | allineata | R3, nessuna differenza segnalata |
| MobileNotificheTrainer | Notifiche trainer | allineata | R3, nessuna differenza segnalata |
| MobileSoccerAllievi | Soccer · Allievi | allineata | R3 → #25; TD-020 in voce b |
| MobileSoccerAllievo | Soccer · Scheda allievo | allineata | R3 → STORY-063 (#25) |
| ReportCliente | Report atleta PT (A4) | allineata | R3, nessuna differenza segnalata |
| ReportGruppo | Report gruppo PT (A4) | allineata | R3, nessuna differenza segnalata |
| PtClienteBia | PT · Scheda cliente · BIA | allineata | R3, nessuna differenza segnalata |
| PtClienteAllenamento | PT · Scheda cliente · Allenamento | allineata | R3 proposta 8: esercizi corretti sul canvas 02/12 |
| PtClienteNote | PT · Scheda cliente · Note | allineata | R3, nessuna differenza segnalata |
| PtClienteMisure | PT · Scheda cliente · Misure | allineata | R3, nessuna differenza segnalata |
| PtNuovaBia | PT · Nuova misurazione BIA | allineata | R3, nessuna differenza segnalata |
| PtSchedaForm | PT · Nuova scheda | allineata | R3, nessuna differenza segnalata |
| PtProfilo | PT · Profilo | allineata | R3, nessuna differenza segnalata |
| PtGruppoGestione | PT · Gruppi · Gestione | allineata | R3, nessuna differenza segnalata |
| PtRicorrenze | PT · Ricorrenze | allineata | R3, nessuna differenza segnalata |
| GuidaPt | PT e Soccer · Guida test | allineata | R3, nessuna differenza segnalata |
| PtNuovoClienteAnagrafica | PT · Nuovo cliente · Dati anagrafici | allineata | R3, nessuna differenza segnalata |
| SoccerNuovoAllievoAnagrafica | Soccer · Nuovo allievo · Dati anagrafici | allineata | R3, nessuna differenza segnalata |
| SoccerNuovoAllievoAccount | Soccer · Nuovo allievo · Account | allineata | R3, nessuna differenza segnalata |
| UpgradeProfilo | PT · Aggiorna profilo a Completo | allineata | R3, nessuna differenza segnalata |
| MobileGuidaPt | PT · Guida test | allineata | R3, nessuna differenza segnalata |
| MobilePtNuovoClienteAnagrafica | PT · Nuovo cliente · Dati | allineata | R3, nessuna differenza segnalata |
| MobilePtNuovoClienteProfilo | PT · Nuovo cliente · Profilo | allineata | R3, nessuna differenza segnalata |
| MobilePtNuovoClienteAccount | PT · Nuovo cliente · Account | allineata | R3, nessuna differenza segnalata |
| MobilePtClienteAttivita | PT · Attività cliente | allineata | R3, nessuna differenza segnalata |
| MobilePtGruppoAnalisi | PT · Gruppo · Analisi | allineata | R3, nessuna differenza segnalata |
| MobilePtGruppoConfronto | PT · Gruppo · Confronto | allineata | R3, nessuna differenza segnalata |
| MobileChiudiSessionePt | PT · Chiudi sessione | allineata | R3 → STORY-058 proposta 4 (#25) |
| MobileSoccerCampionamento | Soccer · Campionamento | allineata | R3 → STORY-064 (#25) |
| MobileSoccerNuovoAllievo | Soccer · Nuovo allievo | allineata | R3, nessuna differenza segnalata |
| MobileSoccerSquadra | Soccer · Squadra | allineata | R3, nessuna differenza segnalata |
| MobilePtClienteBia | PT · BIA cliente | allineata | R3, nessuna differenza segnalata |
| MobilePtClienteAllenamento | PT · Allenamento cliente | allineata | R3 proposta 8: corretta sul canvas 02/12 |
| MobilePtClienteNote | PT · Note cliente | allineata | R3, nessuna differenza segnalata |
| MobilePtClienteMisure | PT · Misure cliente | allineata | R3, nessuna differenza segnalata |

## Cliente finale (18)
| Tavola | Titolo | Stato | Nota |
|---|---|---|---|
| ClienteHub | Cliente · Home | differisce | R4 proposta 5 (dati sotto le voci) |
| ClienteTest | Cliente · Test | differisce | R4 proposta 1 (test a righe, obiettivi, come si calcola) |
| ClienteTrofei | Cliente · Trofei | differisce | R4 proposta 3 (avatar in Trofei) |
| ClienteCalendario | Cliente · Calendario | differisce | R4 proposta 6 (storico con XP e Monete) |
| ClienteScheda | Cliente · Scheda | allineata | R4 |
| ClienteProfilo | Cliente · Profilo | differisce | R4 proposte 2 (cambia password) e 9 (tavola: Attività, Scarica dati) |
| ClienteNotifiche | Cliente · Notifiche | allineata | R4 |
| MobileClienteHub | Cliente · Home | differisce | R4 proposte 4 (barra mobile) e 5 |
| MobileClienteTest | Cliente · Test | differisce | R4 proposta 1 |
| MobileClienteTrofei | Cliente · Trofei | differisce | R4 proposta 3 |
| MobileClienteScheda | Cliente · Scheda | differisce | R4 proposta 4 (SCHEDA nella barra) |
| MobileClienteProfilo | Cliente · Profilo | differisce | R4 proposte 2, 4, 9 |
| MobileClienteCalendario | Cliente · Calendario | differisce | R4 proposte 4 e 6 |
| MobileClienteNotifiche | Cliente · Notifiche | differisce | R4 proposta 4 |
| ClienteTema | Cliente · Tema e badge in evidenza | tavola da correggere | R4 proposta 10 (vetrina in Trofei) |
| MobileClienteTema | Cliente · Tema | tavola da correggere | R4 proposta 10 |
| ClienteAcquistaAvatar | Cliente · Acquista avatar | allineata | R4 (STORY-045) |
| MobileClienteAcquista | Cliente · Acquista avatar | allineata | R4 (STORY-045) |

## Accesso (6)
| Tavola | Titolo | Stato | Nota |
|---|---|---|---|
| Login | Accesso | differisce | R4 proposte 7 (link informativa) e 8 (testi) |
| LoginReset | Recupera password | differisce | R4 proposta 8 |
| CambioPassword | Primo accesso · nuova password | differisce | R4 proposta 8 ("SALVA E ENTRA") |
| MobileLogin | Accesso | differisce | R4 proposta 8 |
| MobileLoginReset | Recupera password | differisce | R4 proposta 8 |
| MobileCambioPassword | Primo accesso | differisce | R4 proposta 8 |

## Admin org e menu (11)
| Tavola | Titolo | Stato | Nota |
|---|---|---|---|
| Profilo | Profilo | allineata | R5 |
| Team | Team | differisce | R5 proposte 1 e 4 |
| Impostazioni | Impostazioni organizzazione | differisce | R5 proposte 1 e 6 |
| OrgDashboard | Organizzazione · panoramica | differisce | R5 proposte 1 (non raggiungibile dalla nav) e 2 (KPI) |
| MobileMenu | Altro | differisce | R5 proposta 1 (menu ALTRO, STORY-057) |
| MobileProfilo | Profilo | allineata | R5 |
| MobileOrg | Organizzazione | differisce | R5 proposte 1 e 2 |
| MobileTeam | Team | differisce | R5 proposte 1 e 4 |
| MobileImpostazioni | Impostazioni | differisce | R5 proposte 1 e 6 |
| MobileTeamNuovoMembro | Team · Nuovo membro | allineata | R5 |
| MobileMembroMenu | Professionista · Altro | differisce | R5 proposta 1 |

## Super admin (16)
| Tavola | Titolo | Stato | Nota |
|---|---|---|---|
| AdminDashboard | Admin · Dashboard | tavola da correggere | R5 proposte 7 e 9 (stati in italiano, solo anteprima ricalcolo) |
| AdminOrgs | Admin · Organizzazioni | differisce | R5 proposte 3, 7, 8 |
| AdminOrgDetail | Admin · Dettaglio organizzazione | differisce | R5 proposte 5 e 8 (stato sospesa da togliere) |
| AdminNuovaOrg | Admin · Nuova organizzazione | allineata | R5 |
| AdminRunbook | Admin · Runbook QA | differisce | R5 proposta 7 (PASSA/FALLISCE/SALTA) |
| AdminProfilo | Admin · Profilo | allineata | R5 |
| MobileAdminDashboard | Admin · Dashboard | allineata | R5 |
| MobileAdminOrgs | Admin · Organizzazioni | differisce | R5 proposta 3 |
| MobileAdminOrgDetail | Admin · Dettaglio org | differisce | R5 proposte 5 e 8 |
| MobileAdminRunbook | Admin · Runbook | differisce | R5 proposta 7 |
| MobileAdminProfilo | Admin · Profilo | allineata | R5 |
| AdminAggiungiMembro | Admin · Aggiungi membro a un'organizzazione | allineata | R5 |
| AdminEliminaOrg | Admin · Eliminazione organizzazione | differisce | R5 proposta 5 (backup 7 giorni, promemoria esportazione) |
| MobileAdminNuovaOrg | Admin · Nuova organizzazione | allineata | R5 |
| MobileAdminAggiungiMembro | Admin · Aggiungi membro | allineata | R5 |
| MobileAdminEliminaOrg | Admin · Elimina organizzazione | differisce | R5 proposta 5 |
