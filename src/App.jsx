import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router';
import { browsePages } from './pages';
import Layout from './components/Layout';
import ProfileGate from './components/ProfileGate';
import BrowsePage from './components/BrowsePage';
import SearchPage from './components/SearchPage';
import MyListPage from './components/MyListPage';
import MoviePage from './components/MoviePage';
import NotFound from './components/NotFound';

// Profili e My List restano salvati nel browser (localStorage).
// Ogni profilo ha la sua My List: epifilm-my-list-<id del profilo>
const PROFILES_KEY = 'epifilm-profiles';
const myListKey = (profileId) => `epifilm-my-list-${profileId}`;

// Avatar e colori assegnati a turno ai nuovi profili
const avatars = ['😀', '😎', '🦊', '🐼', '🚀'];
const colors = ['#e50914', '#2e7d32', '#f5a623', '#6a1b9a', '#00838f'];

const defaultProfiles = [
	{ id: 'io', name: 'Io', avatar: '😀', color: '#e50914', kids: false },
	{ id: 'kids', name: 'Kids', avatar: '🧸', color: '#1d5b8f', kids: true },
];

const loadJson = (key, fallback) => {
	try {
		return JSON.parse(localStorage.getItem(key)) ?? fallback;
	} catch {
		return fallback; // Dato rovinato nel localStorage: riparto dal valore iniziale
	}
};

// App tiene lo stato condiviso (profili, profilo scelto, My List, vista)
// e lo passa come props alle pagine, una per ogni rotta
const App = () => {
	// Funzione dentro useState: il localStorage si legge solo al primo render
	const [profiles, setProfiles] = useState(() =>
		loadJson(PROFILES_KEY, defaultProfiles),
	);
	const [profileId, setProfileId] = useState(null); // null = nessun profilo scelto
	const [myList, setMyList] = useState([]);
	const [view, setView] = useState('small'); // 6 locandine per riga, come nella grafica del prof

	// Ogni volta che profili o My List cambiano li salvo nel localStorage
	useEffect(() => {
		localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
	}, [profiles]);

	useEffect(() => {
		if (profileId) {
			localStorage.setItem(myListKey(profileId), JSON.stringify(myList));
		}
	}, [profileId, myList]);

	const profile = profiles.find((p) => p.id === profileId);

	// Scelto un profilo carico la sua My List
	const selectProfile = (profile) => {
		setProfileId(profile.id);
		setMyList(loadJson(myListKey(profile.id), []));
	};

	const addProfile = ({ name, kids }) => {
		setProfiles((prev) => [
			...prev,
			{
				id: String(Date.now()), // id unico basato sull'ora
				name,
				avatar: kids ? '🧸' : avatars[prev.length % avatars.length],
				color: colors[prev.length % colors.length],
				kids,
			},
		]);
	};

	// Elimino il profilo e anche la sua My List salvata
	const deleteProfile = (id) => {
		localStorage.removeItem(myListKey(id));
		setProfiles((prev) => prev.filter((p) => p.id !== id));
	};

	// Se il film è già nella lista lo tolgo, altrimenti lo aggiungo (senza mutare lo stato)
	const toggleMyList = (movie) => {
		setMyList((prev) =>
			prev.some((saved) => saved.imdbID === movie.imdbID)
				? prev.filter((saved) => saved.imdbID !== movie.imdbID)
				: [...prev, movie],
		);
	};

	// Props uguali per tutte le pagine con le locandine: le scrivo una volta sola
	const pageProps = { view, onViewChange: setView, kids: profile?.kids };

	return (
		<Routes>
			{/* Fuori dal Layout: la schermata dei profili non ha navbar e footer */}
			<Route
				path='/profiles'
				element={
					<ProfileGate
						profiles={profiles}
						onSelect={selectProfile}
						onAdd={addProfile}
						onDelete={deleteProfile}
					/>
				}
			/>
			<Route path='/' element={<Layout profile={profile} />}>
				{/* Rotte statiche */}
				<Route index element={<BrowsePage title='Home' {...pageProps} />} />
				{browsePages.map(({ path, title }) => (
					<Route
						key={path}
						path={path}
						element={<BrowsePage title={title} {...pageProps} />}
					/>
				))}
				<Route path='kids' element={<BrowsePage {...pageProps} kids />} />
				<Route
					path='my-list'
					element={<MyListPage myList={myList} {...pageProps} />}
				/>
				{/* /search?q=titolo: il testo cercato è nella query string */}
				<Route path='search' element={<SearchPage {...pageProps} />} />
				{/* Rotta dinamica: /movie/tt0241527 → useParams() dà { imdbID } */}
				<Route
					path='movie/:imdbID'
					element={<MoviePage myList={myList} onToggleMyList={toggleMyList} />}
				/>
				<Route path='*' element={<NotFound />} />
			</Route>
		</Routes>
	);
};

export default App;
