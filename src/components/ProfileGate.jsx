import { useState } from 'react';
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { BsPlusLg, BsTrash } from 'react-icons/bs';
import { useNavigate } from 'react-router';

const initialForm = {
	name: '',
	kids: false,
};

// Pagina /profiles, "Chi vuole guardare?": compare all'avvio e cliccando l'icona del profilo.
// Props: profiles ({ id, name, avatar, color, kids }), onSelect (sceglie un profilo),
// onAdd (nuovo profilo { name, kids }), onDelete (id del profilo da eliminare)
const ProfileGate = ({ profiles, onSelect, onAdd, onDelete }) => {
	const [form, setForm] = useState(initialForm);
	const [isAdding, setIsAdding] = useState(false); // true = mostra il modulo per un nuovo profilo
	const [isManaging, setIsManaging] = useState(false); // true = cliccando un profilo lo elimino
	const navigate = useNavigate();

	// Deve restare almeno un profilo
	const canDelete = profiles.length > 1;

	// Un solo handler: per la checkbox il valore è checked, per il testo è value
	const handleChange = (e) => {
		const { name, value, type, checked } = e.target;
		setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		onAdd({ ...form, name: form.name.trim() });
		closeForm();
	};

	const closeForm = () => {
		setForm(initialForm);
		setIsAdding(false);
	};

	const handleProfileClick = (profile) => {
		if (isManaging) {
			onDelete(profile.id);
			return;
		}
		onSelect(profile);
		// replace: con il tasto indietro non si torna alla scelta del profilo
		navigate('/', { replace: true });
	};

	return (
		<Container className='text-center py-5'>
			<p className='netflix-logo fs-2 mb-5'>NETFLIX</p>
			<h1 className='mb-4'>
				{isManaging ? 'Quale profilo vuoi eliminare?' : 'Chi vuole guardare?'}
			</h1>
			<Row className='justify-content-center g-4 mb-4'>
				{profiles.map((profile) => (
					<Col xs={6} sm={4} md={3} lg={2} key={profile.id}>
						<button
							type='button'
							className='profile-tile'
							disabled={isManaging && !canDelete}
							onClick={() => handleProfileClick(profile)}
						>
							<span className='profile-avatar' style={{ backgroundColor: profile.color }}>
								{isManaging ? <BsTrash aria-hidden='true' /> : profile.avatar}
							</span>
							<span className='d-block mt-2'>
								{isManaging ? `Elimina ${profile.name}` : profile.name}
							</span>
						</button>
					</Col>
				))}
				{!isManaging && !isAdding && (
					<Col xs={6} sm={4} md={3} lg={2}>
						<button type='button' className='profile-tile' onClick={() => setIsAdding(true)}>
							<span className='profile-avatar profile-add'>
								<BsPlusLg aria-hidden='true' />
							</span>
							<span className='d-block mt-2'>Aggiungi profilo</span>
						</button>
					</Col>
				)}
			</Row>

			{isAdding && (
				<Form onSubmit={handleSubmit} className='profile-form mx-auto mb-4 text-start'>
					<Form.Group className='mb-2' controlId='profile-name'>
						<Form.Label>Nome del profilo</Form.Label>
						<Form.Control
							name='name'
							value={form.name}
							onChange={handleChange}
							maxLength={20}
							required
							autoFocus
						/>
					</Form.Group>
					<Form.Check
						id='profile-kids'
						name='kids'
						label='Profilo bambini'
						checked={form.kids}
						onChange={handleChange}
						className='mb-3'
					/>
					<div className='d-flex gap-2'>
						<Button type='submit' variant='light' className='rounded-0'>
							Salva
						</Button>
						<Button variant='outline-light' className='rounded-0' onClick={closeForm}>
							Annulla
						</Button>
					</div>
				</Form>
			)}

			{!isAdding && (
				<Button
					variant='outline-secondary'
					className='rounded-0'
					onClick={() => setIsManaging((prev) => !prev)}
				>
					{isManaging ? 'Fine' : 'Gestisci profili'}
				</Button>
			)}
		</Container>
	);
};

export default ProfileGate;
