# Sito Bluergo, nuova versione

Proposta di restyling del sito di Bluergo S.r.l. (bluergo.it): stessi contenuti e dati del sito attuale, nuova grafica, versione mobile, zoom libero, banner cookie con "Rifiuta", quattro lingue.

## Struttura
- `index.html`, `catalogo.html`: italiano. `en/`, `de/`, `fr/`: le stesse pagine in inglese, tedesco e francese.
- La home è una pagina unica a scorrimento; Chi siamo e i PDF si aprono in pop-up. Il catalogo mostra i 12 prodotti divisi per settore, con filtri e scheda tecnica al clic.
- Sotto i 960 px di larghezza le voci della barra superiore passano nel menu ad hamburger.

- `prodotti/` (anche in ogni lingua): una pagina per prodotto. Nel catalogo il clic apre il pop-up; il link porta alla pagina.
- `assets/logo.svg` e `assets/logo-bianco.svg`: logo vettoriale ricavato dal catalogo PDF 2018.

## Come modificare
- Testi dell'interfaccia e delle sezioni: `testi.py` (tutte le lingue).
- Schede prodotto, valori e documenti in italiano: `dati.py`; traduzioni: `dati_tr.py`.
- Dopo una modifica eseguire `python3 build.py`, che rigenera tutte le pagine.
- Stile in `style.css`, script in `sito.js`; `animazioni.js` (solo home) disegna il filo di rame dei cinque passaggi e della card del rame.
- Con "riduci movimento" attivo sul dispositivo, o senza script, tutto appare subito fermo e completo.

## Configurazione (in cima a `build.py`)
- `BASE_URL`: indirizzo pubblico del sito. Va cambiato se il sito passa su un altro dominio (es. `https://www.bluergo.it/`), poi `python3 build.py`. Da qui dipendono canonical, hreflang, Open Graph e dati strutturati.
- `ANTEPRIMA`: oggi `True`, chiede ai motori di ricerca di non mostrare il sito finché è una proposta. **Metterlo a `False` il giorno del lancio**, insieme a `BASE_URL`.
- `MODULO_URL`: indirizzo che riceve le richieste del modulo contatti. **Oggi è vuoto**: il modulo controlla i campi, ma avvisa che l'invio non è collegato. Vedi sotto.
- `COOKIE_NON_TECNICI`: oggi `False`, perché il sito usa solo cookie tecnici e quindi non serve il banner. Se in futuro si aggiungono statistiche, mappe o video di terzi, metterlo a `True` e inserire quegli script come `<script type="text/plain" data-consenso src="...">`: partono solo dopo "Accetta".

## Collegare il modulo contatti
Il modulo invia una richiesta `POST` di tipo `multipart/form-data` con i campi `nome`, `cognome`, `email`, `azienda`, `prodotto`, `settore`, `quantita`, `tempi`, `messaggio`, `privacy` e i file in `allegati[]` (PDF, STEP, IGES, DXF, ZIP, 10 MB in totale). Mostra la conferma solo se riceve uno stato 2xx. `prodotto`, `settore`, `quantita` e `tempi` sono facoltativi e possono arrivare vuoti; le scelte dei menu arrivano sempre in italiano, qualunque sia la lingua della pagina.
1. Scegliere chi riceve i dati: un servizio esterno per moduli (verificare che accetti allegati da 10 MB e dove conserva i dati) oppure una pagina sul server aziendale.
2. Scrivere l'indirizzo in `MODULO_URL`; se il servizio chiede una chiave pubblica, metterla in `MODULO_CAMPI`.
3. Eseguire `python3 build.py` e fare una prova vera con un allegato.
4. Aggiornare l'informativa privacy con chi riceve i dati e per quanto li conserva.

Il campo nascosto `_gotcha` serve a riconoscere i bot: chi riceve deve scartare le richieste in cui è compilato. Tipo e peso dei file vanno ricontrollati anche da chi riceve.

## Schede tecniche e mappa
- `assets/schede/`: datasheet estratti dal catalogo PDF 2018 con `python3 estrai_schede.py`.
- Nessun file 3D è pubblicato: il pulsante porta al modulo con prodotto e messaggio già compilati.
- `AMBITI` in `dati.py`: decide se una riga della scheda va tra le specifiche elettriche, meccaniche o tra le certificazioni.
- `assets/mappa-europa.json`: contorni semplificati Natural Earth (pubblico dominio). Il punto in Slovacchia è al centro del Paese, non sull'indirizzo dello stabilimento.

## Foto e PDF in locale
`build.py` scrive in `assets.txt` l'elenco di foto, logo e PDF presi da bluergo.it. Il workflow **Scarica asset** (`.github/workflows/scarica-asset.yml`) li copia in `assets/uploads/`, rigenera le pagine e salva. Si avvia solo a mano da *Actions > Scarica asset > Run workflow*, quando `assets.txt` elenca file nuovi; non riscrive i file già presenti. Quando la cartella `assets/uploads/` esiste, le pagine usano i file locali.
Le versioni ridotte in WebP (`assets/ridotte/`) vengono create da `build.py` con la libreria Pillow (`pip install pillow`).
Prima di rigenerare il sito in locale, fare `git pull` per avere anche la cartella `assets/`.

## Da confermare in azienda
- Posizione esatta dello stabilimento slovacco, per la mappa.
- Il catalogo PDF contiene anche gli alimentatori Wide Load (serie WLS), assenti dal sito.
- Serie Le@f: i testi dicono EI30-EI42, la scheda EI30-EI48 (anche nel catalogo PDF).
- Trasformatori in ferrite: la scheda dice 20-600 kHz, il catalogo PDF 20-500 kHz.
- Automotive: il certificato IATF 16949 esclude la progettazione del prodotto (par. 8.3).

## Da sapere
- Immagini e PDF sono ancora quelli caricati su bluergo.it.
- Privacy e cookie policy rimandano alle pagine del sito attuale nella lingua corrispondente.
- Le traduzioni sono da far rivedere da chi conosce la terminologia tecnica dell'azienda.
