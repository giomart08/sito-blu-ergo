"""Genera index.html e catalogo.html dai contenuti in dati.py. Uso: python3 build.py"""
import html
import json
from dati import SETTORI, VALORI, DOCUMENTI

IMG = "https://bluergo.it/wp-content/uploads/"
E = html.escape


def testata(home):
    p = "" if home else "index.html"
    voci = [(f"{p}#chi-siamo", "Chi siamo"), ("catalogo.html", "Prodotti"),
            (f"{p}#certificazioni", "Certificazioni"), (f"{p}#contatti", "Contatti")]
    lista = "".join(f'<li><a href="{u}"{" aria-current=\"page\"" if (u == "catalogo.html" and not home) else ""}>{n}</a></li>' for u, n in voci)
    return f'''<a class="salta" href="#contenuto">Vai al contenuto</a>
<header class="testata">
  <div class="contenitore">
    <a class="logo" href="index.html"><img src="{IMG}2017/09/BLUERGO.png" width="311" height="100" alt="Bluergo, Electromagnetic Engineering. Torna alla home"></a>
    <nav class="nav" aria-label="Sezioni del sito">
      <ul>{lista}
        <li class="lingue" aria-label="Lingua"><a href="index.html" aria-current="true" lang="it">IT</a><a href="https://bluergo.it/en" lang="en">EN</a><a href="https://bluergo.it/de" lang="de">DE</a><a href="https://bluergo.it/fr" lang="fr">FR</a></li>
      </ul>
    </nav>
    <a class="bottone piccolo solo-mobile" href="{p}#contatti">Contattaci</a>
  </div>
</header>'''


PIEDE = f'''<footer class="piede">
  <div class="contenitore">
    <div>
      <img src="{IMG}2017/09/BLUERGO_web-BIANC.png" width="311" height="100" alt="Bluergo">
      <p>BLUERGO Srl Electromagnetic Engineering</p>
      <p>Via Priuli 15/D, 31033 Castelfranco Veneto (TV). Tel. +39 0423 482291, fax +39 0423 472900</p>
      <p>© <span id="anno">2026</span> Bluergo Srl. P.I. 04614000265, CCIAA/REA TV-364263</p>
    </div>
    <ul>
      <li><a href="https://bluergo.it/privacy">Privacy</a></li>
      <li><a href="https://bluergo.it/cookie-policy">Cookie policy</a></li>
      <li><button type="button" id="preferenze-cookie">Preferenze cookie</button></li>
    </ul>
  </div>
</footer>

<dialog class="finestra" id="finestra" aria-labelledby="finestra-titolo">
  <div class="finestra-pannello" id="finestra-pannello">
    <button class="finestra-chiudi" type="button" aria-label="Chiudi">×</button>
    <div id="finestra-contenuto"></div>
  </div>
</dialog>

<div class="cookie" id="cookie" role="dialog" aria-labelledby="cookie-titolo" aria-describedby="cookie-testo" hidden>
  <button class="cookie-chiudi" type="button" data-scelta="rifiutati" aria-label="Chiudi e rifiuta i cookie non necessari">×</button>
  <h2 id="cookie-titolo">Cookie su questo sito</h2>
  <p id="cookie-testo">Usiamo cookie tecnici necessari al funzionamento. Con il tuo consenso useremmo anche cookie per le finalità descritte nella <a href="https://bluergo.it/cookie-policy">cookie policy</a>. Puoi cambiare scelta quando vuoi dal piè di pagina.</p>
  <div class="cookie-scelte">
    <button class="bottone secondario" type="button" data-scelta="rifiutati">Rifiuta</button>
    <button class="bottone" type="button" data-scelta="accettati">Accetta</button>
  </div>
</div>'''


def pagina(nome, titolo, descrizione, corpo, extra=""):
    open(nome, "w").write(f'''<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(titolo)}</title>
<meta name="description" content="{E(descrizione)}">
<link rel="icon" href="{IMG}2015/10/BLUERG_log.png">
<link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
</head>
<body>
{testata(nome == "index.html")}
<main id="contenuto">
{corpo}
</main>
{PIEDE}
{extra}<script src="sito.js"></script>
</body>
</html>
''')


