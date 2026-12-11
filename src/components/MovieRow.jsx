import { Col, Row } from 'react-bootstrap';

// Colonne per ogni vista (xs telefono ... lg desktop). Bootstrap arriva
// al massimo a 6 colonne per riga (row-cols-6), per questo small = 6.
const columns = {
	large: { xs: 1, sm: 2, md: 3, lg: 4 },
	small: { xs: 2, sm: 3, md: 4, lg: 6 },
};

// Disegna le locandine ricevute: lo usano Gallery (film da OMDb) e My List
// (film salvati). Props: movies, view ('large'/'small'), onSelect (clic → dettagli),
// oneRow (true = tanti film quante colonne su desktop, così resta una riga sola)
const MovieRow = ({ movies, view, onSelect, oneRow = false }) => {
	const cols = columns[view];
	const shown = oneRow ? movies.slice(0, cols.lg) : movies;

	return (
		<Row {...cols} className='g-2'>
			{shown.map((movie) => (
				<Col key={movie.imdbID}>
					<img
						src={movie.Poster}
						alt={movie.Title}
						className='poster img-fluid w-100'
						role='button'
						onClick={() => onSelect(movie)}
					/>
				</Col>
			))}
		</Row>
	);
};

export default MovieRow;
