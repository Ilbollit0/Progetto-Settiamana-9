import { Col, Row } from 'react-bootstrap';
import { Link, useLocation } from 'react-router';

// Colonne per ogni vista (xs telefono ... lg desktop). Bootstrap arriva
// al massimo a 6 colonne per riga (row-cols-6), per questo small = 6.
const columns = {
	large: { xs: 1, sm: 2, md: 3, lg: 4 },
	small: { xs: 2, sm: 3, md: 4, lg: 6 },
};

// Disegna le locandine ricevute: lo usano Gallery (film da OMDb) e My List
// (film salvati). Ogni locandina è un Link alla pagina del film.
// Props: movies, view ('large'/'small'),
// oneRow (true = tanti film quante colonne su desktop, così resta una riga sola)
const MovieRow = ({ movies, view, oneRow = false }) => {
	// state: la pagina del film sa da dove arrivo (es. '/kids' → colori bambini)
	const { pathname } = useLocation();
	const cols = columns[view];
	const shown = oneRow ? movies.slice(0, cols.lg) : movies;

	return (
		<Row {...cols} className='g-2'>
			{shown.map((movie) => (
				<Col key={movie.imdbID}>
					<Link to={`/movie/${movie.imdbID}`} state={{ from: pathname }}>
						<img
							src={movie.Poster}
							alt={movie.Title}
							className='poster img-fluid w-100'
						/>
					</Link>
				</Col>
			))}
		</Row>
	);
};

export default MovieRow;
