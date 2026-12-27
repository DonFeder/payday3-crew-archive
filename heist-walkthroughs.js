'use strict';

// Frasi originali per gli obiettivi di gioco. I riferimenti riguardano la versione indicata.
const pdNotes=(version)=>'https://www.paydaythegame.com/news/payday3/2026/'+version+'/';
const pdWalk=(source,paths,sourceLabel)=>({source,sourceLabel,paths:paths.map(([mode,goal,...steps])=>({mode,goal,steps}))});
const pdCommunity='https://steamcommunity.com/sharedfiles/filedetails/?id=3049273542';

Object.assign(heistWalkthroughs, {
 'cook-off':pdWalk(pdNotes('08/update-3-8'),[
  ['Solo Loud','Versione rifatta dalla 3.8: non c’è più il vecchio limite massimo di 19 borse.',
   ['Casa · Individua la postazione','Raggiungi la postazione indicata e controlla dove sono le scorte evidenziate in questa partita. Non contare sullo stesso punto delle guide precedenti.'],
   ['Postazione · Segui la richiesta di Shade','Prima di interagire, aspetta che il gioco confermi il prossimo oggetto. Una battuta non ancora confermata non è un via libera.'],
   ['Bottino · Scegli quando imbustare','Se punti alla qualità alta, aspetta che l’indicatore della partita lo mostri. Se vuoi solo finire, controlla prima il minimo richiesto.'],
   ['Fuga · Leggi il contatore di consegna','Porta le borse al furgone quando l’HUD lo segnala come disponibile. Puoi ripartire quando il gioco conferma il minimo, oppure restare per altre borse.']]
 ]),
 'no-rest':pdWalk(pdNotes('11/update-3-11'),[
  ['Stealth','Il cancello e il caveau sono due obiettivi diversi: il colore apre il primo, il PIN il secondo.',
   ['Locali di servizio · Alimentazione','Cerca sulle guardie le tessere per accedere ai locali riservati. Trova il quadro del cancello e togli l’alimentazione.'],
   ['Sicurezza · Leggi il colore','Nel locale di sicurezza usa il terminale per leggere il simbolo o il colore del cavo. Torna al cancello e aziona l’interruttore corrispondente.'],
   ['Caveau · Scanner e PIN','Porta il direttore allo scanner quando richiesto; controlla sul PC la lista di codici. Confrontala con le cifre evidenziate al tastierino, poi prova il PIN compatibile.'],
   ['Contanti · Evita le macchie','Appena apri le teche, metti in sicurezza i pacchi prima che scattino i dispositivi anti-macchia. Porta le borse alla fuga attiva.']],
  ['Loud','Per il caveau, segui la via dal piano superiore.',
   ['Piano superiore · Prepara il varco','Recupera e piazza la termite nel punto segnato sopra il caveau. Il punto da aprire è il pavimento, non il tastierino.'],
   ['Varco · Sorveglia il processo','Aggiungi le sacche richieste e, se si attivano gli irrigatori, usa il comando che li ferma.'],
   ['Caveau · Preleva il minimo','Scendi dal varco appena si apre e dai precedenza al denaro pulito.'],
   ['Estrazione · Libera la fuga','Con il furgone, abbassa i dissuasori quando richiesto. Nelle difficoltà alte può arrivare l’elicottero sul tetto: segui quindi la consegna indicata.']]
 ]),
 'road-rage':pdWalk(pdNotes('10/update-3-10'),[
  ['Solo Loud','Preparare il percorso prima della scorta evita di dover lasciare l’autoblindo a metà.',
   ['Ponte · Piazza l’EMP','Prendi il dispositivo e attivalo sul punto del cantiere segnato dall’obiettivo.'],
   ['Cantiere · Prepara la rampa','Controlla la strada dell’autoblindo e risolvi gli ostacoli indicati, compreso il muletto se richiesto.'],
   ['Autoblindo · Avvia la scorta','Quando il mezzo si ferma, installa il dispositivo di controllo e completa l’hack. Resta nell’area di scorta mentre il mezzo avanza verso la rampa.'],
   ['Rampa · Apri il carico','Usa il trapano quando segnalato. Apri i vani interni e dai precedenza al carico richiesto rispetto al contante extra.'],
   ['Fuga · Segnale e consegna','Attiva il segnale di recupero e consegna le borse al punto evidenziato.']]
 ]),
 'dirty-ice':pdWalk(pdNotes('09/update-3-9'),[
  ['Stealth','Se vuoi solo completare il colpo, la pulizia dei gioielli e il raro del caveau sono extra.',
   ['Retro · Trova il PIN','Leggi gli indizi nelle aree del personale. La partita può rimandarti a un documento oppure a un riferimento come la targa nella gioielleria.'],
   ['Seminterrato · Disattiva le protezioni','Entra con il PIN e individua il comando delle protezioni e la tessera rossa.'],
   ['Gioielleria · Prepara la quota','Controlla le vetrine dell’area VIP e quelle che puoi svuotare con sicurezza. Metti al sicuro il minimo prima di tornare per altro.'],
   ['Extra · Laboratorio e caveau','La direttrice serve per il laboratorio di pulizia. Per il raro, il pulsante nell’ufficio e il lettore della tessera rossa fanno parte di un’apertura separata.']],
  ['Loud','Non devi ripulire tutti i gioielli per poter uscire.',
   ['Sala vendita · Parti dalle vetrine','Imbusta i gioielli accessibili invece di fermarti subito sui locali opzionali.'],
   ['Extra · Scegli cosa vale il tempo','Se vuoi aumentare il valore, considera il laboratorio oppure il caveau. Dopo l’allarme il gioco può richiedere il mini-trapano per il laboratorio.'],
   ['Consegna · Tieni d’occhio la quota','Trasferisci il minimo alla fuga attiva prima di tornare nella zona VIP per il resto.']]
 ])
});

