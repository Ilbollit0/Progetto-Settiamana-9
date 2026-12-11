import { useState } from 'react';
import { Form } from 'react-bootstrap';
import { useNavigate } from 'react-router';

// Campo di ricerca della navbar: all'invio porta alla pagina /search?q=testo.
// Testo vuoto = torno alla Home
const SearchForm = () => {
	const [search, setSearch] = useState('');
	const navigate = useNavigate();

	const handleSubmit = (e) => {
		e.preventDefault();
		const q = search.trim();
		// URLSearchParams codifica gli spazi e i caratteri speciali del testo
		navigate(q ? `/search?${new URLSearchParams({ q })}` : '/');
	};

	return (
		<Form onSubmit={handleSubmit}>
			<Form.Control
				type='search'
				size='sm'
				value={search}
				onChange={(e) => setSearch(e.target.value)}
				placeholder='Cerca e premi Invio'
				aria-label='Cerca un film'
			/>
		</Form>
	);
};

export default SearchForm;