# ---------------------------------------------------------------- contenuti dei pop-up (template nascosti)

CHI_POPUP = f'''<template id="pop-chi-siamo">
  <h2 id="finestra-titolo">Siamo Bluergo</h2>
  <p class="finestra-intro">Dalla migliore tradizione ingegneristica e industriale italiana nasce una realtà flessibile, innovativa, internazionale per mentalità e dimensioni.</p>
  <p>Apprezzata a livello internazionale per le bobine tachimetriche per lavatrici e lavastoviglie, Bluergo propone soluzioni anche in altri settori, dove cresce la diffusione di dispositivi intelligenti: dalla cottura alla climatizzazione, all'automotive.</p>
  <p>Con uno stabilimento in Veneto e uno in Slovacchia, per essere vicina ai clienti in Italia, in Europa e nel mondo, Bluergo propone una gamma che spazia dalle bobine statoriche ai trasformatori lamellari ed elettronici, dalle elettrovalvole alle bobine tachimetriche, dagli iniettori per motori agli elettromagneti per servomeccanismi, dalle antenne ai componenti avvolti in ferrite e agli alimentatori.</p>
  <p>Il team è composto da persone giovani e motivate, guidate da un management dinamico e disposte ad accettare sempre nuove sfide, in un clima di condivisione e positività.</p>
  <h3>Cosa significa Bluergo</h3>
  <ul class="valori">{"".join(f"<li><h4>{t}</h4><p>{d}</p></li>" for t, d in VALORI)}</ul>
  <div class="sedi chiare">
    <div><strong>Castelfranco Veneto</strong><span>Via Priuli 15/D, zona artigianale Treville (TV)</span></div>
    <div><strong>Slovacchia</strong><span>Bluergo Slovakia s.r.o.</span></div>
  </div>
</template>'''

LEAF_POPUP = '''<template id="pop-prodotti-misura">
  <h2 id="finestra-titolo">Su misura o standard</h2>
  <p class="finestra-intro">Da oltre trent'anni Bluergo progetta e produce avvolgimenti in filo di rame smaltato capillare, diversi per tipologia di prodotto e settore di applicazione, usando solo materiali di prima qualità.</p>
  <h3>Prodotti personalizzabili</h3>
  <p>Ogni prodotto Bluergo può essere customizzato e sviluppato su specifica richiesta, in base alle esigenze del cliente e al tipo di applicazione finale: dall'analisi di fattibilità al co-design, dal fast-sampling alle attrezzature per la produzione in serie.</p>
  <h3>Le@f, prodotti standardizzati</h3>
  <p>Con il proprio marchio Le@f, Bluergo ha lanciato una linea di prodotti standard: trasformatori e alimentatori per PCB, dal size EI30 all'EI42.</p>
  <p><a class="bottone" href="catalogo.html">Apri il catalogo</a></p>
</template>'''

# ---------------------------------------------------------------- home

settori_html = "".join(f'''
      <article class="settore-tessera">
        <img src="{IMG}{s["foto"]}" alt="" loading="lazy">
        <div class="settore-corpo">
          <h3>{s["nome"]}</h3>
          <p>{s["breve"]}</p>
          <p class="dato"><strong>{s["dato"][0]}</strong>{s["dato"][1]}</p>
          <a class="bottone secondario" href="catalogo.html#{s["file"].removesuffix(".html")}">Vedi i {len(s["prodotti"])} prodotti</a>
        </div>
      </article>''' for s in SETTORI)

documenti_html = "".join(f'''
        <li><button type="button" class="documento" data-pdf="{IMG}{f}" data-titolo="{E(n)}" data-info="{E((l + '. ') if l else '')}{i}">
          <span class="documento-icona" aria-hidden="true">PDF</span>
          <span class="nome">{n}</span>
          <span class="info">{(l + ". ") if l else ""}{i}</span>
        </button></li>''' for n, l, i, f in DOCUMENTI)

