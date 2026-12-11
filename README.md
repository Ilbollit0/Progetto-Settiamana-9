# EpiFilm

Clone della pagina "TV Shows" di Netflix in **React**, con i film presi da [OMDb](https://www.omdbapi.com/).
Progetto settimanale EPICODE FS0326 · React, settimana 9 (W9D5), aggiornato con l'esercizio **W10D3 (React Router)**.

La grafica segue lo screenshot del docente. Le funzioni in più sono state aggiunte senza cambiare lo stile della pagina.

> La versione consegnata per la settimana 9 (class component, senza router) è nel commit `f68608d`.

---

## 🧭 W10D3 · React Router

Esercizio: applicare `react-router` all'app Netflix. Dalla v8 il pacchetto si chiama `react-router` (`react-router-dom` non c'è più).

| Richiesta | Come è stata fatta |
| :--- | :--- |
| Rotte statiche | `/`, `/tv-shows`, `/movies`, `/recently-added`, `/kids`, `/my-list`, `/search`, `/profiles` e `*` (pagina 404). Le pagine con le gallerie nascono da un array in `pages.js`: rotte e link della navbar si creano da lì. |
| Rotte dinamiche | `/movie/:imdbID`: pagina del film con dettagli, trailer, recensioni e My List. `useParams()` legge l'`imdbID`. |
| Link e bottoni per la navigazione | **Link**: le locandine, il logo e l'icona del profilo. **NavLink** nella navbar, che evidenzia da solo la pagina attuale. **Bottoni con `useNavigate`**: KIDS, "Indietro" (`navigate(-1)`), "Torna alla Home", la ricerca e la scelta del profilo (`replace: true`). |

Altri strumenti del router usati:
- **Layout con `<Outlet />`**: navbar e footer restano fissi, cambia solo la pagina.
- **`<Navigate>`**: senza un profilo scelto si va a `/profiles`; i profili bambini non possono aprire `/search`.
- **`useSearchParams`**: il testo cercato (`/search?q=matrix`) e il genere scelto (`?genre=Comedy`) stanno nell'URL. Restano ricaricando la pagina e il link si può condividere.
- **`useLocation`**: il Link della locandina manda lo `state` `{ from: '/kids' }`, così la pagina di un film aperto dai bambini resta con i colori dei bambini. La pagina 404 mostra l'indirizzo sbagliato.

### Refactoring con gli hook

