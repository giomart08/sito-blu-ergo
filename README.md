# Sito Bluergo, nuova versione

Proposta di restyling del sito di Bluergo S.r.l. (bluergo.it): stessi contenuti e dati del sito attuale, nuova grafica, versione mobile, zoom libero, banner cookie con "Rifiuta", quattro lingue.

## Struttura
- `index.html`, `catalogo.html`: italiano. `en/`, `de/`, `fr/`: le stesse pagine in inglese, tedesco e francese.
- La home è una pagina unica a scorrimento; Chi siamo e i PDF si aprono in pop-up. Il catalogo mostra i 12 prodotti divisi per settore, con filtri e scheda tecnica al clic.
- Sotto i 960 px di larghezza le voci della barra superiore passano nel menu ad hamburger.

## Come modificare
- Testi dell'interfaccia e delle sezioni: `testi.py` (tutte le lingue).
- Schede prodotto, valori e documenti in italiano: `dati.py`; traduzioni: `dati_tr.py`.
- Dopo una modifica eseguire `python3 build.py`, che rigenera tutte le pagine.
- Stile in `style.css`, script in `sito.js`.

## Configurazione (in cima a `build.py`)
- `BASE_URL`: indirizzo pubblico del sito. Va cambiato se il sito passa su un altro dominio (es. `https://www.bluergo.it/`), poi `python3 build.py`. Da qui dipendono canonical, hreflang, Open Graph e dati strutturati.
- `COOKIE_NON_TECNICI`: oggi `False`, perché il sito usa solo cookie tecnici e quindi non serve il banner. Se in futuro si aggiungono statistiche, mappe o video di terzi, metterlo a `True` e inserire quegli script come `<script type="text/plain" data-consenso src="...">`: partono solo dopo "Accetta".

## Foto e PDF in locale
`build.py` scrive in `assets.txt` l'elenco di foto, logo e PDF presi da bluergo.it. Il workflow **Scarica asset** (`.github/workflows/scarica-asset.yml`) li copia in `assets/uploads/`, rigenera le pagine e salva. Si avvia solo a mano da *Actions > Scarica asset > Run workflow*, quando `assets.txt` elenca file nuovi; non riscrive i file già presenti. Quando la cartella `assets/uploads/` esiste, le pagine usano i file locali.
Le versioni ridotte in WebP (`assets/ridotte/`) vengono create da `build.py` con la libreria Pillow (`pip install pillow`).
Prima di rigenerare il sito in locale, fare `git pull` per avere anche la cartella `assets/`.

## Da sapere
- Immagini e PDF sono ancora quelli caricati su bluergo.it.
- Privacy e cookie policy rimandano alle pagine del sito attuale nella lingua corrispondente.
- Le traduzioni sono da far rivedere da chi conosce la terminologia tecnica dell'azienda.
