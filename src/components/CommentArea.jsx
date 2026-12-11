import { useState } from 'react';
import { COMMENTS_URL, TOKEN, authHeaders } from '../config';
import { useFetch } from '../hooks/useFetch';
import CommentList from './CommentList';
import AddComment from './AddComment';
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';

// Fuori dal componente: useFetch lo usa come dipendenza, deve restare lo stesso oggetto
const headers = authHeaders();

// Recensioni di un film. Props: elementId (l'imdbID del film)
const CommentArea = ({ elementId }) => {
	// GET: recensioni del film (niente richiesta se manca il token)
	const {
		data,
		setData,
		isLoading,
		fetchError,
	} = useFetch(TOKEN ? COMMENTS_URL + elementId : null, { headers });
	const comments = data ?? [];
	const [deleteError, setDeleteError] = useState(null);

	// Dopo una POST riuscita aggiungo la recensione senza mutare lo stato
	const addComment = (newComment) => {
		setData((prev) => [...prev, newComment]);
	};

	// EXTRA - DELETE: elimina una recensione
	const deleteComment = async (commentId) => {
		setDeleteError(null);
		try {
			const response = await fetch(COMMENTS_URL + commentId, {
				method: 'DELETE',
				headers,
			});
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			setData((prev) => prev.filter((c) => c._id !== commentId));
		} catch (err) {
			setDeleteError(`Cancellazione non riuscita: ${err.message}`);
		}
	};

	if (!TOKEN) {
		return (
			<ErrorAlert message='manca VITE_API_TOKEN nel file .env (poi riavvia npm run dev)' />
		);
	}

	const error = fetchError ?? deleteError;

	return (
		<div>
			<h6>Recensioni</h6>
			{isLoading && <Loading />}
			{error && <ErrorAlert message={error} />}
			{!isLoading && !error && comments.length === 0 && (
				<p className='small text-secondary'>Nessuna recensione: scrivi la prima!</p>
			)}
			<CommentList comments={comments} onDelete={deleteComment} />
			{/* key: cambiando film il modulo riparte vuoto */}
			<AddComment key={elementId} elementId={elementId} onAdded={addComment} />
		</div>
	);
};

export default CommentArea;