Object.assign(heistWalkthroughs, {
 'rock-the-cradle':pdWalk(pdCommunity,[
  ['Stealth','Il bersaglio è il portafoglio crypto: non rimandare il prelievo per raccogliere borse extra.',
   ['Ufficio Rifkin · Ottieni l’invito','Segui l’obiettivo legato a Rifkin per accedere all’invito VIP, poi convalidalo al lettore prima di presentarti all’ingresso riservato.'],
   ['VIP · Trova il caveau crypto','Nel piano VIP cerca il locale del portafoglio. Annota il riferimento al quadro elettrico e il colore indicato nella stanza.'],
   ['Locali di servizio · Sblocca il portafoglio','Usa il comando abbinato nella sala elettrica, poi completa l’autorizzazione al PC della contabilità.'],
   ['Consegna · Parti con il wallet','Prendi il portafoglio appena disponibile e consegnalo. Se scatta l’allarme prima del prelievo, passa al percorso Loud.']],
  ['Loud','Se l’allarme ha reso indisponibile il wallet, il bersaglio diventa il bottino fisico.',
   ['VIP · Bypass del tastierino','Raggiungi l’area VIP e avvia il bypass indicato se il caveau dei contanti è ancora chiuso.'],
   ['Contabilità · Controlla gli indizi','Ricava il codice dagli indizi della contabilità se lo richiede il gioco. Raccogli il carico fisico fino alla quota indicata.'],
   ['Fuga · Prepara il recupero','Se la partita chiede gabbia e lucernario, prepara entrambi prima di attendere l’elicottero. Consegna dove indica l’HUD.']]
 ],'Guida della community'),
 'syntax-error':pdWalk(pdNotes('04/update-3-4'),[
  ['Stealth','Il bersaglio è il pacco dati della ricerca sui droni, non un rack qualsiasi.',
   ['Ufficio · Sblocca il seminterrato','Cerca il PIN fra il computer e la cassaforte dell’ufficio, secondo l’indizio attivo.'],
   ['Controllo · Leggi i log','Recupera l’accesso al locale di controllo e cerca nei log i riferimenti ai droni. Annota le sale indicate.'],
   ['Rack · Analizza solo i server candidati','Preleva i server delle sale rilevanti, portali alla postazione di analisi e completa la decrittazione richiesta.'],
   ['Uscita · Ritira il pacco dati','Ritira il risultato dalla postazione prima di andare alla consegna. Il nucleo SINS non sostituisce il pacco.']],
  ['Loud','Proteggi la postazione di analisi mentre produce il pacco dati.',
   ['Ingresso · Bypass','Se il tastierino del seminterrato è ancora chiuso, avvia il bypass richiesto.'],
   ['Sale server · Controlla il raffreddamento','Quando una sala è bloccata, usa l’unità di raffreddamento segnata dal gioco per accedere ai rack.'],
   ['Analisi · Completa il pacco','Passa i server pertinenti alla postazione di analisi e ritira il pacco dati. Considera SINS solo come extra.'],
   ['Estrazione · Segui il varco segnato','Quando il gioco indica il recupero verso il parco, usa quel percorso con il pacco prima di tornare per altro.']]
 ]),
 'boys-in-blue':pdWalk('https://www.paydaythegame.com/news/payday3/2024/06/medicbag-update19/',[
  ['Stealth','Il bersaglio è l’oro sequestrato, non il bottino casuale degli uffici.',
   ['Commissariato · Capitano','Prendi il QR, cerca l’ufficio del capitano e avvia il suo PC. Se si blocca, completa l’interazione sulla seconda postazione.'],
   ['Ufficio · Leggi nome e armadietto','Le email indicano di chi serve l’impronta e il numero dell’armadietto da controllare per la tessera rossa.'],
   ['Deposito · Usa i due accessi','Usa la tessera rossa per l’area prove e l’impronta per il caveau quando il lettore la richiede.'],
   ['Oro · Dallo sportello alla fuga','Imbusta l’oro e fallo passare dallo sportello se la partita lo indica. Portalo alla consegna attiva.']],
  ['Loud','Le cariche e il verricello sostituiscono il percorso del capitano.',
   ['Area veicoli · Recupera le cariche','Controlla il veicolo sequestrato segnato e usa le cariche sull’obiettivo a parete.'],
   ['Apertura · Monta il verricello','Aggancialo, riavvialo se si ferma e usa il generatore quando l’obiettivo chiede alimentazione.'],
   ['Fuga · Carica l’oro prima della USB','Consegna la quota d’oro. La USB della polizia è extra. Se la fuga prevede il furgone DOC, trova le chiavi quando appaiono nell’HUD.']]
 ],'Dietro le quinte ufficiale'),
 'bank-withdrawal':pdWalk('https://www.paydaythegame.com/news/payday3/2025/06/update-2-1-4/',[
  ['Stealth','Smash & Grab: è una filiale breve, non il colpo No Rest for the Wicked.',
   ['Filiale · Leggi il cancello','Entra e controlla quale accesso chiede il gioco. Se serve la tessera rossa, cercala nell’atrio e prova il lettore.'],
   ['Difficoltà alte · Controlla gli accessi extra','Su Molto difficile o Overkill possono comparire interruttori e lo scanner del direttore. Falli solo quando richiesti.'],
   ['Bottino · Caveau o blindato','Apri il caveau e porta via i contanti. Se la quota non è raggiungibile con quanto c’è dentro, controlla anche il blindato indicato.'],
   ['Furgone · Deposita il minimo','Consegna al punto attivo e controlla che l’HUD autorizzi la fuga.']],
  ['Loud','La via breve resta diversa da quella della banca principale.',
   ['Cancello · Monta il trapano','Avvialo sul cancello ed esegui le richieste di riavvio finché si apre.'],
   ['Caveau · Completa l’apertura','Se a difficoltà più alta compare la termite, portala soltanto al punto richiesto.'],
   ['Parcheggio · Prepara la quota','Raduna i contanti mentre il furgone è via. Se il caveau non basta, controlla il blindato, poi consegna al suo ritorno.']]
 ],'Note ufficiali su Smash & Grab'),
 'search-and-seizure':pdWalk(pdNotes('10/update-3-10'),[
  ['Stealth','Smash & Grab: cerca i veicoli del commissariato, non il deposito d’oro.',
   ['Garage · Identifica i bersagli','Nel garage individua le auto segnate. Su difficoltà alte controlla anche il piazzale se l’indicatore punta fuori.'],
   ['Veicoli · Controlla i vani','Completa le interazioni su ciascuna auto richiesta e imbusta il contrabbando.'],
   ['Fuga · Conferma la consegna','Deposita la quota al furgone attivo e controlla il contatore prima di uscire.']],
  ['Loud','Dalla 3.10 l’assalto finale scatta dopo che è stata consegnata la quota.',
   ['Garage o piazzale · Segui i veicoli','Vai ai mezzi segnalati e completa le interazioni sui loro vani.'],
   ['Attesa · Raduna le borse','Prepara il minimo vicino alla consegna mentre aspetti il furgone.'],
   ['Estrazione · Consegna e decidi','Quando torna, deposita quanto richiesto. Esci appena si attiva la fuga oppure resta solo per gli extra.']]
 ]),
 'feeding-frenzy':pdWalk(pdNotes('10/update-3-10/#feeding-frenzy'),[
  ['Solo Loud','Variante notturna di Gold & Sharke: qui non c’è il percorso stealth delle tessere.',
   ['Anticaveau · Apri le porte','Recupera la termite della missione e usala sulle porte segnate dell’area caveau.'],
   ['Caveau · Trapano e cariche','Usa il trapano sul punto segnato e riavvialo se si blocca. Quando compaiono le cariche, raccoglile nella zona superiore e completa il relativo obiettivo.'],
   ['Uscita · Controlla quale variante hai','Se l’uscita sono le fogne, vai al vano ascensore e segui gli obiettivi della carica e della zipline. In caso contrario, attiva il recupero nel punto indicato.'],
   ['Borse · Consegna la quota','Segui il contatore della partita, non un numero fisso. Se vuoi il full loot, raduna le borse prima della consegna del minimo.']]
 ]),
 'first-world-bank':pdWalk('https://www.paydaythegame.com/payday3/updates/firstworldbank/',[
  ['Stealth','Questa è la banca di PAYDAY 3: fai riferimento al complice e al percorso mostrato dal gioco.',
   ['Uffici · Incontra il complice','Cerca l’ufficio con la statua bianca e ritira la USB dal complice. Procurati anche un QR e usa il terminale indicato in sala server.'],
   ['Direzione · Recupera i codici','Cerca la tessera rossa sulle guardie o sulle scrivanie. Nell’ufficio del direttore leggi i codici; poi torna dal complice per gli adesivi e seguilo verso il lettore biometrico.'],
   ['Cancello · Disattiva i metal detector','Se il favore non li ha già disattivati, controlla il pannello e rileggi il colore dopo ogni interruttore corretto.'],
   ['Caveau · Timer, tessera e RFID','Segui il computer del timer e cerca la tessera blu nella zona caveau. Se compare un RFID, trattalo come requisito distinto dalla tessera.'],
   ['Parcheggio · Consegna il carico','Interagisci con i carrelli richiesti, carica le borse e segui il checkpoint della partita fino al mezzo.']],
  ['Loud','La porta di sicurezza attiva e la fuga possono cambiare; non portare subito tutte le borse a un’uscita presunta.',
   ['Accesso · Individua la porta attiva','Delle porte di sicurezza, tratta quella segnata dal gioco. Sostituisci le bombole agli avvisi se il percorso le prevede.'],
   ['Caveau · Scendi dal varco','Completa le interazioni di termite nei punti indicati per raggiungere il caveau dal pavimento.'],
   ['Bottino · Parti dalla quota','Raggiungi il minimo di contanti; controlla i cancelli interni solo se vuoi altro carico.'],
   ['Fuga · Segui la variante mostrata','Se la partita indica l’edificio adiacente, usa il varco nel muro e prosegui verso il garage. Se l’obiettivo cambia, segui il punto attivo.']]
 ],'Scheda ufficiale della missione')
});