SEZIONI = [
    ("#chi-siamo", "Chi siamo", "2017/09/ECP_5815.jpg"),
    ("#prodotti", "Prodotti", "2017/09/p.36-III-cop.jpg"),
    ("catalogo.html#home-appliance", "Home Appliance", "2015/10/HOME-APPLIANCE-1.jpg"),
    ("catalogo.html#automotive", "Automotive", "2015/10/AUTOMOTIVE-1.jpg"),
    ("catalogo.html#home-automation", "Home Automation", "2015/10/DOMOTICA-1.jpg"),
    ("#stabilimenti", "Stabilimenti", "2015/10/p.2-C.jpg"),
    ("#certificazioni", "Certificazioni", "2015/10/p.4-A.jpg"),
    ("#contatti", "Contatti", "2015/10/BLUERGO.jpg"),
]
sezioni_html = "".join(f'''
          <li><a class="sezione-voce" href="{u}"><span class="sezione-foto"><img src="{IMG}{f}" alt="" loading="eager"></span><span class="sezione-nome">{n}</span></a></li>''' for u, n, f in SEZIONI)

HOME = f'''<section class="vetrina" aria-labelledby="titolo">
    <div class="contenitore vetrina-centro">
      <img class="marchio" src="{IMG}2017/09/BLUERGO.png" width="311" height="100" alt="Bluergo, Electromagnetic Engineering">
      <div class="didascalia-finestra">
        <div class="didascalia">
          <h1 id="titolo">Progettazione e produzione di componenti elettronici ed elettromagnetici su misura.</h1>
          <p>Diamo energia all'innovazione industriale con soluzioni tecnologiche affidabili, dall'idea alla produzione su larga scala in Europa.</p>
        </div>
      </div>
    </div>
    <nav class="sezioni" aria-label="Sezioni della pagina">
      <div class="sezioni-barra contenitore">
        <p>Esplora</p>
        <div class="sezioni-frecce">
          <button type="button" class="freccia" data-dir="-1" aria-label="Sezioni precedenti">‹</button>
          <button type="button" class="freccia" data-dir="1" aria-label="Sezioni successive">›</button>
        </div>
      </div>
      <ul class="sezioni-scorri" id="sezioni-scorri">{sezioni_html}
      </ul>
    </nav>
  </section>

  <section class="cifre" id="chi-siamo" aria-labelledby="titolo-chi">
    <div class="contenitore">
      <div>
        <h2 id="titolo-chi">Chi siamo</h2>
        <p>Bluergo è specializzata nella progettazione e produzione di componenti elettromagnetici ed elettronici. La missione è elevare costantemente gli standard per garantire più qualità in prestazioni, affidabilità, durata e ottimizzazione dei costi.</p>
        <p>Apprezzata a livello internazionale per le bobine tachimetriche per lavatrici e lavastoviglie, oggi lavora anche per cottura, climatizzazione e automotive.</p>
        <div class="azioni"><button class="bottone secondario" type="button" data-popup="pop-chi-siamo">Leggi la nostra storia</button></div>
      </div>
      <div class="targa">
        <span class="viti" aria-hidden="true"></span>
        <div class="targa-intestazione">Bluergo S.r.l. <span>Electromagnetic Engineering</span></div>
        <table>
          <caption class="salta">Dati principali di Bluergo</caption>
          <tbody>
            <tr><th scope="row">Rame avvolto in un anno</th><td>600<small>tonnellate</small></td></tr>
            <tr><th scope="row">Pezzi prodotti</th><td>20<small>milioni</small></td></tr>
            <tr><th scope="row">Cablaggi</th><td>4.300<small>km</small></td></tr>
            <tr><th scope="row">Dipendenti</th><td>92</td></tr>
            <tr><th scope="row">Certificazioni</th><td class="testo">IATF 16949:2016<br>ISO 9001</td></tr>
            <tr><th scope="row">Stabilimenti</th><td class="testo">Veneto e Slovacchia</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <section class="settori" id="prodotti" aria-labelledby="titolo-settori">
    <div class="contenitore">
      <div class="settori-testa">
        <h2 id="titolo-settori">Prodotti</h2>
        <p>Tre settori e dodici famiglie di prodotto, standard o sviluppate su specifica del cliente. <button class="link" type="button" data-popup="pop-prodotti-misura">Su misura o standard?</button></p>
      </div>
      <div class="settori-griglia">{settori_html}
      </div>
      <p class="centro"><a class="bottone" href="catalogo.html">Apri il catalogo completo</a></p>
    </div>
  </section>

  <section class="chi" id="stabilimenti" aria-labelledby="titolo-produzione">
    <img src="{IMG}2015/10/p.2-C.jpg" width="1024" height="1050" alt="Linea di produzione automatizzata Bluergo" loading="lazy">
    <div class="chi-testo">
      <h2 id="titolo-produzione">Due stabilimenti, vicini ai clienti</h2>
      <p>La gamma va dalle bobine statoriche ai trasformatori lamellari ed elettronici, dalle elettrovalvole agli iniettori per motori, dalle antenne ai componenti avvolti in ferrite.</p>
      <div class="sedi">
        <div><strong>Castelfranco Veneto</strong><span>Sede e stabilimento, provincia di Treviso</span></div>
        <div><strong>Slovacchia</strong><span>Stabilimento Bluergo Slovakia, vicino ai clienti europei</span></div>
      </div>
      <p>Bluergo rispetta la Direttiva ERP (Energy Related Products) su materiali, produzione, imballaggio, riciclabilità e consumi in stand-by.</p>
    </div>
  </section>

  <section class="documenti" id="certificazioni" aria-labelledby="titolo-cert">
    <div class="contenitore">
      <div>
        <h2 id="titolo-cert">Certificazioni e cataloghi</h2>
        <p>Tocca un documento per vederlo qui, senza lasciare la pagina. Si chiude con la X o continuando a scorrere.</p>
      </div>
      <ul class="documenti-griglia">{documenti_html}
      </ul>
    </div>
  </section>

  <section class="contatti" id="contatti" aria-labelledby="titolo-contatti">
    <div class="contenitore">
      <div>
        <h2 id="titolo-contatti">Contatti</h2>
        <p>Il nostro contact center esamina le tue esigenze e progetta con te la soluzione più adatta.</p>
        <dl class="recapiti">
          <div><dt>Telefono</dt><dd><a href="tel:+390423482291">+39 0423 482291</a></dd></div>
          <div><dt>Email</dt><dd><a href="mailto:info@bluergo.com">info@bluergo.com</a></dd></div>
          <div><dt>Indirizzo</dt><dd>Via Priuli 15/D, zona artigianale Treville<br>31033 Castelfranco Veneto (TV)<br><a href="https://www.google.com/maps/search/?api=1&amp;query=Bluergo+Via+Priuli+15D+Castelfranco+Veneto">Apri in Google Maps</a></dd></div>
        </dl>
      </div>
      <form class="modulo scuro" id="modulo" novalidate>
        <h3>Richiedi informazioni</h3>
        <div class="riga">
          <div><label for="nome">Nome</label><input id="nome" name="nome" autocomplete="given-name" required></div>
          <div><label for="cognome">Cognome</label><input id="cognome" name="cognome" autocomplete="family-name" required></div>
        </div>
        <div class="riga">
          <div><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
          <div><label for="azienda">Azienda <span>(facoltativo)</span></label><input id="azienda" name="azienda" autocomplete="organization"></div>
        </div>
        <div><label for="oggetto">Oggetto</label><input id="oggetto" name="oggetto" required></div>
        <div><label for="messaggio">Messaggio</label><textarea id="messaggio" name="messaggio" required></textarea></div>
        <label class="consenso"><input type="checkbox" id="privacy" name="privacy" required> <span>Ho letto l'<a href="https://bluergo.it/privacy">informativa privacy</a> e acconsento al trattamento dei dati per ricevere una risposta.</span></label>
        <div><button class="bottone" type="submit">Prepara l'email</button></div>
        <p class="nota">Si apre il tuo programma di posta con il messaggio pronto per info@bluergo.com.</p>
        <p class="esito" id="esito" role="status" hidden>Il messaggio è pronto nel tuo programma di posta: controllalo e premi Invia. Se non si è aperto nulla, scrivi a info@bluergo.com.</p>
      </form>
    </div>
  </section>
{CHI_POPUP}
{LEAF_POPUP}'''

