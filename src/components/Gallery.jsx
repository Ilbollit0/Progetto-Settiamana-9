import { Component } from 'react';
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
// insieme e unite in una lista sola), view ('large'/'small'),
// onSelect (clic su una locandina → apre i dettagli), oneRow (una riga sola, per le saghe),
// loadMore (pulsante "Carica altri", per la ricerca), genre (genere da tenere, null = tutti)
class Gallery extends Component {
	state = {
		movies: [],
		page: 1, // ultima pagina scaricata
		totalResults: 0, // film trovati in tutto da OMDb
		isLoading: true,
		fetchError: null,
		isFiltering: false, // true mentre arrivano i generi dei film
	};

	controller = null; // Per annullare la richiesta se il component viene smontato
	genreController = null; // Controller separato: le due richieste non si annullano a vicenda

	// page = 1: nuova ricerca (sostituisco i film); page > 1: aggiungo quelli dopo
	getMovies = async (page = 1) => {
		// Annullo l'eventuale richiesta precedente e ne creo una nuova: in sviluppo
		// StrictMode monta, smonta e rimonta il component, e un controller già
		// annullato bloccherebbe la fetch
		this.controller?.abort();
		this.controller = new AbortController();
		const { signal } = this.controller;

		this.setState((prevState) => ({
			isLoading: true,
			fetchError: null,
			movies: page === 1 ? [] : prevState.movies,
		}));

		try {
			// Una ricerca o più ricerche insieme: [].concat le trasforma sempre in un array
			const results = await Promise.all(
				[].concat(this.props.query).map(async (s) => {
					const response = await fetch(omdbUrl({ s, page }), { signal });
					// Niente controllo su response.ok: anche con chiave sbagliata (401)
					// OMDb manda un JSON con il messaggio in Error, che checkOmdb lancia
					return checkOmdb(await response.json());
				}),
			);
			this.setState((prevState) => {
				// Tengo solo i film con la locandina, salto i videogiochi e quelli già
				// presenti (le key di React devono essere uniche)
				const known = new Set(prevState.movies.map((movie) => movie.imdbID));
				const found = results
					.flatMap((data) => data.Search)
					.filter(
						(movie) =>
							movie.Poster !== 'N/A' &&
							movie.Type !== 'game' &&
							!known.has(movie.imdbID) &&
							known.add(movie.imdbID), // lo segno: niente doppioni tra ricerche diverse
					);
				return {
					movies: [...prevState.movies, ...found],
					page,
					totalResults: Math.max(
						...results.map((data) => Number(data.totalResults)),
					),
				};
			});
		} catch (err) {
			if (err.name !== 'AbortError') this.setState({ fetchError: err.message });
		} finally {
			if (!signal.aborted) this.setState({ isLoading: false });
		}
	};

	// Chiedo a OMDb (i=imdbID) il genere dei film che non sono ancora nella cache
	loadGenres = async () => {
		const missing = this.state.movies.filter(
			(movie) => !genreCache.has(movie.imdbID),
		);
		if (missing.length === 0) return;

		this.genreController?.abort();
		this.genreController = new AbortController();
		const { signal } = this.genreController;

		this.setState({ isFiltering: true, fetchError: null });

		try {
			// Promise.all: le richieste partono tutte insieme e aspetto la fine di tutte
			await Promise.all(
				missing.map(async (movie) => {
					const response = await fetch(omdbUrl({ i: movie.imdbID }), {
						signal,
					});
					const data = checkOmdb(await response.json());
					genreCache.set(movie.imdbID, data.Genre);
				}),
			);
		} catch (err) {
			if (err.name !== 'AbortError') this.setState({ fetchError: err.message });
		} finally {
			if (!signal.aborted) this.setState({ isFiltering: false });
		}
	};

	componentDidMount() {
		if (OMDB_KEY) this.getMovies();
	}

	componentDidUpdate(prevProps, prevState) {
		if (!OMDB_KEY) return;
		// Nuova ricerca dalla navbar: stessa galleria, query diversa -> riparto da pagina 1
		if (prevProps.query !== this.props.query) this.getMovies();
		// Genere scelto, oppure nuovi film arrivati con un genere già scelto
		if (
			this.props.genre &&
			(prevProps.genre !== this.props.genre ||
				prevState.movies !== this.state.movies)
		) {
			this.loadGenres();
		}
	}

	componentWillUnmount() {
		this.controller?.abort();
		this.genreController?.abort();
	}

	render() {
		const { movies, page, totalResults, isLoading, fetchError, isFiltering } =
			this.state;
		const { title, view, onSelect, oneRow = false, loadMore = false, genre } =
			this.props;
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
						{shown.length > 0 && (
							<MovieRow
								movies={shown}
								view={view}
								onSelect={onSelect}
								oneRow={oneRow}
							/>
						)}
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
									onClick={() => this.getMovies(page + 1)}
								>
									Carica altri
								</Button>
							</div>
						)}
					</>
				)}
			</section>
		);
	}
}

export default Gallery;
