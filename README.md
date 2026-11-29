# namibia-travel-planner
Atlante interattivo per confrontare itinerari tra Angola, Namibia e Città del Capo.

## Avvio locale

Dalla radice del clone, eseguire `python -m http.server 8000 --bind 127.0.0.1` e aprire [il planner locale](http://127.0.0.1:8000/). Il sito carica i dati JSON via HTTP. Per provare anche il sottopercorso di Pages, avviare il server dalla cartella che contiene il clone e aprire [il planner nel sottopercorso](http://127.0.0.1:8000/namibia-travel-planner/).

## Comporre un viaggio

Il programma iniziale conta G1 all’arrivo a Luanda, tre giornate intere di predicazione a Lubango e arrivo al Capo a G10, G11 o G12. Le combinazioni ammissibili e il calendario di questo programma sono in `lubango.js`.

Da **Componi il viaggio**, ogni giornata propone le continuazioni compatibili con le tappe già percorse. Il controllo **Sposta al giorno** mostra le date compatibili per ogni trasferimento. Nel programma di Lubango ridistribuisce le soste rispettando i tre giorni di predicazione e la finestra G10–G12. Le scelte di trasporto, le date, le visite e le notti aggiunte si salvano nel link condivisibile. **Configura il più economico** confronta le stime per viaggi della stessa portata. L’ipotesi con auto disponibile a Luanda si può includere nel confronto dei viaggi completi.

In `composer.js` le varianti partono dai programmi di `travel.js`. Il budget e la mappa leggono le stesse giornate composte. Per eseguire le verifiche del configuratore, usare `node --test tests/composer.test.cjs`.

## Aggiornare il planner

- In `travel.js`, modificare `presets` e `options` per le scelte disponibili e `itinerary()` per giorni, pernottamenti, tratte e luoghi visitati. Le coordinate in `places` seguono l’ordine longitudine, latitudine.
- In `road()`, indicare chilometri e minuti di guida. Associare una chiave di `sources` alle distanze documentate, verificando che la fonte copra la tratta indicata. Quando la fonte predefinita è OSRM, ricontrollare i chilometri con le coordinate e gli snodi indicati nel link generato. Per escursioni e piste non instradabili indicare la fonte specifica. Le tappe intermedie sono in `via`.
- In `budget.js`, `estimateBudget()` calcola la quota di uno dei tre viaggiatori, dividendo i costi del mezzo fra i presenti in ciascuna giornata, a partire da voli, giornate, pernottamenti, chilometri e attività. Aggiornare insieme gli importi, la validità delle tariffe e le fonti in `budgetSourcesHtml()`.
- In `app.js`, aggiornare le schede in `dests`, i collegamenti ai luoghi e la guida pratica. La mappa usa i confini di `assets/geography.json` e l’immagine satellitare di `assets/southern-africa-satellite.webp`.
- Salvare le foto in `assets/photos/` e aggiornare `credits.json` con percorso locale, testo alternativo, autore, pagina originale, licenza con link e modifiche apportate. Il sito mostra le attribuzioni in **Fonti e fotografie**.
- `index.html` e `style.css` definiscono la struttura e l’aspetto. Usare percorsi relativi per le risorse. GitHub Pages pubblica dalla radice di `main` su [Atlante Namibia](https://gabref.github.io/namibia-travel-planner/).
