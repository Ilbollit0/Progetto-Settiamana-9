import { Component } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import { COMMENTS_URL, authHeaders } from '../config';
import ErrorAlert from './ErrorAlert';

const initialState = {
	comment: '',
	rate: '5',
};

class AddComment extends Component {
	state = {
		review: initialState,
		isLoading: false, // true durante la POST: evita invii doppi
		fetchError: null,
		sent: false, // true dopo un invio riuscito: mostra il messaggio di conferma
	};

	// Un solo handler: il name del campo è la chiave nello stato
	handleChange = (e) => {
		const { name, value } = e.target;
		this.setState((prevState) => ({
			review: {
				...prevState.review,
				[name]: value,
			},
		}));
	};

	// POST: salva la nuova recensione
	handleSubmit = async (e) => {
		e.preventDefault();
		this.setState({ isLoading: true, fetchError: null, sent: false });
		try {
			const response = await fetch(COMMENTS_URL, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					...authHeaders(),
				},
				body: JSON.stringify({
					comment: this.state.review.comment,
					rate: Number(this.state.review.rate),
					elementId: this.props.elementId,
				}),
			});
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const newComment = await response.json();
			this.props.onAdded(newComment); // Avvisa il padre (CommentArea)
			this.setState({ review: initialState, sent: true });
		} catch (err) {
			this.setState({ fetchError: err.message });
		} finally {
			this.setState({ isLoading: false });
		}
	};

	render() {
		const { review, isLoading, fetchError, sent } = this.state;
		const { elementId } = this.props;

		return (
			<Form onSubmit={this.handleSubmit}>
				<Form.Group className='mb-2' controlId={`comment-${elementId}`}>
					<Form.Label className='small'>La tua recensione</Form.Label>
					<Form.Control
						as='textarea'
						rows={2}
						size='sm'
						name='comment'
						value={review.comment}
						onChange={this.handleChange}
						required
					/>
				</Form.Group>
				<Form.Group className='mb-2' controlId={`rate-${elementId}`}>
					<Form.Label className='small'>Voto</Form.Label>
					<Form.Select
						size='sm'
						name='rate'
						value={review.rate}
						onChange={this.handleChange}
					>
						{[1, 2, 3, 4, 5].map((n) => (
							<option key={n} value={n}>
								{n}
							</option>
						))}
					</Form.Select>
				</Form.Group>
				<Button type='submit' size='sm' variant='outline-light' className='rounded-0' disabled={isLoading}>
					{isLoading ? (
						<>
							<Spinner
								animation='border'
								size='sm'
								role='status'
								className='me-2'
							/>
							Invio...
						</>
					) : (
						'Invia'
					)}
				</Button>
				{sent && (
					<Alert variant='success' className='small mt-2'>
						Recensione inviata!
					</Alert>
				)}
				{fetchError && (
					<div className='mt-2'>
						<ErrorAlert
							message={`recensione non salvata (${fetchError})`}
						/>
					</div>
				)}
			</Form>
		);
	}
}

export default AddComment;
