import { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { OMDB_KEY, checkOmdb, omdbUrl } from '../config';
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';
import MovieRow from './MovieRow';

// OMDb restituisce al massimo 10 film per pagina (parametro page)
const PER_PAGE = 10;

// La ricerca di OMDb non dice il genere: è solo nei dettagli di ogni film (campo Genre,
// es. "Action, Adventure, Sci-Fi"). Li salvo qui, condivisi da tutte le gallerie,
// così ogni film viene chiesto una volta sola anche cambiando genere o pagina.
const genreCache = new Map();

// Scarica i film da OMDb e li mostra con MovieRow: lo stesso componente si usa
// per ogni saga, per la ricerca e per la lista bambini.
// Props: title (titolo), query (ricerca su OMDb, oppure un array di ricerche fatte
// insieme e unite in una lista sola: deve essere una costante fuori dal componente),
// view ('large'/'small'), oneRow (una riga sola, per le saghe),
// loadMore (pulsante "Carica altri", per la ricerca), genre (genere da tenere, null = tutti)
const Gallery = ({ title, query, view, oneRow = false, loadMore = false, genre }) => {
	const [movies, setMovies] = useState([]);
	const [page, setPage] = useState(1); // pagina di OMDb da scaricare
	const [totalResults, setTotalResults] = useState(0); // film trovati in tutto da OMDb
	const [isLoading, setIsLoading] = useState(Boolean(OMDB_KEY));
	const [fetchError, setFetchError] = useState(null);
	const [isFiltering, setIsFiltering] = useState(false); // true mentre arrivano i generi

	// Film: si scaricano di nuovo quando cambia la pagina ("Carica altri").
	// Una nuova ricerca invece rimonta il componente (key={q} in SearchPage)
	useEffect(() => {
		if (!OMDB_KEY) return;
		const controller = new AbortController();

		const getMovies = async () => {
			setIsLoading(true);
			setFetchError(null);
			try {
				// Una ricerca o più ricerche insieme: [].concat le trasforma sempre in un array
				const results = await Promise.all(
					[].concat(query).map(async (s) =>
						// Niente controllo su response.ok: anche con chiave sbagliata (401)
						// OMDb manda un JSON con il messaggio in Error, che checkOmdb lancia
						checkOmdb(
							await fetch(omdbUrl({ s, page }), { signal: controller.signal }),
						),
					),
				);
				setMovies((prev) => {
					// Tengo solo i film con la locandina, salto i videogiochi e quelli già
					// presenti (le key di React devono essere uniche)
					const known = new Set(prev.map((movie) => movie.imdbID));
					const found = results
						.flatMap((data) => data.Search)
						.filter(
							(movie) =>
								movie.Poster !== 'N/A' &&
								movie.Type !== 'game' &&
								!known.has(movie.imdbID) &&
								known.add(movie.imdbID), // lo segno: niente doppioni tra ricerche diverse
						);
					return [...prev, ...found];
				});
				setTotalResults(Math.max(...results.map((data) => Number(data.totalResults))));
			} catch (err) {
				if (err.name !== 'AbortError') setFetchError(err.message);
			} finally {
				if (!controller.signal.aborted) setIsLoading(false);
			}
		};
		getMovies();

		// cleanup: smontato (o StrictMode che rimonta) → richiesta annullata
		return () => controller.abort();
	}, [query, page]);

	// Generi: con un genere scelto chiedo a OMDb (i=imdbID) quelli che mancano nella cache
	useEffect(() => {
		const missing = movies.filter((movie) => !genreCache.has(movie.imdbID));
		if (!genre || missing.length === 0) return;
		const controller = new AbortController();

		const loadGenres = async () => {
			setIsFiltering(true);
			try {
				// Promise.all: le richieste partono tutte insieme e aspetto la fine di tutte
				await Promise.all(
					missing.map(async (movie) => {
						const data = await checkOmdb(
							await fetch(omdbUrl({ i: movie.imdbID }), {
								signal: controller.signal,
							}),
						);
						genreCache.set(movie.imdbID, data.Genre);
					}),
				);
			} catch (err) {
				if (err.name !== 'AbortError') setFetchError(err.message);
			} finally {
				if (!controller.signal.aborted) setIsFiltering(false);
			}
		};
		loadGenres();

		// cleanup: se cambiano genere o film prima della fine, annullo e spengo lo spinner
		return () => {
			controller.abort();
			setIsFiltering(false);
		};
	}, [genre, movies]);

	const hasMore = page * PER_PAGE < totalResults;
	// Con un genere scelto tengo solo i film che lo hanno nel campo Genre
	const shown = genre
		? movies.filter((movie) =>
				genreCache.get(movie.imdbID)?.split(', ').includes(genre),
			)
		: movies;
	const isBusy = isLoading || isFiltering;

	return (
		<section className='mb-4'>
			<h2 className='h4 mb-3'>{title}</h2>
			{!OMDB_KEY ? (
				<ErrorAlert message='manca VITE_OMDB_KEY nel file .env (poi riavvia npm run dev)' />
			) : (
				<>
					{/* I film già scaricati restano visibili anche mentre arrivano gli altri */}
					{shown.length > 0 && <MovieRow movies={shown} view={view} oneRow={oneRow} />}
					{isBusy && <Loading />}
					{fetchError && <ErrorAlert message={fetchError} />}
					{genre && !isBusy && !fetchError && shown.length === 0 && (
						<p className='small text-secondary'>
							Nessun film {genre} in questa galleria.
						</p>
					)}
					{loadMore && hasMore && !isBusy && !fetchError && (
						<div className='text-center mt-3'>
							<Button
								variant='outline-light'
								className='rounded-0'
								onClick={() => setPage((prev) => prev + 1)}
							>
								Carica altri
							</Button>
						</div>
					)}
				</>
			)}
		</section>
	);
};

export default Gallery;
