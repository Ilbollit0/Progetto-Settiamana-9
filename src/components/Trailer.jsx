import { Component } from 'react';
import { Button, Ratio } from 'react-bootstrap';
import { BsPlayFill } from 'react-icons/bs';
import { TMDB_KEY, checkTmdb, tmdbUrl } from '../config';
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';

// Trailer di un film o di una serie, cercato su TMDB in due passi:
// 1. find/{imdbID}  -> id del film (movie_results) o della serie (tv_results) su TMDB
// 2. {tipo}/{id}/videos -> video su YouTube; preferisco il trailer in italiano
// Il video si carica solo quando si preme il pulsante.
// Props: imdbID, title (per il titolo dell'iframe, letto dagli screen reader)
class Trailer extends Component {
	state = {
		videoKey: null, // codice del video su YouTube, null = nessun trailer
		isLoading: true,
		fetchError: null,
		show: false, // true dopo il clic su "Guarda il trailer"
	};

	controller = null;

	getTrailer = async () => {
		this.controller = new AbortController();
		const { signal } = this.controller;
		try {
			const found = await checkTmdb(
				await fetch(
					tmdbUrl(`find/${this.props.imdbID}`, { external_source: 'imdb_id' }),
					{ signal },
				),
			);
			const type = found.movie_results.length > 0 ? 'movie' : 'tv';
			const result = found[`${type}_results`][0];
			if (!result) return; // Titolo non presente su TMDB: videoKey resta null

			const data = await checkTmdb(
				await fetch(
					tmdbUrl(`${type}/${result.id}/videos`, {
						include_video_language: 'it,en',
					}),
					{ signal },
				),
			);
			const trailers = data.results.filter(
				(video) => video.site === 'YouTube' && video.type === 'Trailer',
			);
			const trailer =
				trailers.find((video) => video.iso_639_1 === 'it') ?? trailers[0];
			this.setState({ videoKey: trailer?.key ?? null });
		} catch (err) {
			if (err.name !== 'AbortError') this.setState({ fetchError: err.message });
		} finally {
			if (!signal.aborted) this.setState({ isLoading: false });
		}
	};

	componentDidMount() {
		if (TMDB_KEY) this.getTrailer();
	}

	componentWillUnmount() {
		this.controller?.abort();
	}

	render() {
		const { videoKey, isLoading, fetchError, show } = this.state;

		if (!TMDB_KEY) {
			return (
				<ErrorAlert message='manca VITE_TMDB_KEY nel file .env (poi riavvia npm run dev)' />
			);
		}
		if (isLoading) return <Loading />;
		if (fetchError) return <ErrorAlert message={`trailer: ${fetchError}`} />;
		if (!videoKey) {
			return <p className='small text-secondary mb-0'>Trailer non disponibile.</p>;
		}

		return show ? (
			<Ratio aspectRatio='16x9'>
				{/* youtube-nocookie: il player di YouTube senza cookie finché non si guarda */}
				<iframe
					src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1`}
					title={`Trailer di ${this.props.title}`}
					allow='autoplay; encrypted-media; picture-in-picture'
					allowFullScreen
				/>
			</Ratio>
		) : (
			<Button
				variant='outline-light'
				className='rounded-0'
				onClick={() => this.setState({ show: true })}
			>
				<BsPlayFill /> Guarda il trailer
			</Button>
		);
	}
}

export default Trailer;
