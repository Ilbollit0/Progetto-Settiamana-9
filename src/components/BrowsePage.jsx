import { useGenreParam } from '../hooks/useGenreParam';
import PageHeader from './PageHeader';
import Gallery from './Gallery';

// Le saghe da mostrare: per aggiungerne una basta una riga qui
const sagas = ['Harry Potter', 'Avengers', 'Star Wars'];
// Bambini: una lista sola con queste ricerche unite, tenendo solo i film d'animazione.
// Provato su OMDb: così sparisce per esempio "2012: Ice Age", un film catastrofico
const kidsSagas = ['Madagascar', 'Despicable Me', 'Ice Age'];

// Pagina con le gallerie: Home, TV Shows, Movies, Recently Added e Kids.
// Props: title, kids (modalità bambini), view, onViewChange
const BrowsePage = ({ title, kids, view, onViewChange }) => {
	const [genre, setGenre] = useGenreParam();

	return (
		<>
			<PageHeader
				title={kids ? 'Kids' : title}
				view={view}
				onViewChange={onViewChange}
				showGenres={!kids} // ai bambini niente menu Genres
				genre={genre}
				onGenreChange={setGenre}
			/>
			{kids ? (
				<Gallery
					title='Tutti i film'
					query={kidsSagas}
					view={view}
					genre='Animation'
				/>
			) : (
				sagas.map((saga) => (
					<Gallery
						key={saga}
						title={saga}
						query={saga}
						view={view}
						genre={genre}
						oneRow
					/>
				))
			)}
		</>
	);
};

export default BrowsePage;
