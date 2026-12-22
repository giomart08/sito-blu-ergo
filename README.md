# Sito Bluergo, nuova versione

Proposta di restyling del sito di Bluergo S.r.l. (bluergo.it): stessi contenuti e dati del sito attuale, nuova grafica, versione mobile, zoom libero e banner cookie con "Rifiuta".

## Struttura
- `index.html`: pagina unica a scorrimento (presentazione, chi siamo, prodotti, certificazioni, contatti). Chi siamo e i PDF si aprono in finestre pop-up che si chiudono con la X, con Esc o scorrendo.
- `catalogo.html`: catalogo dei 12 prodotti con filtro per settore; al clic si apre la scheda con descrizione e caratteristiche tecniche.

## Come modificare
Testi e schede prodotto sono in `dati.py`. Dopo una modifica eseguire `python3 build.py`, che rigenera le due pagine. Lo stile è in `style.css`, gli script in `sito.js`.

## Da sapere
- Le immagini e i PDF sono ancora quelli caricati su bluergo.it.
- Privacy e cookie policy rimandano alle pagine del sito attuale; le versioni EN, DE e FR al sito attuale.
- Il modulo contatti prepara un'email a info@bluergo.com nel programma di posta di chi scrive.
