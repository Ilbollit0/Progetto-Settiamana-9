import { Button, Col, Row } from 'react-bootstrap';
import { BsArrowLeft, BsCheckLg, BsPlusLg } from 'react-icons/bs';
import { useNavigate, useParams } from 'react-router';
import { OMDB_KEY, checkOmdb, omdbUrl } from '../config';
import { useFetch } from '../hooks/useFetch';
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';
import Trailer from './Trailer';
import CommentArea from './CommentArea';

// Le informazioni da mostrare: [etichetta, campo della risposta di OMDb]
const fields = [
	['Anno', 'Year'],
	['Durata', 'Runtime'],
	['Genere', 'Genre'],
	['Regia', 'Director'],
	['Cast', 'Actors'],
	['Voto IMDb', 'imdbRating'],
];

// Rotta dinamica /movie/:imdbID: dettagli, trailer, recensioni e My List di un film.
// Props: myList, onToggleMyList (aggiungi/togli da My List)
const MoviePage = ({ myList, onToggleMyList }) => {
	// I parametri della rotta sono stringhe: l'imdbID lo è già (es. "tt0241527")
	const { imdbID } = useParams();
	const navigate = useNavigate();
	const {
		data: movie,
		isLoading,
		fetchError,
	} = useFetch(OMDB_KEY ? omdbUrl({ i: imdbID, plot: 'full' }) : null, {
		check: checkOmdb,
	});

	const inMyList = myList.some((saved) => saved.imdbID === imdbID);

	// "Indietro" come il tasto del browser: torna alla pagina da cui si è arrivati
	const backButton = (
		<Button
			variant='link'
			className='text-light text-decoration-none px-0 my-3'
			onClick={() => navigate(-1)}
		>
			<BsArrowLeft /> Indietro
		</Button>
	);

	if (!OMDB_KEY) {
		return <ErrorAlert message='manca VITE_OMDB_KEY nel file .env (poi riavvia npm run dev)' />;
	}
	if (isLoading) return <Loading />;
	// Es. /movie/abc: OMDb risponde "Incorrect IMDb ID."
	if (fetchError) {
		return (
			<>
				{backButton}
				<ErrorAlert message={fetchError} />
			</>
		);
	}

	return (
		<>
			{backButton}
			<Row className='g-4 mb-4'>
				<Col md={4} lg={3}>
					{movie.Poster !== 'N/A' && (
						<img src={movie.Poster} alt={movie.Title} className='img-fluid w-100' />
					)}
				</Col>
				<Col md={8} lg={9}>
					<h1 className='h2'>{movie.Title}</h1>
					<p>{movie.Plot}</p>
					{/* OMDb scrive 'N/A' quando un dato manca: quei campi li salto */}
					{fields
						.filter(([, key]) => movie[key] !== 'N/A')
						.map(([label, key]) => (
							<p key={key} className='small mb-1'>
								<strong>{label}:</strong> {movie[key]}
							</p>
						))}
					<Button
						variant={inMyList ? 'light' : 'outline-light'}
						className='rounded-0 mt-3'
						aria-pressed={inMyList}
						// In My List salvo solo i campi che servono alle locandine
						onClick={() =>
							onToggleMyList({
								imdbID: movie.imdbID,
								Title: movie.Title,
								Poster: movie.Poster,
							})
						}
					>
						{inMyList ? <BsCheckLg /> : <BsPlusLg />}{' '}
						{inMyList ? 'Togli dalla lista' : 'Aggiungi alla lista'}
					</Button>
				</Col>
			</Row>
			<Trailer imdbID={imdbID} title={movie.Title} />
			<hr />
			{/* Le recensioni usano l'imdbID del film come elementId nelle API di Strive */}
			<CommentArea elementId={imdbID} />
		</>
	);
};

export default MoviePage;
