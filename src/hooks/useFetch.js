import { useEffect, useState } from 'react';

// Controllo di default (es. API di Strive): errore se lo status HTTP non è ok
const checkResponse = async (response) => {
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return response.json();
};

// Hook personalizzato: GET di un url con AbortController, caricamento ed errore.
// Lo usano MoviePage (OMDb), Trailer (TMDB) e CommentArea (Strive).
// - url = null: nessuna richiesta (es. manca la chiave nel .env, o serve un dato prima)
// - check: legge la response e lancia un errore se qualcosa non va (checkOmdb, checkTmdb)
// headers e check sono dipendenze dell'effetto: vanno definiti fuori dal componente,
// altrimenti sarebbero nuovi a ogni render e la fetch ripartirebbe all'infinito.
// setData serve per aggiornare i dati senza rifare la GET (es. nuova recensione)
export const useFetch = (url, { headers, check = checkResponse } = {}) => {
	const [data, setData] = useState(null);
	const [fetchError, setFetchError] = useState(null);

	useEffect(() => {
		if (!url) return;
		const controller = new AbortController();

		const loadData = async () => {
			setData(null);
			setFetchError(null);
			try {
				const response = await fetch(url, {
					headers,
					signal: controller.signal,
				});
				setData(await check(response));
			} catch (err) {
				if (err.name !== 'AbortError') setFetchError(err.message);
			}
		};
		loadData();

		// cleanup: cambia url, o StrictMode smonta e rimonta → richiesta annullata
		return () => controller.abort();
	}, [url, headers, check]);

	// Sta caricando finché c'è un url e non sono arrivati né i dati né un errore
	const isLoading = Boolean(url) && data === null && fetchError === null;

	return { data, setData, isLoading, fetchError };
};
