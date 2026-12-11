// Pagine con le gallerie delle saghe: stesso componente (BrowsePage), cambia il titolo.
// Per aggiungere una pagina basta una riga: la rotta e il link nella navbar si creano da soli
export const browsePages = [
	{ path: 'tv-shows', title: 'TV Shows' },
	{ path: 'movies', title: 'Movies' },
	{ path: 'recently-added', title: 'Recently Added' },
];

// Link della navbar: Home (rotta index), le pagine sopra e My List
export const navLinks = [
	{ to: '/', label: 'Home' },
	...browsePages.map(({ path, title }) => ({ to: `/${path}`, label: title })),
	{ to: '/my-list', label: 'My List' },
];
