import { Component } from 'react';
import { Form } from 'react-bootstrap';

// Campo di ricerca della navbar. Il testo sta nel suo stato: quando MyNav lo
// nasconde (modalità bambini) viene smontato e alla ricomparsa riparte vuoto.
// Props: onSearch (funzione di App che riceve il testo cercato)
class SearchForm extends Component {
	state = {
		search: '',
	};

	handleChange = (e) => {
		const { name, value } = e.target;
		this.setState({ [name]: value });
	};

	// Invio: passo il testo ad App. Testo vuoto = nascondo i risultati
	handleSubmit = (e) => {
		e.preventDefault();
		this.props.onSearch(this.state.search.trim());
	};

	render() {
		return (
			<Form onSubmit={this.handleSubmit}>
				<Form.Control
					type='search'
					size='sm'
					name='search'
					value={this.state.search}
					onChange={this.handleChange}
					placeholder='Cerca e premi Invio'
					aria-label='Cerca un film'
				/>
			</Form>
		);
	}
}

export default SearchForm;