pagina("index.html", "Bluergo: componenti elettromagnetici ed elettronici",
       "Bluergo progetta e produce componenti elettromagnetici ed elettronici: avvolgimenti in rame per Home Appliance, bobine co-stampate per l'Automotive, trasformatori e alimentatori per Home Automation.",
       HOME)

# ---------------------------------------------------------------- catalogo

prodotti = []
for s in SETTORI:
    chiave = s["file"].removesuffix(".html")
    for p in s["prodotti"]:
        prodotti.append({**p, "settore": chiave, "nomeSettore": s["nome"]})

filtri = '<button type="button" class="filtro" data-filtro="tutti" aria-pressed="true">Tutti <span>12</span></button>' + "".join(
    f'<button type="button" class="filtro" data-filtro="{s["file"].removesuffix(".html")}" aria-pressed="false">{s["nome"]} <span>{len(s["prodotti"])}</span></button>'
    for s in SETTORI)

def gruppo(s):
    chiave = s["file"].removesuffix(".html")
    voci = "".join(f'''
          <li>
            <button type="button" class="prodotto" data-prodotto="{p["id"]}" aria-haspopup="dialog">
              <span class="prodotto-foto"><img src="{IMG}{p["img"]}" alt="" loading="lazy"></span>
              <span class="prodotto-nome">{p["nome"]}</span>
            </button>
          </li>''' for p in s["prodotti"])
    return f'''
    <section class="gruppo" data-settore="{chiave}" aria-labelledby="g-{chiave}">
      <div class="gruppo-testa">
        <h2 id="g-{chiave}">{s["nome"]} <span>{len(s["prodotti"])} prodotti</span></h2>
        <p>{" ".join(s["intro"])}</p>
      </div>
      <ul class="griglia-prodotti">{voci}
      </ul>
    </section>'''


