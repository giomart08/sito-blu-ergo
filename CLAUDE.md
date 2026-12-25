# Sito Bluergo: istruzioni per Claude

Proposta di restyling del sito di Bluergo S.r.l. (componenti elettromagnetici su misura). Sito statico in quattro lingue: https://giomart08.github.io/sito-blu-ergo/
Il README spiega struttura, configurazione e punti da confermare: leggilo prima di lavorare.

## Come comunicare
- Rispondi in italiano, con parole semplici. Per GitHub indica i clic esatti.
- Sii critico e concreto: segnala i problemi prima di eseguire.

## Come si lavora
- **Non modificare a mano i file HTML**: li genera `python3 build.py` (serve Pillow: `pip install pillow`).
  - `testi.py`: testi in IT, EN, DE, FR. `dati.py` e `dati_tr.py`: prodotti. `build.py`: struttura delle pagine.
  - `style.css`, `sito.js` (tutte le pagine), `animazioni.js` (solo home: filo di rame e bobine su canvas).
- Ogni testo nuovo va aggiunto in tutte e quattro le lingue.
- Dopo ogni modifica: rigenera, poi controlla a 1440 px e 390 px, in tutte le lingue se cambiano i testi, senza errori in console né scorrimento orizzontale.
- Niente React, Tailwind o altre dipendenze: HTML, CSS e JavaScript semplici.

## Pubblicazione
- GitHub Pages pubblica il ramo `main`: **ciò che arriva su `main` va online in circa un minuto**.
- Lavora su un ramo separato. Unisci a `main` solo dopo un ok esplicito.

## Scelte già fatte: non cambiarle senza chiedere
- Prima schermata: logo grande in dissolvenza e frase che esce da sotto il logo.
- Foto dei tre settori (cucina, auto, casa) prese dal sito originale, nella striscia "Esplora" e nel catalogo.
- Home a pagina unica che scorre; menu ad hamburger solo su schermi stretti; il cambio lingua porta alla home di quella lingua.
- Nel catalogo il clic apre il pop-up; ogni prodotto ha anche la sua pagina.
- Bobine realistiche, con le flange davanti al filo e all'impulso.
- Cinque passaggi con solo numero e titolo: le descrizioni al passaggio del mouse sono state provate e tolte.
- Aspetto moderno ma non da "sito fatto con l'AI": niente fasci di luce sulle card né effetti di moda. Le animazioni sono già al limite: non aggiungerne.
- Verde solo per certificazioni, linee green e sostenibilità; rame per gli accenti; blu per pulsanti e titoli.

## Regole sui contenuti
- Non inventare dati, clienti, casi o recensioni. I dati dubbi sono elencati nel README, sezione "Da confermare in azienda".
- Il modulo contatti non è collegato (`MODULO_URL` vuoto): deve dirlo, mai mostrare una conferma falsa.
- `ANTEPRIMA = True` tiene il sito fuori dai motori di ricerca finché è una proposta.
- Il repository è pubblico: niente password, chiavi o informazioni riservate.
- Accessibilità WCAG AA, testi mai sotto 13 px, rispetto di "riduci movimento", contenuti visibili anche senza script.

## Prossimi miglioramenti proposti (da approvare uno alla volta)
1. Home più corta di circa un terzo, con i prodotti prima di "Chi siamo".
2. Una sola presentazione dei settori in home: striscia o card. Scelta ancora aperta.
3. Testi più brevi e concreti, senza ripetizioni; "8 lavatrici su 10" in evidenza, se confermato.
4. Modulo con settore, quantità annua e tempi al posto dell'oggetto obbligatorio.
5. Sezione stabilimenti che parli degli stabilimenti, non dei prodotti.
6. Con materiale dell'azienda: casi reali, foto di stabilimento, referente tecnico.
