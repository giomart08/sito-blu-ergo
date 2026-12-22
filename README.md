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

## Da sapere
- Immagini e PDF sono ancora quelli caricati su bluergo.it.
- Privacy e cookie policy rimandano alle pagine del sito attuale nella lingua corrispondente.
- Le traduzioni sono da far rivedere da chi conosce la terminologia tecnica dell'azienda.
