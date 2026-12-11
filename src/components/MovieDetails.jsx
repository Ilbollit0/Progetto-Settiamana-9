import { Component } from 'react';
import { Col, Row } from 'react-bootstrap';
import { checkOmdb, omdbUrl } from '../config';
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';

// Le informazioni da mostrare: [etichetta, campo della risposta di OMDb]
const fields = [
	['Anno', 'Year'],
	['Durata', 'Runtime'],
	['Genere', 'Genre'],
	['Regia', 'Director'],
	['Cast', 'Actors'],
	['Voto IMDb', 'imdbRating'],
];

// Dettagli di un film: montato all'apertura della modale (componentDidMount → fetch)
// e smontato alla chiusura (componentWillUnmount → abort della richiesta)
class MovieDetails extends Component {
	state = {
		movie: null,
		isLoading: true,
		fetchError: null,
	};

	controller = null;

	getDetails = async () => {
		this.controller = new AbortController();
		const { signal } = this.controller;
		try {
			const response = await fetch(
				omdbUrl({ i: this.props.imdbID, plot: 'full' }),
				{ signal },
			);
			this.setState({ movie: checkOmdb(await response.json()) });
		} catch (err) {
			if (err.name !== 'AbortError') this.setState({ fetchError: err.message });
		} finally {
			if (!signal.aborted) this.setState({ isLoading: false });
		}
	};

	componentDidMount() {
		this.getDetails();
	}

	componentWillUnmount() {
		this.controller?.abort();
	}

	render() {
		const { movie, isLoading, fetchError } = this.state;

		if (isLoading) return <Loading />;
		if (fetchError) return <ErrorAlert message={fetchError} />;

		return (
			<Row className='g-3'>
				<Col md={4}>
					<img src={movie.Poster} alt={movie.Title} className='img-fluid w-100' />
				</Col>
				<Col md={8}>
					<p>{movie.Plot}</p>
					{/* OMDb scrive 'N/A' quando un dato manca: quei campi li salto */}
					{fields
						.filter(([, key]) => movie[key] !== 'N/A')
						.map(([label, key]) => (
							<p key={key} className='small mb-1'>
								<strong>{label}:</strong> {movie[key]}
							</p>
						))}
				</Col>
			</Row>
		);
	}
}

export default MovieDetails;
