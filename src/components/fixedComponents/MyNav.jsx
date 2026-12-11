import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import { BsBellFill, BsPersonFill } from 'react-icons/bs';
import SearchForm from '../SearchForm';

// Link della navbar: aggiungerne uno = aggiungere una stringa
const links = ['Home', 'TV Shows', 'Movies', 'Recently Added', 'My List'];

// Props: page (link da evidenziare), onNavigate (clic su un link), onSearch (ricerca),
// isKids (modalità bambini accesa), kidsLocked (profilo bambini: KIDS non si spegne),
// onToggleKids (clic su KIDS), profile (profilo attivo), onChangeProfile (clic sull'icona)
const MyNav = ({
	page,
	onNavigate,
	onSearch,
	isKids,
	kidsLocked,
	onToggleKids,
	profile,
	onChangeProfile,
}) => {
	return (
		<Navbar expand='lg' data-bs-theme='dark' className='netflix-nav'>
			<Container fluid>
				<Navbar.Brand href='#' className='netflix-logo'>
					NETFLIX
				</Navbar.Brand>
				<Navbar.Toggle aria-controls='main-navbar' />
				<Navbar.Collapse id='main-navbar'>
					{/* activeKey = link evidenziato; onSelect = clic su un link */}
					<Nav
						className='me-auto fw-bold'
						activeKey={page}
						onSelect={onNavigate}
					>
						{links.map((link) => (
							<Nav.Link key={link} eventKey={link}>
								{link}
							</Nav.Link>
						))}
					</Nav>
					<div className='d-flex align-items-center gap-3'>
						{/* OMDb non filtra per età: in modalità bambini niente ricerca libera */}
						{!isKids && <SearchForm onSearch={onSearch} />}
						<Button
							variant='link'
							size='sm'
							className={isKids ? 'kids-toggle' : 'text-light text-decoration-none'}
							aria-pressed={isKids}
							disabled={kidsLocked}
							title={kidsLocked ? 'Profilo bambini' : undefined}
							onClick={onToggleKids}
						>
							KIDS
						</Button>
						<BsBellFill aria-label='Notifiche' />
						{/* Torna alla schermata "Chi vuole guardare?" */}
						<Button
							variant='link'
							className='text-light p-0'
							aria-label={`Profilo ${profile.name}: cambia profilo`}
							title={profile.name}
							onClick={onChangeProfile}
						>
							<BsPersonFill />
						</Button>
					</div>
				</Navbar.Collapse>
			</Container>
		</Navbar>
	);
};

export default MyNav;
