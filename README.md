# EpiFilm

Clone della pagina "TV Shows" di Netflix in **React**, con i film presi da [OMDb](https://www.omdbapi.com/).
Progetto settimanale EPICODE FS0326 · React, settimana 9 (W9D5).

La grafica segue lo screenshot del docente. Le funzioni in più sono state aggiunte senza cambiare lo stile della pagina.

---

## ✅ Richiesto dalla traccia

| Richiesta | Come è stata fatta |
| :--- | :--- |
| App React creata con Vite | Vite 8 + React 19 + React Bootstrap |
| Interfaccia di Netflix divisa in componenti | `MyNav` (navbar), `PageHeader` (titolo "TV Shows", menu Genres, icone della vista), `MyFooter` (footer) |
| Almeno 3 gallerie di saghe | Harry Potter, Avengers e Star Wars: **un solo componente `Gallery`** usato 3 volte, con titolo e ricerca passati come props |
| Fetch da OMDb al caricamento del componente | `fetch` in `componentDidMount`, annullata con `AbortController` in `componentWillUnmount` |
| **[EXTRA]** Loader e gestione degli errori | Ogni galleria mostra il suo spinner (`Loading`) e il suo messaggio di errore (`ErrorAlert`), senza bloccare le altre |

Le richieste a OMDb passano da due funzioni in `config.js`, prese dagli spunti del docente:
- `omdbUrl(params)` costruisce l'indirizzo con `URLSearchParams`;
- `checkOmdb(data)` lancia un errore quando OMDb risponde `Response: "False"`. OMDb risponde con status 200 anche quando non trova nulla.

---

## ✨ In più rispetto alla traccia

| Funzione | Descrizione |
| :--- | :--- |
| 🔍 **Ricerca** | Scrivi un titolo nella barra della navbar e premi Invio: in cima compare la galleria "Risultati per …". Con la barra vuota i risultati spariscono. |
| ➕ **Carica altri** | I risultati della ricerca crescono di 10 film alla volta (parametro `page` di OMDb). Il pulsante sparisce quando i risultati sono finiti. |
| 🔲 **Vista grande / piccola** | Le due icone in alto a destra, statiche nello screenshot, ora funzionano: 4 o 6 locandine per riga. La vista attiva è bianca. |
| 🎬 **Dettagli del film** | Cliccando una locandina si apre una finestra modale con trama, anno, durata, genere, regia, cast e voto IMDb (OMDb con `i=` e `plot=full`). |
| ▶️ **Trailer** | Nella modale, "Guarda il trailer" apre il video di YouTube trovato su [TMDB](https://www.themoviedb.org/). Prima viene cercato il trailer **in italiano**, altrimenti quello in inglese. Il video si carica solo dopo il clic. |
| ⭐ **Recensioni** | Nella modale si leggono, aggiungono (testo e voto da 1 a 5) ed eliminano le recensioni, con le API dei commenti di Strive School. L'`imdbID` del film fa da `elementId`. |
| 👤 **Profili "Chi vuole guardare?"** | All'avvio, e cliccando l'icona del profilo nella navbar, si sceglie chi guarda. Si possono aggiungere profili (anche "bambini") ed eliminarli con "Gestisci profili". I profili sono salvati nel `localStorage`. |
| ❤️ **My List** | "Aggiungi alla lista" / "Togli dalla lista" nella modale. **Ogni profilo ha la sua lista**, salvata nel `localStorage`, che resta anche ricaricando la pagina. Il link "My List" della navbar mostra i film salvati. |
| 🧸 **Modalità bambini** | Il pulsante **KIDS** cambia i colori (blu e arancione, locandine arrotondate), mostra **una lista unica "Tutti i film"** (Madagascar, Despicable Me e Ice Age insieme, solo film d'animazione) e nasconde la ricerca e il menu Genres, perché OMDb non filtra i film per età. Si esce ripremendo KIDS o cliccando un link della navbar. Nei **profili bambini** la modalità resta sempre accesa. |
| 🎭 **Filtro Genres** | Il menu Genres (non nella modalità bambini) filtra le gallerie: Action, Adventure, Animation, Comedy, Family, Fantasy, Sci-Fi oppure "All genres". La ricerca di OMDb non contiene il genere, quindi ogni galleria chiede i dettagli dei suoi film (`i=imdbID`, campo `Genre`), una volta sola per film grazie a una cache. I generi sono quelli che compaiono davvero nei film delle saghe: Thriller e Drama sono stati tolti perché quasi assenti. |
| 🧭 **Link della navbar** | Evidenziano la pagina attuale e cambiano il titolo sotto la navbar. |

---

## 🔀 Scelte diverse dalla traccia o dal docente

- **Saghe:** le stesse del docente (Harry Potter, Avengers, Star Wars), più tre per la modalità bambini. Le ricerche per bambini sono fatte insieme (`Promise.all`) e unite in una sola lista, tenendo solo i titoli con `Animation` nel genere e saltando i videogiochi. Il voto per età di OMDb (`Rated`) non bastava: "2012: Ice Age", un film catastrofico, è classificato PG come i cartoni.
- **Una sola riga per saga:** OMDb restituisce 10 film per ricerca. Ogni saga ne mostra tanti quante sono le colonne (6 o 4), così resta su una riga come nello screenshot. I film senza locandina vengono saltati.
- **Vista piccola come vista iniziale:** Bootstrap arriva al massimo a 6 colonne per riga (`row-cols-6`). La vista "piccola" da 6 locandine corrisponde allo screenshot, quella "grande" ne ha 4.
- **Una sola modale per tutta la pagina**, aperta dallo stato di `App` (`selected`), invece di una modale per ogni locandina.
- **Componenti riutilizzati:** `MovieRow` disegna le locandine sia per le gallerie sia per My List. I componenti delle recensioni vengono dal progetto EpiBooks della settimana.
- **Trailer da TMDB e non da YouTube direttamente:** OMDb non ha i trailer. TMDB collega l'`imdbID` ai video ufficiali. Il video si vede con un `iframe` di `youtube-nocookie.com`, senza altre librerie.
- **Bootstrap Icons importate come componenti React** con `react-icons/bs` (per esempio `<BsBellFill />`), invece del CDN con le classi `bi bi-...`.
- **Class component** come nel corso, con un solo `handleChange` che usa `[name]: value` per i moduli.

---

## ⚠️ Limiti noti

- Trama, generi e messaggi di errore di OMDb sono **in inglese**, perché OMDb non ha altre lingue.
- **Home**, **Movies** e **Recently Added** mostrano le stesse saghe di TV Shows: cambiano solo il titolo e il link evidenziato.
- Alcuni titoli non hanno un trailer su TMDB: in quel caso compare "Trailer non disponibile".
- L'icona della campanella è solo grafica.
- Il filtro Genres vale per le gallerie e per la ricerca, non per la pagina My List.
- Scegliendo un genere partono alcune richieste in più a OMDb (una per film non ancora visto). La chiave gratuita ne permette 1000 al giorno.
- I profili non hanno password: sono salvati solo in quel browser.
- Le recensioni sono condivise con tutti gli utenti delle API di Strive che usano lo stesso `elementId`.

---

## 🛠️ Tecnologie

- **React 19** con class component
- **Vite 8**
- **React Bootstrap 2** e **Bootstrap 5.3**
- **Bootstrap Icons** tramite **react-icons 5** (set `bs`)
- **oxlint**
- **API:** OMDb (film), TMDB (trailer), Strive School (recensioni)
- **localStorage** (profili e My List)

---

## 🚀 Avvio

```bash
npm install
npm run dev
```

### Variabili d'ambiente

Copia `.env.example` in un nuovo file `.env` e inserisci le chiavi. Poi **riavvia** `npm run dev`, perché Vite legge `.env` solo all'avvio.

| Variabile | A cosa serve | Dove si prende |
| :--- | :--- | :--- |
| `VITE_OMDB_KEY` | film e dettagli | https://www.omdbapi.com/apikey.aspx (gratis) |
| `VITE_TMDB_KEY` | trailer | https://www.themoviedb.org/settings/api (gratis, "API Key") |
| `VITE_API_TOKEN` | recensioni | https://striveschool-api.herokuapp.com/ |

Il file `.env` è nel `.gitignore` e non va mai caricato su Git. Se manca una chiave, la parte che la usa mostra un avviso che dice quale variabile aggiungere.

### Script

- `npm run dev`: server di sviluppo su http://localhost:5173
- `npm run build`: build di produzione in `dist/`
- `npm run preview`: anteprima della build
- `npm run lint`: controllo del codice con oxlint

---

## 📁 Struttura

```text
src/
├── App.jsx                 stato condiviso: profili, pagina, ricerca, vista, modalità bambini, film aperto, My List
├── config.js               URL e chiavi delle API, omdbUrl/checkOmdb, tmdbUrl/checkTmdb
├── index.css               tema scuro, locandine, modalità bambini
├── main.jsx                punto di ingresso
└── components/
    ├── fixedComponents/
    │   ├── MyNav.jsx       navbar: link, ricerca, KIDS, campanella, icona del profilo
    │   └── MyFooter.jsx    footer: social, colonne di link, Service Code, copyright
    ├── ProfileGate.jsx     schermata "Chi vuole guardare?": scelta, aggiunta ed eliminazione dei profili
    ├── PageHeader.jsx      titolo della pagina, menu Genres, pulsanti della vista
    ├── SearchForm.jsx      campo di ricerca della navbar
    ├── Gallery.jsx         fetch da OMDb di una saga o di una ricerca, Carica altri
    ├── MovieRow.jsx        righe di locandine (gallerie e My List)
    ├── MovieModal.jsx      modale del film: dettagli, trailer, recensioni, My List
    ├── MovieDetails.jsx    dettagli del film da OMDb
    ├── Trailer.jsx         trailer da TMDB in un iframe di YouTube
    ├── CommentArea.jsx     recensioni: GET ed eliminazione
    ├── CommentList.jsx     elenco delle recensioni
    ├── SingleComment.jsx   una recensione con stelle ed "Elimina"
    ├── AddComment.jsx      modulo per una nuova recensione (POST)
    ├── Loading.jsx         spinner riutilizzabile
    └── ErrorAlert.jsx      messaggio di errore riutilizzabile
```

---

## 🙏 Crediti

- Grafica di riferimento: screenshot del docente (EPICODE).
- Idea della modalità bambini: progetto di [Lisa Sciacca](https://github.com/lisasciacca/progetto-settimana-9), qui rifatta con colori, saghe e comportamento diversi.
- Dati: [OMDb API](https://www.omdbapi.com/) e [TMDB](https://www.themoviedb.org/). Questo prodotto usa le API di TMDB ma non è approvato né certificato da TMDB.
