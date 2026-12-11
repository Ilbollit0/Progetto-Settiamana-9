import { useState } from 'react';
import { Button, Ratio } from 'react-bootstrap';
import { BsPlayFill } from 'react-icons/bs';
import { TMDB_KEY, checkTmdb, tmdbUrl } from '../config';
import { useFetch } from '../hooks/useFetch';
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';

// Trailer di un film o di una serie, cercato su TMDB in due passi:
// 1. find/{imdbID}  -> id del film (movie_results) o della serie (tv_results) su TMDB
// 2. {tipo}/{id}/videos -> video su YouTube; preferisco il trailer in italiano
// La seconda richiesta parte solo quando arriva la prima (prima l'url è null).
// Il video si carica solo quando si preme il pulsante.
// Props: imdbID, title (per il titolo dell'iframe, letto dagli screen reader)
const Trailer = ({ imdbID, title }) => {
	const [show, setShow] = useState(false); // true dopo il clic su "Guarda il trailer"

	const found = useFetch(
		TMDB_KEY ? tmdbUrl(`find/${imdbID}`, { external_source: 'imdb_id' }) : null,
		{ check: checkTmdb },
	);
	const type = found.data?.movie_results.length > 0 ? 'movie' : 'tv';
	const result = found.data?.[`${type}_results`][0]; // undefined = titolo non su TMDB

	const videos = useFetch(
		result
			? tmdbUrl(`${type}/${result.id}/videos`, { include_video_language: 'it,en' })
			: null,
		{ check: checkTmdb },
	);
	const trailers = (videos.data?.results ?? []).filter(
		(video) => video.site === 'YouTube' && video.type === 'Trailer',
	);
	const trailer = trailers.find((video) => video.iso_639_1 === 'it') ?? trailers[0];
	const fetchError = found.fetchError ?? videos.fetchError;

	if (!TMDB_KEY) {
		return (
			<ErrorAlert message='manca VITE_TMDB_KEY nel file .env (poi riavvia npm run dev)' />
		);
	}
	if (found.isLoading || videos.isLoading) return <Loading />;
	if (fetchError) return <ErrorAlert message={`trailer: ${fetchError}`} />;
	if (!trailer) {
		return <p className='small text-secondary mb-0'>Trailer non disponibile.</p>;
	}

	return show ? (
		<Ratio aspectRatio='16x9'>
			{/* youtube-nocookie: il player di YouTube senza cookie finché non si guarda */}
			<iframe
				src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1`}
				title={`Trailer di ${title}`}
				allow='autoplay; encrypted-media; picture-in-picture'
				allowFullScreen
			/>
		</Ratio>
	) : (
		<Button variant='outline-light' className='rounded-0' onClick={() => setShow(true)}>
			<BsPlayFill /> Guarda il trailer
		</Button>
	);
};

export default Trailer;
