import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import { BsBellFill, BsPersonFill } from 'react-icons/bs';
import { Link, NavLink, useNavigate } from 'react-router';
import { navLinks } from '../../pages';
import SearchForm from '../SearchForm';

// Props: isKids (modalità bambini accesa), profile (profilo attivo)
const MyNav = ({ isKids, profile }) => {
	const navigate = useNavigate();

	return (
		<Navbar expand='lg' data-bs-theme='dark' className='netflix-nav'>
			<Container fluid>
				<Navbar.Brand as={Link} to='/' className='netflix-logo'>
					NETFLIX
				</Navbar.Brand>
				<Navbar.Toggle aria-controls='main-navbar' />
				<Navbar.Collapse id='main-navbar'>
					{/* NavLink aggiunge da solo la classe active al link della pagina attuale.
					    end: "/" è attivo solo sulla Home, non su ogni pagina che inizia con "/" */}
					<Nav className='me-auto fw-bold'>
						{navLinks.map(({ to, label }) => (
							<Nav.Link key={to} as={NavLink} to={to} end>
								{label}
							</Nav.Link>
						))}
					</Nav>
					<div className='d-flex align-items-center gap-3'>
						{/* OMDb non filtra per età: in modalità bambini niente ricerca libera */}
						{!isKids && <SearchForm />}
						{/* Bottone che naviga da codice: accende (/kids) o spegne (/) i bambini */}
						<Button
							variant='link'
							size='sm'
							className={isKids ? 'kids-toggle' : 'text-light text-decoration-none'}
							aria-pressed={isKids}
							disabled={profile.kids}
							title={profile.kids ? 'Profilo bambini' : undefined}
							onClick={() => navigate(isKids ? '/' : '/kids')}
						>
							KIDS
						</Button>
						<BsBellFill aria-label='Notifiche' />
						{/* Torna alla schermata "Chi vuole guardare?" */}
						<Link
							to='/profiles'
							className='text-light'
							aria-label={`Profilo ${profile.name}: cambia profilo`}
							title={profile.name}
						>
							<BsPersonFill />
						</Link>
					</div>
				</Navbar.Collapse>
			</Container>
		</Navbar>
	);
};

export default MyNav;
