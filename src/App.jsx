import { Component } from 'react';
import { Container } from 'react-bootstrap';
import MyNav from './components/fixedComponents/MyNav';
import MyFooter from './components/fixedComponents/MyFooter';
import PageHeader from './components/PageHeader';
import Gallery from './components/Gallery';
import MovieRow from './components/MovieRow';
import MovieModal from './components/MovieModal';
import ProfileGate from './components/ProfileGate';

// Le saghe da mostrare: per aggiungerne una basta una riga qui
const sagas = ['Harry Potter', 'Avengers', 'Star Wars'];
// Bambini: una lista sola con queste ricerche unite, tenendo solo i film d'animazione.
// Provato su OMDb: così sparisce per esempio "2012: Ice Age", un film catastrofico
const kidsSagas = ['Madagascar', 'Despicable Me', 'Ice Age'];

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

const isInList = (list, movie) =>
	list.some((saved) => saved.imdbID === movie.imdbID);

// Modalità bambini: sempre per i profili bambini, oppure accesa con KIDS
const isKidsMode = ({ profiles, profileId, isKids }) =>
	profiles.find((p) => p.id === profileId)?.kids === true || isKids;

// App tiene lo stato condiviso: profili e profilo scelto, la pagina, la ricerca e la
// modalità bambini (dalla navbar), la vista (dai pulsanti di PageHeader),
// il film cliccato (modale) e la My List del profilo
class App extends Component {
	state = {
		profiles: loadJson(PROFILES_KEY, defaultProfiles),
		profileId: null, // null = schermata "Chi vuole guardare?"
		page: 'TV Shows',
		query: '',
		view: 'small', // 6 locandine per riga, come nella grafica del prof
		genre: null, // genere scelto nel menu Genres, null = tutti
		selected: null, // film cliccato: { imdbID, Title, Poster, ... } oppure null
		myList: [],
		isKids: false, // modalità bambini accesa con il pulsante KIDS
	};

	// Scelto un profilo riparto dalla pagina iniziale con la sua My List
	selectProfile = (profile) => {
		this.setState({
			profileId: profile.id,
			myList: loadJson(myListKey(profile.id), []),
			page: 'TV Shows',
			query: '',
			selected: null,
			isKids: false,
		});
	};

	addProfile = ({ name, kids }) => {
		this.setState((prevState) => {
			const n = prevState.profiles.length;
			const profile = {
				id: String(Date.now()), // id unico basato sull'ora
				name,
				avatar: kids ? '🧸' : avatars[n % avatars.length],
				color: colors[n % colors.length],
				kids,
			};
			return { profiles: [...prevState.profiles, profile] };
		});
	};

	// Elimino il profilo e anche la sua My List salvata
	deleteProfile = (profileId) => {
		localStorage.removeItem(myListKey(profileId));
		this.setState((prevState) => ({
			profiles: prevState.profiles.filter((p) => p.id !== profileId),
		}));
	};

	// KIDS accende/spegne la modalità bambini e chiude l'eventuale ricerca
	toggleKids = () => {
		this.setState((prevState) => ({ isKids: !prevState.isKids, query: '' }));
	};

	// Se il film è già nella lista lo tolgo, altrimenti lo aggiungo (senza mutare lo stato)
	toggleMyList = (movie) => {
		this.setState((prevState) => ({
			myList: isInList(prevState.myList, movie)
				? prevState.myList.filter((saved) => saved.imdbID !== movie.imdbID)
				: [...prevState.myList, movie],
		}));
	};

	componentDidUpdate(prevProps, prevState) {
		const { profiles, profileId, myList } = this.state;
		// Ogni volta che profili o My List cambiano li salvo nel localStorage
		if (prevState.profiles !== profiles) {
			localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
		}
		if (prevState.myList !== myList && profileId) {
			localStorage.setItem(myListKey(profileId), JSON.stringify(myList));
		}
		// La classe sul body cambia i colori di tutta la pagina, modale compresa
		// (la modale non è dentro #root ma direttamente nel body)
		const kids = isKidsMode(this.state);
		if (isKidsMode(prevState) !== kids) {
			document.body.classList.toggle('kids-mode', kids);
		}
	}

	render() {
		const {
			profiles,
			profileId,
			page,
			query,
			view,
			genre,
			selected,
			myList,
			isKids,
		} = this.state;
		const profile = profiles.find((p) => p.id === profileId);

		if (!profile) {
			return (
				<ProfileGate
					profiles={profiles}
					onSelect={this.selectProfile}
					onAdd={this.addProfile}
					onDelete={this.deleteProfile}
				/>
			);
		}

		const kids = isKidsMode(this.state);
		// My List si vede anche nei profili bambini, ma non con KIDS acceso
		const showMyList = !isKids && page === 'My List';
		const title = showMyList ? 'My List' : kids ? 'Kids' : page;
		// Props uguali per tutte le righe di locandine: le scrivo una volta sola
		const rowProps = {
			view,
			onSelect: (movie) => this.setState({ selected: movie }),
		};
		const galleryProps = { ...rowProps, genre };

		return (
			<>
				<MyNav
					// Link evidenziato: nessuno in modalità bambini, tranne My List
					page={kids && !showMyList ? null : page}
					isKids={kids}
					kidsLocked={profile.kids}
					profile={profile}
					onToggleKids={this.toggleKids}
					// Cliccando un link della navbar si spegne KIDS
					onNavigate={(page) => this.setState({ page, isKids: false })}
					onSearch={(query) => this.setState({ query })}
					onChangeProfile={() => this.setState({ profileId: null, isKids: false })}
				/>
				<Container fluid as='main'>
					<PageHeader
						title={title}
						view={view}
						onViewChange={(view) => this.setState({ view })}
						showGenres={!kids} // ai bambini niente menu Genres
						genre={genre}
						onGenreChange={(genre) => this.setState({ genre })}
					/>
					{query && (
						<Gallery
							title={`Risultati per "${query}"`}
							query={query}
							loadMore
							{...galleryProps}
						/>
					)}
					{showMyList ? (
						myList.length > 0 ? (
							<MovieRow movies={myList} {...rowProps} />
						) : (
							<p className='text-secondary'>
								La tua lista è vuota: apri un film e premi "Aggiungi alla lista".
							</p>
						)
					) : kids ? (
						<Gallery
							title='Tutti i film'
							query={kidsSagas}
							{...rowProps}
							genre='Animation'
						/>
					) : (
						sagas.map((saga) => (
							<Gallery
								key={saga}
								title={saga}
								query={saga}
								oneRow
								{...galleryProps}
							/>
						))
					)}
				</Container>
				<MyFooter />
				<MovieModal
					movie={selected}
					inMyList={selected !== null && isInList(myList, selected)}
					onHide={() => this.setState({ selected: null })}
					onToggleMyList={this.toggleMyList}
				/>
			</>
		);
	}
}

export default App;