CATALOGO = f'''<section class="testa-catalogo" aria-labelledby="titolo-catalogo">
    <div class="contenitore">
      <nav class="briciole" aria-label="Percorso"><a href="index.html">Home</a> / Catalogo prodotti</nav>
      <h1 id="titolo-catalogo">Catalogo prodotti</h1>
      <p>Avvolgimenti, bobine, trasformatori e alimentatori. Tocca un prodotto per vedere descrizione e caratteristiche tecniche.</p>
      <div class="filtri" role="group" aria-label="Filtra per settore">{filtri}</div>
    </div>
  </section>
  <div class="catalogo">
    <div class="contenitore" id="griglia">{"".join(gruppo(s) for s in SETTORI)}
      <p class="centro nota-catalogo">Non trovi quello che cerchi? Ogni prodotto può essere sviluppato su specifica. <a href="index.html#contatti">Scrivici</a></p>
    </div>
  </div>'''

dati_json = json.dumps({p["id"]: {k: p.get(k) for k in ("nome", "nomeSettore", "img", "desc", "dati", "tecniche", "generali")} for p in prodotti}, ensure_ascii=False)
extra = f'<script>window.PRODOTTI={dati_json};window.IMG="{IMG}";</script>\n'

pagina("catalogo.html", "Catalogo prodotti | Bluergo",
       "Catalogo dei componenti elettromagnetici Bluergo: bobine, sensori, trasformatori e alimentatori per Home Appliance, Automotive e Home Automation.",
       CATALOGO, extra)

print("index.html e catalogo.html generati")
