import { useState } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import { COMMENTS_URL, authHeaders } from '../config';
import ErrorAlert from './ErrorAlert';

const initialState = {
	comment: '',
	rate: '5',
};

// Modulo per una nuova recensione. Props: elementId (imdbID del film),
// onAdded (riceve la recensione salvata, per aggiungerla alla lista)
const AddComment = ({ elementId, onAdded }) => {
	const [review, setReview] = useState(initialState);
	const [isLoading, setIsLoading] = useState(false); // true durante la POST: evita invii doppi
	const [fetchError, setFetchError] = useState(null);
	const [sent, setSent] = useState(false); // true dopo un invio riuscito

	// Un solo handler: il name del campo è la chiave nello stato
	const handleChange = (e) => {
		const { name, value } = e.target;
		setReview((prev) => ({ ...prev, [name]: value }));
	};

	// POST: salva la nuova recensione
	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setFetchError(null);
		setSent(false);
		try {
			const response = await fetch(COMMENTS_URL, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					...authHeaders(),
				},
				// elementId non sta nello stato: si aggiunge all'invio
				body: JSON.stringify({ ...review, rate: Number(review.rate), elementId }),
			});
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			onAdded(await response.json()); // Avvisa il padre (CommentArea)
			setReview(initialState);
			setSent(true);
		} catch (err) {
			setFetchError(err.message);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Form onSubmit={handleSubmit}>
			<Form.Group className='mb-2' controlId='comment'>
				<Form.Label className='small'>La tua recensione</Form.Label>
				<Form.Control
					as='textarea'
					rows={2}
					size='sm'
					name='comment'
					value={review.comment}
					onChange={handleChange}
					required
				/>
			</Form.Group>
			<Form.Group className='mb-2' controlId='rate'>
				<Form.Label className='small'>Voto</Form.Label>
				<Form.Select size='sm' name='rate' value={review.rate} onChange={handleChange}>
					{[1, 2, 3, 4, 5].map((n) => (
						<option key={n} value={n}>
							{n}
						</option>
					))}
				</Form.Select>
			</Form.Group>
			<Button
				type='submit'
				size='sm'
				variant='outline-light'
				className='rounded-0'
				disabled={isLoading}
			>
				{isLoading ? (
					<>
						<Spinner animation='border' size='sm' role='status' className='me-2' />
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
					<ErrorAlert message={`recensione non salvata (${fetchError})`} />
				</div>
			)}
		</Form>
	);
};

export default AddComment;
