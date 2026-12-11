import { Component } from 'react';
import { COMMENTS_URL, TOKEN, authHeaders } from '../config';
import CommentList from './CommentList';
import AddComment from './AddComment';
import Loading from './Loading';
import ErrorAlert from './ErrorAlert';

class CommentArea extends Component {
	state = {
		comments: [],
		isLoading: false,
		fetchError: null,
	};

	controller = null; // Per annullare la richiesta se il component viene smontato

	// GET: recensioni del film aperto nella modale
	getComments = async () => {
		this.controller?.abort();
		this.controller = new AbortController();
		const { signal } = this.controller;

		this.setState({ isLoading: true, fetchError: null });

		try {
			const response = await fetch(COMMENTS_URL + this.props.elementId, {
				headers: authHeaders(),
				signal,
			});
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			this.setState({ comments: await response.json() });
		} catch (err) {
			if (err.name !== 'AbortError')
				this.setState({ fetchError: err.message });
		} finally {
			if (!signal.aborted) this.setState({ isLoading: false });
		}
	};

	// Dopo una POST riuscita aggiungo la recensione senza mutare lo stato
	addComment = (newComment) => {
		this.setState((prevState) => ({
			comments: [...prevState.comments, newComment],
		}));
	};

	// EXTRA - DELETE: elimina una recensione
	deleteComment = async (commentId) => {
		this.setState({ fetchError: null });
		try {
			const response = await fetch(COMMENTS_URL + commentId, {
				method: 'DELETE',
				headers: authHeaders(),
			});
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			this.setState((prevState) => ({
				comments: prevState.comments.filter((c) => c._id !== commentId),
			}));
		} catch (err) {
			this.setState({
				fetchError: `Cancellazione non riuscita: ${err.message}`,
			});
		}
	};

	componentDidMount() {
		this.getComments();
	}

	componentWillUnmount() {
		this.controller?.abort();
	}

	render() {
		const { comments, isLoading, fetchError } = this.state;

		if (!TOKEN) {
			return (
				<ErrorAlert message='manca VITE_API_TOKEN nel file .env (poi riavvia npm run dev)' />
			);
		}

		return (
			<div>
				<h6>Recensioni</h6>
				{isLoading && <Loading />}
				{fetchError && <ErrorAlert message={fetchError} />}
				{!isLoading && !fetchError && comments.length === 0 && (
					<p className='small text-secondary'>
						Nessuna recensione: scrivi la prima!
					</p>
				)}
				<CommentList
					comments={comments}
					onDelete={this.deleteComment}
				/>
				<AddComment elementId={this.props.elementId} onAdded={this.addComment} />
			</div>
		);
	}
}

export default CommentArea;
