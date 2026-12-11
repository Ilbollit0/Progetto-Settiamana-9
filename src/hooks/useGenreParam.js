import { useSearchParams } from 'react-router';

// Il genere scelto nel menu Genres sta nell'URL (?genre=Comedy): resta ricaricando
// la pagina e il link si può condividere. Gli altri parametri (es. ?q= della
// ricerca) non vengono toccati. Si usa come useState: const [genre, setGenre] = ...
export const useGenreParam = () => {
	const [params, setParams] = useSearchParams();

	const setGenre = (genre) => {
		setParams((prev) => {
			const next = new URLSearchParams(prev);
			if (genre) next.set('genre', genre);
			else next.delete('genre'); // null = All genres
			return next;
		});
	};

	return [params.get('genre'), setGenre];
};
