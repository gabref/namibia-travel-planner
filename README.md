# namibia-travel-planner
Atlante interattivo per confrontare itinerari tra Angola, Namibia e Città del Capo.

## Avvio locale

Dalla radice del clone, eseguire `python -m http.server 8000 --bind 127.0.0.1` e aprire [il planner locale](http://127.0.0.1:8000/). Il sito carica i dati JSON via HTTP. Per provare anche il sottopercorso di Pages, avviare il server dalla cartella che contiene il clone e aprire [il planner nel sottopercorso](http://127.0.0.1:8000/namibia-travel-planner/).

## Aggiornare il planner

- In `travel.js`, modificare `presets` e `options` per le scelte disponibili e `itinerary()` per giorni, pernottamenti, tratte e luoghi visitati. Le coordinate in `places` seguono l’ordine longitudine, latitudine.
- In `road()`, indicare chilometri e minuti di guida. Associare una chiave di `sources` alle distanze documentate, verificando che la fonte copra la tratta indicata. Per una stima di pianificazione lasciare la fonte della distanza assente. Le tappe intermedie sono in `via`.
- In `app.js`, aggiornare le schede in `dests`, i collegamenti ai luoghi e la guida pratica. La mappa usa i confini di `assets/geography.json` e l’immagine satellitare di `assets/southern-africa-satellite.webp`.
- Salvare le foto in `assets/photos/` e aggiornare `credits.json` con percorso locale, testo alternativo, autore, pagina originale, licenza con link e modifiche apportate. Il sito mostra le attribuzioni in **Fonti e fotografie**.
- `index.html` e `style.css` definiscono la struttura e l’aspetto. Usare percorsi relativi per le risorse. GitHub Pages pubblica dalla radice di `main` su [Atlante Namibia](https://gabref.github.io/namibia-travel-planner/).