Object.assign(heistWalkthroughs, {
 'houston-breakout':pdWalk(pdNotes('09/update-3-9'),[
  ['Stealth','Il programma in tribunale ti dice se la prova di Houston è fisica o digitale.',
   ['Tribunale · Vai al loggione','Completa il passaggio dei metal detector come indicato e leggi il programma dal loggione.'],
   ['Prove · Apri il locale giusto','Usa il QR o il badge stampa se l’accesso lo richiede. Alla porta controlla se serve una tessera, un codice o un’impronta: dipende dalla prova.'],
   ['Prova · Scansiona quella di Houston','Individua la prova di Houston prima delle altre e scansiona, senza usare l’opzione di distruzione se vuoi rimanere in stealth.'],
   ['Celle · Libera e accompagna Houston','Cerca la tessera blu fra la rotonda e il corridoio. Usa il comando indicato per la sua cella, apri il percorso verso il garage e accompagnalo al furgone.']],
  ['Loud','Liberare Houston e risolvere l’obiettivo della prova sono due cose diverse.',
   ['Aula · Supera il blocco','Se il tribunale è bloccato, completa la relativa interazione. Trova l’aula di Houston e monta la lancia termica quando richiesta.'],
   ['Liberazione · Mantieni la lancia attiva','Sostituisci le bombole agli avvisi. Una volta aperto il passaggio, accompagna Houston alla rotonda.'],
   ['Prove · Segui il ramo attivo','Con il programma individua la prova fisica o digitale. Scansiona o distruggi soltanto secondo l’obiettivo offerto dal gioco.'],
   ['Recupero · Prepara la fuga','Completa la gabbia o il recupero solo se è l’uscita segnalata, e porta Houston al punto effettivo.']]
 ]),
 'diamond-district':pdWalk('https://www.paydaythegame.com/payday3/updates/diamonddistrict/',[
  ['Stealth','Scegli i negozi in base alla quota e alla distanza dal furgone: non serve aprirli tutti.',
   ['Vetrine · Parti dai negozi facili','A&K offre bottino immediato. Ad Ashton Fine, prima controlla il comando delle protezioni nel retro.'],
   ['International Diamond · Due casseforti','Confronta le cifre evidenziate dei due tastierini con i codici che trovi nei locali del personale. Non dare per scontato che basti un solo codice.'],
   ['Caveau · Solo se ti mancano borse','Con il PC individua quale caveau contiene il bottino. A With This Ring segui l’accesso con badge; a Glimmer, quello biometrico della direttrice se richiesto.'],
   ['Consegna · Guarda il totale','Usa lo scanner dei gioielli soltanto se vuoi migliorare il valore e hai una via comoda per la consegna.']],
  ['Loud','Riduci i viaggi: comincia dalle vetrine sul lato più comodo per l’uscita.',
   ['Strada · Scegli il lato','Individua l’estrazione e prendi prima le borse dai negozi vicini, invece di attraversare la strada per ogni borsa.'],
   ['Gioiellerie · Apri solo ciò che serve','Raduna il bottino già accessibile. Se non basta, apri il caveau aggiuntivo con il metodo mostrato dal gioco.'],
   ['Recupero · Controlla il mezzo','Se vedi gabbia o piattaforma, completa quel percorso e raggiungi il punto indicato per Bile.']]
 ],'Scheda ufficiale della missione'),
 'fear-and-greed':pdWalk('https://www.paydaythegame.com/news/payday3/2024/09/medicbag-update28/',[
  ['Stealth','L’obiettivo è il trasferimento: non basta imbustare il denaro.',
   ['Ingresso · Raggiungi il broker','Se parti dal tetto, usa l’accesso dell’ascensore quando segnalato. Cerca l’ufficio del broker e risolvi il lettore con QR o RFID secondo l’obiettivo.'],
   ['Ufficio · Avvia il PC e trova la USB','Se il PC si interrompe, cerca i documenti richiesti. Recupera la USB dalla cassaforte.'],
   ['Sala trasferimenti · Carica le credenziali','Usa un chiosco, poi cerca la tessera rossa necessaria per portare la USB al sistema dei trasferimenti.'],
   ['Cabine · Leggi numero e codice','La schermata indica quale cabina usare e il codice associato. Identifica entrambi a ogni ciclo.'],
   ['Chiusura · EMP e uscita','Quando hai il valore che vuoi e il gioco lo consente, piazza l’EMP alla cabina segnata e prosegui verso il recupero.']],
  ['Loud','L’allarme non sostituisce i passaggi informatici del colpo.',
   ['Broker · Completa PC e USB','Sblocca l’ufficio con l’interazione attiva e recupera la USB. Non andare alle cabine finché le credenziali non sono pronte.'],
   ['Cabine · Ripristina quando serve','Segui il numero e il codice dell’operazione; se un pannello si ferma, ripristinalo prima di passare al successivo.'],
   ['EMP e tetto · Segui la fuga','Completa la chiusura della borsa. Se la fuga usa la gru, recupera il comando sul tetto, avvia il movimento e riattivalo se si interrompe.']]
 ],'Dietro le quinte ufficiale'),
 '99-boxes':pdWalk(pdNotes('07/update-3-7'),[
  ['Stealth','Rifacimento 3.7. Prepara il camion freddo prima di estrarre qualsiasi componente.',
   ['Magazzino · Camion e refrigerante','Individua il camion refrigerato, cerca il contenitore di refrigerante nelle casse segnate e installalo prima di attraversare il piazzale.'],
   ['Ufficio · Codice del piazzale','Consulta il PC per l’accesso al settore dei container.'],
   ['Container · Leggi il lettore','Controlla il requisito del singolo container. Se chiede la tessera rossa, cerca quella della guardia; la blu delle telecamere non è equivalente.'],
   ['Prototipi · Un viaggio per pezzo','Prima di prendere un componente, scegli il percorso verso il camion. Portalo subito al freddo, poi torna per il secondo.']],
  ['Loud','Il tempo di trasporto dei componenti conta anche dopo l’allarme.',
   ['Camion · Prepara la consegna','Se non l’hai già fatto, installa il refrigerante quando richiesto.'],
   ['Container · Usa l’apertura indicata','Segui gli indicatori dei container bersaglio e completa l’apertura Loud. Non cercare una tessera stealth se l’obiettivo è passato a un altro metodo.'],
   ['Trasporto · Componenti prima degli extra','Consegna un componente alla volta al camion. Dopo il secondo, chiudi le porte e piazza le strisce chiodate solo se l’obiettivo le domanda.']]
 ],'Note del rifacimento 3.7'),
 'turbid-station':pdWalk(pdNotes('05/update-3-5'),[
  ['Stealth','La versione rifatta 3.5 supporta anche Loud. In Stealth, controlla entrambi i vagoni prima di cercare tutte le chiavi.',
   ['Scalo · Attiva le unità di controllo','Individua i due vagoni segnati e avvia il pannello di controllo di ciascuno.'],
   ['Vagoni · Leggi i blocchi interni','Se serve una rossa, controlla vicino alla radio. Se chiede SSD, cerca al seminterrato vicino alle telecamere. Per il QR cerca il supervisore; per il codice consulta il PC in sala controllo.'],
   ['Bottino · Porta i prototipi','Risolvi le protezioni rimaste e consegna i due prototipi satellitari prima di cercare gli stabilizzatori o il bottino extra.']],
  ['Loud','L’allarme non ti obbliga più a ricominciare.',
   ['Scalo · Raggiungi i vagoni bersaglio','Ignora i vagoni non richiesti finché l’HUD non segnala quelli dei prototipi.'],
   ['Accesso · Completa i nuovi obiettivi','Usa l’apertura Loud indicata; se il gioco richiede di sabotare un dispositivo, segui il relativo indicatore prima di entrare.'],
   ['Estrazione · Consegna i prototipi','Le borse extra non sostituiscono i due prototipi. Consegna questi al punto attivo e poi scegli se restare.']]
 ],'Note del rifacimento 3.5'),
 'touch-the-sky':pdWalk(pdNotes('06/update-3-6'),[
  ['Stealth','Rifacimento 3.6: l’SSD è il bersaglio. Il tetto può essere un punto di partenza o di fuga.',
   ['Attico · Arriva all’ufficio','Segui l’ingresso attivo fino all’ufficio. Controlla il pulsante nascosto se la partita lo richiede per trovare la stanza blindata.'],
   ['Accessi · Identifica Mason','Se serve l’iride, il personaggio richiesto è Mason Laurent. Per il caveau della camera ricava il PIN dagli indizi e confrontalo col tastierino quando mostra tracce.'],
   ['Cassaforte · Preleva l’SSD','Prendi il disco nella cassaforte, portalo al terminale di decrittazione se richiesto e non dimenticare di riprenderlo.'],
   ['Fuga · Conferma il punto attivo','Porta l’SSD al recupero segnato, senza contare sullo stesso ascensore o sullo stesso tetto a ogni run.']],
  ['Loud','Gli accessi della versione 3.6 non hanno un’unica sequenza obbligatoria.',
   ['Ufficio · Segui il nuovo ingresso','Arriva al percorso della stanza blindata seguendo l’indicatore, anche se la run è iniziata sul tetto.'],
   ['Stanza blindata · Risolvi l’accesso attivo','Usa il metodo proposto dal gioco; se chiede la biometria, non sostituirla con un trapano preso da una vecchia guida.'],
   ['SSD · Prelievo e decrittazione','Completa il passaggio del codice, prendi l’SSD e finisci l’operazione al terminale. Porta con te il disco verso la fuga attiva.']]
 ],'Note del rifacimento 3.6')
});

