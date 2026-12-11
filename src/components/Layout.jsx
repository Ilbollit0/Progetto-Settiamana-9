import { useEffect } from 'react';
import { Container } from 'react-bootstrap';
import { Navigate, Outlet, useLocation } from 'react-router';
import MyNav from './fixedComponents/MyNav';
import MyFooter from './fixedComponents/MyFooter';

// Parte fissa di tutte le pagine: navbar e footer restano, <Outlet /> mostra la
// pagina della rotta attuale. Props: profile (profilo scelto, undefined = nessuno)
const Layout = ({ profile }) => {
	const location = useLocation();

	// Modalità bambini: sempre per i profili bambini, sulla pagina /kids e sui film
	// aperti da lì (MovieRow manda nel Link lo state { from: '/kids' })
	const kids =
		profile?.kids === true ||
		location.pathname === '/kids' ||
		location.state?.from === '/kids';

	// La classe sul body cambia i colori di tutta la pagina.
	// Cleanup: uscendo dal Layout (schermata profili) i colori tornano normali
	useEffect(() => {
		document.body.classList.toggle('kids-mode', kids);
		return () => document.body.classList.remove('kids-mode');
	}, [kids]);

	// Nessun profilo scelto (anche dopo aver ricaricato la pagina): "Chi vuole guardare?".
	// replace: con il tasto indietro non si torna a una pagina senza profilo
	if (!profile) return <Navigate to='/profiles' replace />;

	return (
		<>
			<MyNav isKids={kids} profile={profile} />
			<Container fluid as='main'>
				<Outlet />
			</Container>
			<MyFooter />
		</>
	);
};

export default Layout;
