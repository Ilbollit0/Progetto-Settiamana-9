import { Button } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router';

// Rotta "*": qualsiasi indirizzo che non corrisponde a nessun'altra rotta
const NotFound = () => {
	const navigate = useNavigate();
	const location = useLocation();

	return (
		<div className='text-center py-5'>
			<h1>Pagina non trovata</h1>
			<p className='text-secondary'>
				La pagina <code>{location.pathname}</code> non esiste.
			</p>
			<div className='d-flex justify-content-center gap-2'>
				<Button
					variant='light'
					className='rounded-0'
					onClick={() => navigate('/')}
				>
					Torna alla Home
				</Button>
				<Button
					variant='outline-light'
					className='rounded-0'
					onClick={() => navigate(-1)}
				>
					Indietro
				</Button>
			</div>
		</div>
	);
};

export default NotFound;
