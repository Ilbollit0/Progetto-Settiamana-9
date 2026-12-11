import { Component } from 'react';
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { BsPlusLg, BsTrash } from 'react-icons/bs';

const initialForm = {
	name: '',
	kids: false,
};

// Schermata "Chi vuole guardare?": compare all'avvio e cliccando l'icona del profilo.
// Props: profiles ({ id, name, avatar, color, kids }), onSelect (sceglie un profilo),
// onAdd (nuovo profilo { name, kids }), onDelete (id del profilo da eliminare)
class ProfileGate extends Component {
	state = {
		form: initialForm,
		isAdding: false, // true = mostra il modulo per un nuovo profilo
		isManaging: false, // true = cliccando un profilo lo elimino invece di sceglierlo
	};

	// Un solo handler: per la checkbox il valore è checked, per il testo è value
	handleChange = (e) => {
		const { name, value, type, checked } = e.target;
		this.setState((prevState) => ({
			form: { ...prevState.form, [name]: type === 'checkbox' ? checked : value },
		}));
	};

	handleSubmit = (e) => {
		e.preventDefault();
		this.props.onAdd({ ...this.state.form, name: this.state.form.name.trim() });
		this.setState({ form: initialForm, isAdding: false });
	};

	handleProfileClick = (profile) => {
		const { onSelect, onDelete } = this.props;
		if (this.state.isManaging) onDelete(profile.id);
		else onSelect(profile);
	};

	render() {
		const { profiles } = this.props;
		const { form, isAdding, isManaging } = this.state;
		// Deve restare almeno un profilo
		const canDelete = profiles.length > 1;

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
								onClick={() => this.handleProfileClick(profile)}
							>
								<span
									className='profile-avatar'
									style={{ backgroundColor: profile.color }}
								>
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
							<button
								type='button'
								className='profile-tile'
								onClick={() => this.setState({ isAdding: true })}
							>
								<span className='profile-avatar profile-add'>
									<BsPlusLg aria-hidden='true' />
								</span>
								<span className='d-block mt-2'>Aggiungi profilo</span>
							</button>
						</Col>
					)}
				</Row>

				{isAdding && (
					<Form
						onSubmit={this.handleSubmit}
						className='profile-form mx-auto mb-4 text-start'
					>
						<Form.Group className='mb-2' controlId='profile-name'>
							<Form.Label>Nome del profilo</Form.Label>
							<Form.Control
								name='name'
								value={form.name}
								onChange={this.handleChange}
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
							onChange={this.handleChange}
							className='mb-3'
						/>
						<div className='d-flex gap-2'>
							<Button type='submit' variant='light' className='rounded-0'>
								Salva
							</Button>
							<Button
								variant='outline-light'
								className='rounded-0'
								onClick={() => this.setState({ form: initialForm, isAdding: false })}
							>
								Annulla
							</Button>
						</div>
					</Form>
				)}

				{!isAdding && (
					<Button
						variant='outline-secondary'
						className='rounded-0'
						onClick={() => this.setState({ isManaging: !isManaging })}
					>
						{isManaging ? 'Fine' : 'Gestisci profili'}
					</Button>
				)}
			</Container>
		);
	}
}

export default ProfileGate;
