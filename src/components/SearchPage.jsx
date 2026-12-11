import { Navigate, useSearchParams } from 'react-router';
import { useGenreParam } from '../hooks/useGenreParam';
import PageHeader from './PageHeader';
import Gallery from './Gallery';

// Pagina /search?q=titolo: il testo cercato si legge dalla query string
// con useSearchParams. Props: kids, view, onViewChange
const SearchPage = ({ kids, view, onViewChange }) => {
	const [params] = useSearchParams();
	const q = params.get('q') ?? '';
	const [genre, setGenre] = useGenreParam();

	// OMDb non filtra per età: i profili bambini non possono cercare
	if (kids) return <Navigate to='/' replace />;

	return (
		<>
			<PageHeader
				title='Ricerca'
				view={view}
				onViewChange={onViewChange}
				showGenres
				genre={genre}
				onGenreChange={setGenre}
			/>
			{q ? (
				// key={q}: una nuova ricerca rimonta la galleria e riparte da pagina 1
				<Gallery
					key={q}
					title={`Risultati per "${q}"`}
					query={q}
					view={view}
					genre={genre}
					loadMore
				/>
			) : (
				<p className='text-secondary'>
					Scrivi un titolo nella barra di ricerca e premi Invio.
				</p>
			)}
		</>
	);
};

export default SearchPage;
