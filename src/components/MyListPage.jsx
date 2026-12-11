import PageHeader from './PageHeader';
import MovieRow from './MovieRow';

// Pagina /my-list: i film salvati dal profilo attivo.
// Il menu Genres qui non c'è: i film salvati non hanno il genere.
// Props: myList, view, onViewChange
const MyListPage = ({ myList, view, onViewChange }) => {
	return (
		<>
			<PageHeader title='My List' view={view} onViewChange={onViewChange} />
			{myList.length > 0 ? (
				<MovieRow movies={myList} view={view} />
			) : (
				<p className='text-secondary'>
					La tua lista è vuota: apri un film e premi "Aggiungi alla lista".
				</p>
			)}
		</>
	);
};

export default MyListPage;