Come nel codice del docente di W10, **tutti i class component sono diventati componenti a funzione** (gli hook del router funzionano solo lì):
- `useState` al posto di `this.state`, con aggiornamenti in forma funzionale (`prev => ...`);
- `useEffect` con `AbortController` e cleanup al posto di `componentDidMount`/`componentWillUnmount`/`componentDidUpdate`;
- **hook personalizzati** in `src/hooks/`: `useFetch` (una sola GET riutilizzata per OMDb, TMDB e Strive) e `useGenreParam` (genere nell'URL);
- la modale del film è stata sostituita dalla pagina `/movie/:imdbID`.

---

## ✅ Richiesto dalla traccia

| Richiesta | Come è stata fatta |
| :--- | :--- |
| App React creata con Vite | Vite 8 + React 19 + React Bootstrap |
| Interfaccia di Netflix divisa in componenti | `MyNav` (navbar), `PageHeader` (titolo "TV Shows", menu Genres, icone della vista), `MyFooter` (footer) |
| Almeno 3 gallerie di saghe | Harry Potter, Avengers e Star Wars: **un solo componente `Gallery`** usato 3 volte, con titolo e ricerca passati come props |
| Fetch da OMDb al caricamento del componente | `fetch` in `useEffect`, annullata con `AbortController` nella cleanup (nella settimana 9: `componentDidMount` / `componentWillUnmount`) |
| **[EXTRA]** Loader e gestione degli errori | Ogni galleria mostra il suo spinner (`Loading`) e il suo messaggio di errore (`ErrorAlert`), senza bloccare le altre |

Le richieste a OMDb passano da due funzioni in `config.js`, prese dagli spunti del docente:
- `omdbUrl(params)` costruisce l'indirizzo con `URLSearchParams`;
- `checkOmdb(data)` lancia un errore quando OMDb risponde `Response: "False"`. OMDb risponde con status 200 anche quando non trova nulla.

---

## ✨ In più rispetto alla traccia

| Funzione | Descrizione |
| :--- | :--- |
| 🔍 **Ricerca** | Scrivi un titolo nella barra della navbar e premi Invio: si apre la pagina `/search?q=…` con la galleria "Risultati per …". Con la barra vuota si torna alla Home. |
| ➕ **Carica altri** | I risultati della ricerca crescono di 10 film alla volta (parametro `page` di OMDb). Il pulsante sparisce quando i risultati sono finiti. |
| 🔲 **Vista grande / piccola** | Le due icone in alto a destra, statiche nello screenshot, ora funzionano: 4 o 6 locandine per riga. La vista attiva è bianca. |
| 🎬 **Dettagli del film** | Cliccando una locandina si apre la pagina `/movie/:imdbID` con trama, anno, durata, genere, regia, cast e voto IMDb (OMDb con `i=` e `plot=full`). |
| ▶️ **Trailer** | Nella pagina del film, "Guarda il trailer" apre il video di YouTube trovato su [TMDB](https://www.themoviedb.org/). Prima viene cercato il trailer **in italiano**, altrimenti quello in inglese. Il video si carica solo dopo il clic. |
| ⭐ **Recensioni** | Nella pagina del film si leggono, aggiungono (testo e voto da 1 a 5) ed eliminano le recensioni, con le API dei commenti di Strive School. L'`imdbID` del film fa da `elementId`. |
| 👤 **Profili "Chi vuole guardare?"** | All'avvio (pagina `/profiles`), e cliccando l'icona del profilo nella navbar, si sceglie chi guarda. Si possono aggiungere profili (anche "bambini") ed eliminarli con "Gestisci profili". I profili sono salvati nel `localStorage`. |
| ❤️ **My List** | "Aggiungi alla lista" / "Togli dalla lista" nella pagina del film. **Ogni profilo ha la sua lista**, salvata nel `localStorage`, che resta anche ricaricando la pagina. Il link "My List" della navbar mostra i film salvati. |
| 🧸 **Modalità bambini** | Il pulsante **KIDS** apre la pagina `/kids`: cambia i colori (blu e arancione, locandine arrotondate), mostra **una lista unica "Tutti i film"** (Madagascar, Despicable Me e Ice Age insieme, solo film d'animazione) e nasconde la ricerca e il menu Genres, perché OMDb non filtra i film per età. Si esce ripremendo KIDS o cliccando un link della navbar. Nei **profili bambini** la modalità resta sempre accesa. |
| 🎭 **Filtro Genres** | Il menu Genres (non nella modalità bambini) filtra le gallerie: Action, Adventure, Animation, Comedy, Family, Fantasy, Sci-Fi oppure "All genres". La ricerca di OMDb non contiene il genere, quindi ogni galleria chiede i dettagli dei suoi film (`i=imdbID`, campo `Genre`), una volta sola per film grazie a una cache. I generi sono quelli che compaiono davvero nei film delle saghe: Thriller e Drama sono stati tolti perché quasi assenti. |
| 🧭 **Link della navbar** | Ogni link è una rotta (`NavLink`): evidenzia la pagina attuale e cambia il titolo sotto la navbar. |

---

## 🔀 Scelte diverse dalla traccia o dal docente

- **Saghe:** le stesse del docente (Harry Potter, Avengers, Star Wars), più tre per la modalità bambini. Le ricerche per bambini sono fatte insieme (`Promise.all`) e unite in una sola lista, tenendo solo i titoli con `Animation` nel genere e saltando i videogiochi. Il voto per età di OMDb (`Rated`) non bastava: "2012: Ice Age", un film catastrofico, è classificato PG come i cartoni.
- **Una sola riga per saga:** OMDb restituisce 10 film per ricerca. Ogni saga ne mostra tanti quante sono le colonne (6 o 4), così resta su una riga come nello screenshot. I film senza locandina vengono saltati.
- **Vista piccola come vista iniziale:** Bootstrap arriva al massimo a 6 colonne per riga (`row-cols-6`). La vista "piccola" da 6 locandine corrisponde allo screenshot, quella "grande" ne ha 4.
- **Pagina del film invece della modale** (da W10D3): ogni film ha il suo indirizzo, che si può salvare o condividere.
- **Componenti riutilizzati:** `MovieRow` disegna le locandine sia per le gallerie sia per My List. I componenti delle recensioni vengono dal progetto EpiBooks della settimana.
- **Trailer da TMDB e non da YouTube direttamente:** OMDb non ha i trailer. TMDB collega l'`imdbID` ai video ufficiali. Il video si vede con un `iframe` di `youtube-nocookie.com`, senza altre librerie.
- **Bootstrap Icons importate come componenti React** con `react-icons/bs` (per esempio `<BsBellFill />`), invece del CDN con le classi `bi bi-...`.
- **Componenti a funzione con gli hook** (da W10D3; nella settimana 9 erano class component), con un solo `handleChange` che usa `[name]: value` per i moduli.

---

## ⚠️ Limiti noti

- Trama, generi e messaggi di errore di OMDb sono **in inglese**, perché OMDb non ha altre lingue.
- **Home**, **Movies** e **Recently Added** mostrano le stesse saghe di TV Shows: cambiano solo il titolo, l'indirizzo e il link evidenziato.
- Ricaricando la pagina si torna alla scelta del profilo, perché il profilo scelto non viene salvato.
- Alcuni titoli non hanno un trailer su TMDB: in quel caso compare "Trailer non disponibile".
- L'icona della campanella è solo grafica.
- Il filtro Genres vale per le gallerie e per la ricerca, non per la pagina My List.
- Scegliendo un genere partono alcune richieste in più a OMDb (una per film non ancora visto). La chiave gratuita ne permette 1000 al giorno.
- I profili non hanno password: sono salvati solo in quel browser.
- Le recensioni sono condivise con tutti gli utenti delle API di Strive che usano lo stesso `elementId`.

---

## 🛠️ Tecnologie

- **React 19** con componenti a funzione e hook
- **React Router 8** (`react-router`)
- **Vite 8**
- **React Bootstrap 2** e **Bootstrap 5.3**
- **Bootstrap Icons** tramite **react-icons 5** (set `bs`)
- **oxlint**
- **API:** OMDb (film), TMDB (trailer), Strive School (recensioni)
- **localStorage** (profili e My List)

---

## 🚀 Avvio

Serve Node.js 22.22 o superiore (lo richiede React Router 8).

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
├── App.jsx                 stato condiviso (profili, My List, vista) e tutte le rotte
├── main.jsx                punto di ingresso, BrowserRouter
├── pages.js                pagine con le gallerie e link della navbar
├── config.js               URL e chiavi delle API, omdbUrl/checkOmdb, tmdbUrl/checkTmdb
├── index.css               tema scuro, locandine, modalità bambini
├── hooks/
│   ├── useFetch.js         GET con AbortController, caricamento ed errore
│   └── useGenreParam.js    genere scelto nell'URL (?genre=)
└── components/
    ├── fixedComponents/
    │   ├── MyNav.jsx       navbar: NavLink, ricerca, KIDS, campanella, icona del profilo
    │   └── MyFooter.jsx    footer: social, colonne di link, Service Code, copyright
    ├── Layout.jsx          navbar + <Outlet /> + footer, colori dei bambini
    ├── ProfileGate.jsx     /profiles: scelta, aggiunta ed eliminazione dei profili
    ├── BrowsePage.jsx      /, /tv-shows, /movies, /recently-added, /kids: le gallerie
    ├── SearchPage.jsx      /search?q=: risultati della ricerca
    ├── MyListPage.jsx      /my-list: film salvati
    ├── MoviePage.jsx       /movie/:imdbID: dettagli, trailer, recensioni, My List
    ├── NotFound.jsx        *: pagina 404
    ├── PageHeader.jsx      titolo della pagina, menu Genres, pulsanti della vista
    ├── SearchForm.jsx      campo di ricerca della navbar
    ├── Gallery.jsx         fetch da OMDb di una saga o di una ricerca, Carica altri
    ├── MovieRow.jsx        righe di locandine con i Link ai film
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
