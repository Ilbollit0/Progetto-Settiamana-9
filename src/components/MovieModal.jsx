import { Button, Modal } from 'react-bootstrap';
import { BsCheckLg, BsPlusLg } from 'react-icons/bs';
import MovieDetails from './MovieDetails';
import CommentArea from './CommentArea';
import Trailer from './Trailer';

// Modale del film cliccato. Props: movie (oppure null = chiusa), inMyList,
// onHide (chiudi), onToggleMyList (aggiungi/togli da My List).
// MovieDetails, Trailer e CommentArea vengono montati all'apertura (fetch) e smontati alla chiusura.
// Le recensioni usano l'imdbID del film come elementId nelle API di Strive
const MovieModal = ({ movie, inMyList, onHide, onToggleMyList }) => {
	return (
		<Modal
			show={movie !== null}
			onHide={onHide}
			size='lg'
			centered
			scrollable
			data-bs-theme='dark'
		>
			<Modal.Header closeButton>
				<Modal.Title className='fs-5'>{movie?.Title}</Modal.Title>
			</Modal.Header>
			{movie && (
				<>
					<Modal.Body>
						<MovieDetails imdbID={movie.imdbID} />
						<div className='mt-3'>
							<Trailer imdbID={movie.imdbID} title={movie.Title} />
						</div>
						<hr />
						<CommentArea elementId={movie.imdbID} />
					</Modal.Body>
					<Modal.Footer>
						<Button
							variant={inMyList ? 'light' : 'outline-light'}
							className='rounded-0'
							aria-pressed={inMyList}
							onClick={() => onToggleMyList(movie)}
						>
							{inMyList ? (
								<>
									<BsCheckLg /> Togli dalla lista
								</>
							) : (
								<>
									<BsPlusLg /> Aggiungi alla lista
								</>
							)}
						</Button>
					</Modal.Footer>
				</>
			)}
		</Modal>
	);
};

export default MovieModal;
