// Unico punto del progetto in cui si leggono URL e token.
// Il token si inserisce nel file .env (vedi .env.example), mai nel codice.
// Vite legge .env solo all'avvio: dopo averlo modificato riavvia npm run dev.
// GET    COMMENTS_URL + imdbID -> recensioni di un film
// POST   COMMENTS_URL        -> nuova recensione { comment, rate, elementId }
// DELETE COMMENTS_URL + _id  -> elimina una recensione
export const COMMENTS_URL =
	'https://striveschool-api.herokuapp.com/api/comments/';

export const TOKEN = import.meta.env.VITE_API_TOKEN;

export const authHeaders = () => ({
	Authorization: `Bearer ${TOKEN}`,
});

// OMDb (https://www.omdbapi.com/): la chiave va in VITE_OMDB_KEY nel file .env
// omdbUrl({ s: 'Harry Potter' }) -> https://www.omdbapi.com/?apikey=...&s=Harry+Potter
export const OMDB_URL = 'https://www.omdbapi.com/';

export const OMDB_KEY = import.meta.env.VITE_OMDB_KEY;

export const omdbUrl = (params) =>
	`${OMDB_URL}?${new URLSearchParams({ apikey: OMDB_KEY, ...params })}`;

// OMDb risponde 200 anche quando non trova nulla: l'errore è nel campo Response.
// Riceve la response come checkTmdb, così si possono passare entrambe a useFetch
export const checkOmdb = async (response) => {
	const data = await response.json();
	if (data.Response === 'False') throw new Error(data.Error);
	return data;
};

// TMDB (https://www.themoviedb.org/): serve solo per i trailer.
// La chiave va in VITE_TMDB_KEY nel file .env
// tmdbUrl('find/tt1201607', { external_source: 'imdb_id' })
export const TMDB_URL = 'https://api.themoviedb.org/3/';

export const TMDB_KEY = import.meta.env.VITE_TMDB_KEY;

export const tmdbUrl = (path, params) =>
	`${TMDB_URL}${path}?${new URLSearchParams({ api_key: TMDB_KEY, ...params })}`;

// TMDB, a differenza di OMDb, usa gli status HTTP: in caso di errore
// il messaggio è nel campo status_message
export const checkTmdb = async (response) => {
	const data = await response.json();
	if (!response.ok)
		throw new Error(data.status_message ?? `HTTP ${response.status}`);
	return data;
};