Object.assign(heistWalkthroughs, {
 'party-powder':pdWalk('https://www.paydaythegame.com/news/payday3/2025/05/party-powder-interview/',[
  ['Stealth','Il carico Shayu è il bersaglio. Gli altri capannoni e il laboratorio possono restare intatti.',
   ['Deposito · Scegli un capannone','Controlla finestre, ingressi laterali e lettori QR. Parti dall’accesso disponibile nella tua partita, non da un magazzino fisso.'],
   ['Capannone · Cerca le casse Shayu','Ispeziona le casse del carico. Se vuoi aprire la gabbia nel capannone di destra, cerca la tessera rossa e consulta il PC dell’ufficio al piano superiore per il codice.'],
   ['Piazzale · Raggiungi il minimo','Se mancano borse, controlla i container rossi o un secondo capannone. Segui il punto di consegna attivo invece di tornare per il laboratorio.']],
  ['Loud','Apri solo il capannone che ti serve per raggiungere la quota.',
   ['Capannoni · Segui il punto di apertura','Un accesso laterale chiuso può richiedere il trapano; per il magazzino sul retro il gioco può invece indicare la termite.'],
   ['Carico · Svuota prima le casse accessibili','Metti da parte quanto hai già trovato prima di decidere se aprire un altro magazzino.'],
   ['Estrazione · Controlla il favore','Le fughe in elicottero dal tetto o dal treno sono varianti legate ai favori, non il percorso di tutte le run.']]
 ],'Dietro le quinte ufficiale'),
 'delivery-charge':pdWalk('https://www.paydaythegame.com/news/payday3/2025/08/delivery-charge-interview/',[
  ['Stealth','Controlla il favore di pre-pianificazione: può cambiare il carico, l’ingresso o la fuga.',
   ['Ufficio · Leggi gli indizi del carico','Controlla la lavagna al piano superiore. Per i camion cerca i QR nelle guardiole, negli uffici o nella zona di carico.'],
   ['Deposito · Scegli il ramo più corto','Puoi trovare bottino nei camion, nelle sale di conteggio o nel caveau. Parti da quello che porta più vicino alla consegna attiva.'],
   ['Favori · Prepara il trasporto richiesto','Con Refrigerated Tech prepara il refrigerante prima dei componenti; con Boat Arrival la barca è anche la fuga.'],
   ['Consegna · Controlla la quota','Porta le borse richieste al punto mostrato. Un’eventuale consegna tardiva è un extra se hai già raggiunto il minimo.']],
  ['Loud','L’azione sul mezzo non è sempre la stessa: dipende dal veicolo e dal favore.',
   ['Ingresso · Supera il blocco del deposito','Se scatta il blocco e compare un trapano per la porta, completa quel passaggio prima di andare al mezzo.'],
   ['Mezzo o sale conteggio · Leggi l’obiettivo','Sul veicolo il gioco può chiedere un hack posteriore, un trapano sotto il mezzo o un verricello. Se indica il caveau, segui tessera rossa e codici dall’ufficio al piano superiore.'],
   ['Road Rage Redux · Scorta tutto il mezzo','Solo con questo favore, recupera il dispositivo di guida e accompagna l’intero blindato: non limitarti alle borse.'],
   ['Fuga · Scegli il punto segnalato','Deposita al punto di recupero attivo: gabbia, container e altri mezzi non valgono in tutte le partite.']]
 ],'Intervista al level designer'),
 'shopping-spree':pdWalk(pdNotes('02/update-3-2'),[
  ['Stealth','Il centro commerciale ha più rami: leggi l’obiettivo prima di scegliere il negozio.',
   ['Ufficio di Pietro · Identifica il bersaglio','Controlla gli indizi di partenza e quale negozio risulta attivo. Il favore Grand Opening può ampliare le aree disponibili.'],
   ['Corvo · Entra nell’armeria','Completa gli accessi dei rivelatori o passa dal retro indicato. Cerca il QR per l’ufficio e ricava il codice dell’armeria.'],
   ['Moo & You · Riconosci i giocattoli','Controlla che cosa chiede il lettore sul retro: SSD, impronta o codice. Usa l’ufficio e il terminale di cassa per riconoscere i Teddy Moo richiesti prima di cercarli.'],
   ['Nobleman Lounge · Individua la cassa','Sblocca la cella usando il pannello o l’iride richiesta e leggi il PC dell’ufficio per capire quale cassa recuperare.'],
   ['Consegna · Segui il contatore','Non serve visitare i rami non richiesti. Porta le borse al punto attivo finché il gioco autorizza la fuga.']],
  ['Loud','Concentrati su uno dei rami attivi, non sull’intero centro commerciale.',
   ['Corvo · Apri il bersaglio marcato','Usa lo strumento d’apertura indicato per l’armeria. Fai rifornimento all’auto solo se è il mezzo di fuga richiesto.'],
   ['Moo & You · Identifica cosa prendere','Se richiesti, completa alimentazione o pannelli e apri il retro. Consulta il terminale alla cassa per individuare i giocattoli prima di portarli alla consegna.'],
   ['Nobleman Lounge · Apri la cella','Completa gli obiettivi dell’ufficio e l’apertura richiesta per la cella. Usa pannello, pulsante o attrezzatura soltanto secondo la variante mostrata.'],
   ['Uscita · Consegna la quota','Carica nel punto attivo, per esempio la gabbia quando è presente. Usa il contatore della tua run, soprattutto con favori o modificatori.']]
 ],'Note ufficiali sulla quota e sul colpo')
});
