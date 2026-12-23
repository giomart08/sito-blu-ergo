"""Genera il sito in quattro lingue. Uso: python3 build.py
Italiano nella cartella principale, le altre lingue in en/, de/, fr/.
Testi dell'interfaccia: testi.py. Contenuti italiani: dati.py. Traduzioni dei contenuti: dati_tr.py."""
import copy
import html
import json
import os
from dati import SETTORI as SETTORI_IT, VALORI as VALORI_IT, DOCUMENTI as DOCUMENTI_IT, IN_BREVE
from dati_tr import TR
from testi import T as TESTI, LINGUE, NOMI_LINGUE, LEGALI

import hashlib

# ------------------------------------------------------------------ CONFIGURAZIONE
# Indirizzo pubblico del sito, con la barra finale. Da cambiare se il sito passa su un altro dominio.
BASE_URL = "https://giomart08.github.io/sito-blu-ergo/"
# Foto, logo e PDF: dalla cartella assets/uploads/ se presente (vedi .github/workflows), altrimenti da bluergo.it.
REMOTO = "https://bluergo.it/wp-content/uploads/"
LOCALE = os.path.isdir("assets/uploads")
# Mettere True solo quando il sito caricherà cookie non tecnici (statistiche, mappe, video...):
# compariranno il banner e il link "Preferenze cookie", e gli script marcati data-consenso partiranno solo dopo "Accetta".
COOKIE_NON_TECNICI = False
# True finché il sito è una proposta: chiede ai motori di ricerca di non mostrarlo, così non fa concorrenza a bluergo.it.
# Mettere False il giorno della pubblicazione sul dominio definitivo.
ANTEPRIMA = True
# Versione di stile e script: cambia solo quando cambia il loro contenuto, così i browser non usano copie vecchie.
V = hashlib.sha1(open("style.css", "rb").read() + open("sito.js", "rb").read()).hexdigest()[:10]
LOCALI_OG = {"it": "it_IT", "en": "en_GB", "de": "de_DE", "fr": "fr_FR"}
PROF = ""  # "../" mentre si generano le pagine in prodotti/
IMG = REMOTO  # impostata per ogni lingua nel ciclo in fondo
E = html.escape

# Dimensioni reali delle immagini (larghezza, altezza), per evitare spostamenti durante il caricamento
DIM = {
    "2017/09/ECP_5815.jpg": (2000, 1335), "2017/09/p.36-III-cop.jpg": (1920, 1321),
    "2015/10/HOME-APPLIANCE-1.jpg": (1920, 1232), "2015/10/AUTOMOTIVE-1.jpg": (1920, 1232),
    "2015/10/DOMOTICA-1.jpg": (1920, 1232), "2015/10/p.2-C.jpg": (1024, 1050),
    "2015/10/p.4-A.jpg": (1024, 1195), "2015/10/BLUERGO.jpg": (960, 475),
    "2017/09/ECP_6261.jpg": (2000, 1335),
}


def dim(path):
    w, h = DIM.get(path, (300, 300) if "-300x300" in path else (969, 875))
    return f'width="{w}" height="{h}"'


SORGENTI_RIDOTTE = set()  # originali da cui derivano le versioni ridotte: restano nell'elenco degli asset


def ridotta(path, larghezza):
    """Versione WebP ridimensionata di un'immagine in assets/uploads/, creata se manca.
    Restituisce (percorso relativo alla radice del sito, larghezza, altezza) o None se non disponibile."""
    if not LOCALE or path.endswith(".png"):
        return None
    sorgente = os.path.join("assets/uploads", path)
    nome = os.path.splitext(path)[0] + f"-{larghezza}.webp"
    destinazione = os.path.join("assets/ridotte", nome)
    if not os.path.exists(destinazione):
        try:
            from PIL import Image
        except ImportError:
            return None
        if not os.path.exists(sorgente):
            return None
        im = Image.open(sorgente).convert("RGB")
        if im.width > larghezza:
            im = im.resize((larghezza, round(im.height * larghezza / im.width)), Image.LANCZOS)
        os.makedirs(os.path.dirname(destinazione), exist_ok=True)
        im.save(destinazione, "WEBP", quality=80, method=6)
    SORGENTI_RIDOTTE.add(path)
    try:
        from PIL import Image
        w, h = Image.open(destinazione).size
    except ImportError:
        return None
    return "assets/ridotte/" + nome, w, h


def foto(lang, path, larghezza):
    """Attributi src, width e height per un'immagine: versione ridotta se possibile, altrimenti l'originale."""
    r = ridotta(path, larghezza)
    if r:
        return f'src="{radice(lang)}{r[0]}" width="{r[1]}" height="{r[2]}"'
    return f'src="{IMG}{path}" {dim(path)}'


def miniatura(path):
    return path.replace(".jpg", "-300x300.jpg") if "-300x300" not in path else path


def img_locale(lang):
    return (radice(lang) + "assets/uploads/") if LOCALE else REMOTO


def img_assoluta():
    return (BASE_URL + "assets/uploads/") if LOCALE else REMOTO


def url_pagina(lang, pagina):
    cartella = "" if lang == "it" else f"{lang}/"
    return BASE_URL + cartella + ("" if pagina == "index.html" else pagina)


def chiave(s):
    return s["file"].removesuffix(".html")


def contenuti(lang):
    """Restituisce settori, valori e documenti nella lingua richiesta."""
    settori = copy.deepcopy(SETTORI_IT)
    valori, documenti = VALORI_IT, DOCUMENTI_IT
    if lang != "it":
        tr = TR[lang]
        for s in settori:
            s.update(tr["settori"][chiave(s)])
            for p in s["prodotti"]:
                p.update(tr["prodotti"][p["id"]])
        valori = tr["valori"]
        documenti = [(n, l, f) for (n, l), (_, _, f) in zip(tr["documenti"], DOCUMENTI_IT)]
    return settori, valori, [(n, l, peso_pdf(lang, f), f) for n, l, f in documenti]


def numero(lang, testo):
    """Virgola decimale in italiano, tedesco e francese; punto in inglese."""
    import re
    return re.sub(r"(?<=\d),(?=\d)", ".", testo) if lang == "en" else testo


def migliaia(lang, n):
    return f"{n:,}".replace(",", {"it": ".", "de": ".", "en": ",", "fr": "\u202f"}[lang])


def peso_pdf(lang, path):
    """Peso reale del file, letto dalla cartella assets."""
    file = os.path.join("assets/uploads", path)
    if not os.path.exists(file):
        return "PDF"
    mb = max(0.1, round(os.path.getsize(file) / 1e6, 1))
    return numero(lang, f"PDF, {mb}".replace(".", ",")) + (" Mo" if lang == "fr" else " MB")


def radice(lang):
    return ("" if lang == "it" else "../") + PROF


def percorso(lang_da, lang_a, pagina):
    base = radice(lang_da)
    return f"{base}{pagina}" if lang_a == "it" else f"{base}{lang_a}/{pagina}"


def testata(lang, pagina, t):
    home = pagina == "index.html"
    p = "" if home else PROF + "index.html"
    cat = PROF + "catalogo.html"
    voci = [(f"{p}#chi-siamo", t["nav_chi"]), (cat, t["nav_prodotti"]),
            (f"{p}#certificazioni", t["nav_cert"]), (f"{p}#contatti", t["nav_contatti"])]
    lista = "".join(
        f'<li style="--i:{i}"><a href="{u}"{" aria-current=\"page\"" if (u == cat and not home) else ""}>{n}</a></li>'
        for i, (u, n) in enumerate(voci))
    lingue = "".join(
        f'<a href="{percorso(lang, l, "index.html")}" lang="{l}" hreflang="{l}" title="{NOMI_LINGUE[l]}" data-lingua{" aria-current=\"true\"" if l == lang else ""}>{l.upper()}</a>'
        for l in LINGUE)
    return f'''<a class="salta" href="#contenuto">{t["salta"]}</a>
<header class="testata">
  <div class="contenitore">
    <a class="logo" href="{PROF}index.html"><img src="{radice(lang)}assets/logo.svg" width="311" height="102" alt="{E(t["logo_alt"])}" fetchpriority="high"></a>
    <nav class="nav" id="menu" aria-label="{t["nav_aria"]}">
      <ul>{lista}
        <li class="lingue" style="--i:4" aria-label="{t["lingua"]}">{lingue}</li>
      </ul>
    </nav>
    <div class="testata-azioni">
      <a class="bottone piccolo" href="{p}#contatti">{t["contattaci"]}</a>
      <button class="hamburger" type="button" aria-expanded="false" aria-controls="menu" aria-label="{t["menu_apri"]}" data-apri="{t["menu_apri"]}" data-chiudi="{t["menu_chiudi"]}"><span></span><span></span><span></span></button>
    </div>
  </div>
  <div class="velo" hidden></div>
</header>'''


def banner_cookie(lang, t, cook):
    if not COOKIE_NON_TECNICI:
        return ""
    return f'''<div class="cookie" id="cookie" role="dialog" aria-labelledby="cookie-titolo" aria-describedby="cookie-testo" hidden>
  <button class="cookie-chiudi" type="button" data-scelta="rifiutati" aria-label="{t["cookie_chiudi"]}">×</button>
  <h2 id="cookie-titolo">{t["cookie_titolo"]}</h2>
  <p id="cookie-testo">{t["cookie_testo"].format(link=f'<a href="{cook}">{t["cookie_link"]}</a>')}</p>
  <div class="cookie-scelte">
    <button class="bottone secondario" type="button" data-scelta="rifiutati">{t["rifiuta"]}</button>
    <button class="bottone" type="button" data-scelta="accettati">{t["accetta"]}</button>
  </div>
</div>'''


def piede(lang, t):
    priv, cook = LEGALI[lang]
    return f'''<footer class="piede">
  <div class="contenitore">
    <div>
      <img src="{radice(lang)}assets/logo-bianco.svg" width="311" height="102" alt="Bluergo" loading="lazy">
      <p>BLUERGO Srl Electromagnetic Engineering</p>
      <p>{t["indirizzo_riga"]}</p>
      <p>© <span id="anno">2026</span> Bluergo Srl. {t["piva"]}</p>
    </div>
    <ul>
      <li><a href="{priv}">{t["privacy"]}</a></li>
      <li><a href="{cook}">{t["cookie_policy"]}</a></li>
      {f'<li><button type="button" id="preferenze-cookie">{t["pref_cookie"]}</button></li>' if COOKIE_NON_TECNICI else ""}
    </ul>
  </div>
</footer>

<dialog class="finestra" id="finestra" aria-labelledby="finestra-titolo">
  <div class="finestra-pannello" id="finestra-pannello" tabindex="-1">
    <button class="finestra-chiudi" type="button" aria-label="{t["chiudi"]}">×</button>
    <div id="finestra-contenuto"></div>
  </div>
</dialog>

{banner_cookie(lang, t, cook)}'''


def json_ld(lang, t):
    dati = {
        "@context": "https://schema.org", "@type": "Organization",
        "name": "BLUERGO S.r.l.", "alternateName": "Bluergo Electromagnetic Engineering",
        "url": url_pagina(lang, "index.html"), "logo": img_assoluta() + "2017/09/BLUERGO.png",
        "description": t["meta_desc"], "vatID": "IT04614000265",
        "email": "info@bluergo.com", "telephone": "+39 0423 482291", "faxNumber": "+39 0423 472900",
        "address": {"@type": "PostalAddress", "streetAddress": "Via Priuli 15/D",
                    "postalCode": "31033", "addressLocality": "Castelfranco Veneto",
                    "addressRegion": "TV", "addressCountry": "IT"},
        "subOrganization": {"@type": "Organization", "name": "Bluergo Slovakia s.r.o.",
                            "address": {"@type": "PostalAddress", "addressCountry": "SK"}},
    }
    return json.dumps(dati, ensure_ascii=False)


PAGINE = []


def dimensioni(path):
    return DIM.get(path, (969, 875))


def scrivi(lang, pagina, titolo, descrizione, corpo, t, extra="", immagine=None, dati_strutturati=None):
    r = radice(lang)
    canonical = url_pagina(lang, pagina)
    alternate = "\n".join(f'<link rel="alternate" hreflang="{l}" href="{url_pagina(l, pagina)}">' for l in LINGUE)
    alternate += f'\n<link rel="alternate" hreflang="x-default" href="{url_pagina("it", pagina)}">'
    og_alt = "\n".join(f'<meta property="og:locale:alternate" content="{LOCALI_OG[l]}">' for l in LINGUE if l != lang)
    og_img = img_assoluta() + (immagine or "2017/09/p.36-III-cop.jpg")
    og_w, og_h = dimensioni(immagine) if immagine else (1920, 1321)
    ld = json.dumps(dati_strutturati, ensure_ascii=False) if dati_strutturati else json_ld(lang, t)
    robots = '<meta name="robots" content="noindex">\n' if ANTEPRIMA else ""
    js = json.dumps(t["js"], ensure_ascii=False)
    cartella = "." if lang == "it" else lang
    destinazione = os.path.join(cartella, pagina)
    os.makedirs(os.path.dirname(destinazione), exist_ok=True)
    PAGINE.append((lang, pagina))
    with open(destinazione, "w") as f:
        f.write(f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(titolo)}</title>
<meta name="description" content="{E(descrizione)}">
{robots}<link rel="canonical" href="{canonical}">
{alternate}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bluergo">
<meta property="og:title" content="{E(titolo)}">
<meta property="og:description" content="{E(descrizione)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{og_img}">
<meta property="og:image:width" content="{og_w}">
<meta property="og:image:height" content="{og_h}">
<meta property="og:locale" content="{LOCALI_OG[lang]}">
{og_alt}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{E(titolo)}">
<meta name="twitter:description" content="{E(descrizione)}">
<meta name="twitter:image" content="{og_img}">
<script type="application/ld+json">{ld}</script>
<link rel="icon" href="{IMG}2015/10/BLUERG_log.png">
<link rel="preload" href="{r}fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}style.css?v={V}">
</head>
<body>
{testata(lang, pagina, t)}
<main id="contenuto">
{corpo}
</main>
{piede(lang, t)}
<script>window.T={js};window.COOKIE_NON_TECNICI={str(COOKIE_NON_TECNICI).lower()};</script>
{extra}<script src="{r}sito.js?v={V}"></script>
</body>
</html>
''')


def linee(t, home):
    """I due modi di lavorare: su misura e standard Le@f, sempre in evidenza."""
    leaf = "catalogo.html?apri=leaf#home-automation"
    contatti = "#contatti" if home else "index.html#contatti"
    return f'''<div class="linee">
        <article class="linea">
          <h3>{t["pers_h3"]}</h3>
          <p>{t["pers_p"]}</p>
          <a class="bottone secondario" href="{contatti}">{t["pers_btn"]}</a>
        </article>
        <article class="linea leaf">
          <h3>{t["leaf_h3"]}</h3>
          <p>{t["leaf_p"]}</p>
          <a class="bottone secondario" href="{leaf}">{t["leaf_btn"]}</a>
        </article>
      </div>'''


# ======================================================================== HOME

def home(lang):
    t = TESTI[lang]
    settori, valori, documenti = contenuti(lang)
    nomi = {chiave(s): s["nome"] for s in settori}
    sezioni = [
        ("#chi-siamo", t["nav_chi"], "2017/09/ECP_5815.jpg"),
        ("#prodotti", t["nav_prodotti"], "2017/09/p.36-III-cop.jpg"),
        ("catalogo.html#home-appliance", nomi["home-appliance"], "2017/09/ECP_6261.jpg"),
        ("catalogo.html#automotive", nomi["automotive"], "2017/09/5_GDX_3159.jpg"),
        ("catalogo.html#home-automation", nomi["home-automation"], "2017/09/GDX_3226-1.jpg"),
        ("#stabilimenti", t["sez_stabilimenti"], "2015/10/p.2-C.jpg"),
        ("#certificazioni", t["nav_cert"], "2015/10/p.4-A.jpg"),
        ("#contatti", t["nav_contatti"], "2015/10/BLUERGO.jpg"),
    ]
    sezioni_html = "".join(f'''
          <li><a class="sezione-voce" href="{u}"><span class="sezione-foto"><img {foto(lang, f, 600)} alt="" loading="{"eager" if i < 5 else "lazy"}" decoding="async"></span><span class="sezione-nome">{n}</span></a></li>''' for i, (u, n, f) in enumerate(sezioni))

    settori_html = "".join(f'''
        <article class="settore-tessera">
          <img {foto(lang, s["foto"], 800)} alt="" loading="lazy" decoding="async">
          <div class="settore-corpo">
            <h4>{s["nome"]}</h4>
            <p>{s["breve"]}</p>
            <p class="dato"><strong>{s["dato"][0]}</strong>{s["dato"][1]}</p>
            <a class="bottone secondario" href="catalogo.html#{chiave(s)}">{t["vedi_prodotti"].format(n=len(s["prodotti"]))}</a>
          </div>
        </article>''' for s in settori)

    sigle = ["IT / EN / DE", "IT / EN / FR", "IT / EN / DE", "IT / EN", "IT / EN", ""]
    nomi_doc = [n for n, _, _, _ in documenti]
    documenti = [((f"{n} ({s})" if s and nomi_doc.count(n) > 1 else n), l, i, f) for (n, l, i, f), s in zip(documenti, sigle)]
    documenti_html = "".join(f'''
        <li><button type="button" class="documento" data-pdf="{IMG}{f}" data-titolo="{E(n)}" data-info="{E((l + '. ') if l else '')}{E(i)}">
          <span class="documento-icona" aria-hidden="true">PDF</span>
          <span class="nome">{n}</span>
          <span class="info">{(l + ". ") if l else ""}{i}</span>
        </button></li>''' for n, l, i, f in documenti)

    storia = f'''<template id="pop-chi-siamo">
  <h2 id="finestra-titolo">{t["storia_h2"]}</h2>
  <p class="finestra-intro">{t["storia_intro"]}</p>
  {"".join(f"<p>{x}</p>" for x in t["storia_p"])}
  <h3>{t["storia_valori"]}</h3>
  <ul class="valori">{"".join(f"<li><h4>{a}</h4><p>{b}</p></li>" for a, b in valori)}</ul>
  <div class="sedi chiare">
    <div><strong>{t["sede_it"]}</strong><span>{t["sede_it_txt"]}</span></div>
    <div><strong>{t["sede_sk"]}</strong><span>{t["sede_sk_txt"]}</span></div>
  </div>
</template>'''

    priv = LEGALI[lang][0]
    corpo = f'''<section class="vetrina" aria-labelledby="titolo">
    <div class="contenitore vetrina-centro">
      <img class="marchio" src="{radice(lang)}assets/logo.svg" width="311" height="102" alt="{t["marchio_alt"]}" fetchpriority="high" decoding="async">
      <div class="didascalia-finestra">
        <div class="didascalia">
          <h1 id="titolo">{t["hero_h1"]}</h1>
          <p>{t["hero_p"]}</p>
          <div class="vetrina-azioni"><a class="bottone" href="#contatti">{t["hero_btn1"]}</a><a class="bottone secondario" href="catalogo.html">{t["hero_btn2"]}</a></div>
        </div>
      </div>
    </div>
    <nav class="sezioni" aria-label="{t["sezioni_aria"]}">
      <div class="sezioni-barra contenitore">
        <p>{t["esplora"]}</p>
        <div class="sezioni-frecce">
          <button type="button" class="freccia" data-dir="-1" aria-label="{t["prec"]}">‹</button>
          <button type="button" class="freccia" data-dir="1" aria-label="{t["succ"]}">›</button>
        </div>
      </div>
      <ul class="sezioni-scorri" id="sezioni-scorri">{sezioni_html}
      </ul>
    </nav>
  </section>

  <section class="cifre" id="chi-siamo" aria-labelledby="titolo-chi">
    <div class="contenitore">
      <div>
        <h2 id="titolo-chi">{t["nav_chi"]}</h2>
        <p>{t["chi_p1"]}</p>
        <p>{t["chi_p2"]}</p>
        <div class="azioni"><button class="bottone secondario" type="button" data-popup="pop-chi-siamo">{t["chi_btn"]}</button></div>
      </div>
      <div class="targa">
        <span class="viti" aria-hidden="true"></span>
        <div class="targa-intestazione">Bluergo S.r.l. <span>Electromagnetic Engineering</span></div>
        <table>
          <caption class="salta">{t["targa_caption"]}</caption>
          <tbody>
            <tr><th scope="row">{t["t_rame"]}</th><td>600<small>{t["t_tonnellate"]}</small></td></tr>
            <tr><th scope="row">{t["t_pezzi"]}</th><td>20<small>{t["t_milioni"]}</small></td></tr>
            <tr><th scope="row">{t["t_cablaggi"]}</th><td>{migliaia(lang, 4300)}<small>km</small></td></tr>
            <tr><th scope="row">{t["t_dipendenti"]}</th><td>92</td></tr>
            <tr><th scope="row">{t["t_cert"]}</th><td class="testo">IATF 16949:2016<br>ISO 9001</td></tr>
            <tr><th scope="row">{t["t_stab"]}</th><td class="testo">{t["t_stab_val"]}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <section class="settori" id="prodotti" aria-labelledby="titolo-settori">
    <div class="contenitore">
      <div class="prodotti-testa">
        <div>
          <h2 id="titolo-settori">{t["prod_h2"]}</h2>
          <p class="sottotitolo">{t["prod_sotto"]}</p>
        </div>
        <p>{t["prod_intro"]}</p>
      </div>
      {linee(t, True)}
      <div class="passi">
        <h3>{t["passi_h3"]}</h3>
        <ol>{"".join(f"<li>{x}</li>" for x in t["passi"])}</ol>
      </div>
      <h3 class="settori-titolo">{t["settori_h3"]}</h3>
      <div class="settori-griglia">{settori_html}
      </div>
      <p class="centro"><a class="bottone" href="catalogo.html">{t["apri_catalogo"]}</a></p>
    </div>
  </section>

  <section class="chi" id="stabilimenti" aria-labelledby="titolo-produzione">
    <img {foto(lang, "2015/10/p.2-C.jpg", 900)} alt="{t["stab_foto_alt"]}" loading="lazy" decoding="async">
    <div class="chi-testo">
      <h2 id="titolo-produzione">{t["stab_h2"]}</h2>
      <p>{t["stab_p"]}</p>
      <div class="sedi">
        <div><strong>{t["sede_it"]}</strong><span>{t["stab_it_txt"]}</span></div>
        <div><strong>{t["sede_sk"]}</strong><span>{t["stab_sk_txt"]}</span></div>
      </div>
      <p>{t["stab_erp"]}</p>
    </div>
  </section>

  <section class="documenti" id="certificazioni" aria-labelledby="titolo-cert">
    <div class="contenitore">
      <div>
        <h2 id="titolo-cert">{t["cert_h2"]}</h2>
        <p>{t["cert_p"]}</p>
      </div>
      <ul class="documenti-griglia">{documenti_html}
      </ul>
    </div>
  </section>

  <section class="contatti" id="contatti" aria-labelledby="titolo-contatti">
    <div class="contenitore">
      <div>
        <h2 id="titolo-contatti">{t["cont_h2"]}</h2>
        <p>{t["cont_p"]}</p>
        <dl class="recapiti">
          <div><dt>{t["telefono"]}</dt><dd><a href="tel:+390423482291">+39 0423 482291</a></dd></div>
          <div><dt>{t["email"]}</dt><dd><a href="mailto:info@bluergo.com">info@bluergo.com</a></dd></div>
          <div><dt>{t["indirizzo"]}</dt><dd>{t["indirizzo_val"]}<br><a href="https://www.google.com/maps/search/?api=1&amp;query=Bluergo+Via+Priuli+15D+Castelfranco+Veneto">{t["maps"]}</a></dd></div>
        </dl>
      </div>
      <form class="modulo" id="modulo" novalidate>
        <h3>{t["form_h3"]}</h3>
        <div class="riga">
          <div><label for="nome">{t["f_nome"]}</label><input id="nome" name="nome" autocomplete="given-name" required></div>
          <div><label for="cognome">{t["f_cognome"]}</label><input id="cognome" name="cognome" autocomplete="family-name" required></div>
        </div>
        <div class="riga">
          <div><label for="email">{t["f_email"]}</label><input id="email" name="email" type="email" autocomplete="email" required></div>
          <div><label for="azienda">{t["f_azienda"]} <span>({t["facoltativo"]})</span></label><input id="azienda" name="azienda" autocomplete="organization"></div>
        </div>
        <div><label for="oggetto">{t["f_oggetto"]}</label><input id="oggetto" name="oggetto" required></div>
        <div><label for="messaggio">{t["f_messaggio"]}</label><textarea id="messaggio" name="messaggio" required></textarea></div>
        <label class="consenso"><input type="checkbox" id="privacy" name="privacy" required> <span>{t["f_consenso"].format(link=f'<a href="{priv}">{t["f_privacy_link"]}</a>')}</span></label>
        <div><button class="bottone" type="submit">{t["f_invia"]}</button></div>
        <p class="nota">{t["f_nota"]}</p>
        <p class="esito" id="esito" role="status" hidden>{t["f_esito"]}</p>
      </form>
    </div>
  </section>
{storia}'''
    scrivi(lang, "index.html", t["meta_titolo"], t["meta_desc"], corpo, t)


# ======================================================================== CATALOGO

def voce_prodotto(lang, t, p, livello):
    breve = numero(lang, IN_BREVE[p["id"]].format(filo=t["filo"], pfc=t["pfc"]))
    return f'''
          <li>
            <a class="prodotto" href="{PROF}prodotti/{p["id"]}.html" data-prodotto="{p["id"]}">
              <span class="prodotto-foto"><img src="{IMG}{miniatura(p["img"])}" width="300" height="300" alt="" loading="lazy" decoding="async"></span>
              <{livello} class="prodotto-nome">{p["nome"]}</{livello}>
              <span class="prodotto-breve">{breve}</span>
            </a>
          </li>'''


def specifiche(t, p):
    """Tabella e punti elenco della scheda tecnica."""
    j, h = t["js"], ""
    if p.get("dati"):
        h += f'<div><h2>{j["tecniche"]}</h2><dl>' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in p["dati"]) + "</dl></div>"
    for campo in ("tecniche", "generali"):
        if p.get(campo):
            h += f"<div><h2>{j[campo]}</h2><ul>" + "".join(f"<li>{x}</li>" for x in p[campo]) + "</ul></div>"
    return h


def pagine_prodotto(lang):
    """Una pagina per ogni prodotto, in prodotti/: indirizzo condivisibile e leggibile dai motori di ricerca."""
    from urllib.parse import quote
    t = TESTI[lang]
    settori, _, _ = contenuti(lang)
    for s in settori:
        for p in s["prodotti"]:
            pagina = f"prodotti/{p['id']}.html"
            altri = "".join(voce_prodotto(lang, t, x, "h3") for x in s["prodotti"] if x is not p)
            corpo = f'''<div class="contenitore pagina-prodotto">
    <nav class="briciole" aria-label="{t["percorso"]}"><a href="../index.html">{t["home"]}</a> / <a href="../catalogo.html">{t["cat_h1"]}</a> / <a href="../catalogo.html#{chiave(s)}">{s["nome"]}</a></nav>
    <article>
      <div class="scheda-pop">
        <figure><img {foto(lang, p["img"], 800)} alt="{E(p["nome"])}" fetchpriority="high"></figure>
        <div>
          <h1>{p["nome"]}</h1>
          {"".join(f"<p>{d}</p>" for d in p["desc"])}
          <p class="azioni"><a class="bottone" href="../index.html?prodotto={quote(p["nome"])}#contatti">{t["js"]["chiedi"]}</a><a class="bottone secondario" href="../catalogo.html">{t["torna_catalogo"]}</a></p>
        </div>
      </div>
      <div class="specifiche">{specifiche(t, p)}</div>
    </article>
    <section class="altri" aria-labelledby="titolo-altri">
      <h2 id="titolo-altri">{t["altri"].format(settore=s["nome"])}</h2>
      <ul class="griglia-prodotti">{altri}
      </ul>
    </section>
  </div>'''
            d = p["desc"][0]
            if len(d) > 160:
                d = d[:157].rsplit(" ", 1)[0].rstrip(",;:. ") + "…"
            ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": n, "name": nome, "item": url_pagina(lang, u)} for n, (nome, u) in
                enumerate([(t["home"], "index.html"), (t["cat_h1"], "catalogo.html"), (p["nome"], pagina)], 1)]}
            scrivi(lang, pagina, f'{p["nome"]} | Bluergo', d, corpo, t, immagine=p["img"], dati_strutturati=ld)


def catalogo(lang):
    t = TESTI[lang]
    settori, _, _ = contenuti(lang)
    filtri = f'<button type="button" class="filtro" data-filtro="tutti" aria-pressed="true">{t["tutti"]} <span>{sum(len(s["prodotti"]) for s in settori)}</span></button>' + "".join(
        f'<button type="button" class="filtro" data-filtro="{chiave(s)}" aria-pressed="false">{s["nome"]} <span>{len(s["prodotti"])}</span></button>'
        for s in settori)

    def gruppo(s):
        voci = "".join(voce_prodotto(lang, t, p, "h3") for p in s["prodotti"])
        resto = " ".join(s["intro"][1:])
        return f'''
      <section class="gruppo" data-settore="{chiave(s)}" aria-labelledby="g-{chiave(s)}">
        <div class="gruppo-testa">
          <h2 id="g-{chiave(s)}">{s["nome"]} <span>{t["n_prodotti"].format(n=len(s["prodotti"]))}</span></h2>
          <p>{s["intro"][0]}</p>
        </div>
        <ul class="griglia-prodotti">{voci}
        </ul>
        <p class="gruppo-nota">{resto}</p>
      </section>'''

    corpo = f'''<section class="testa-catalogo" aria-labelledby="titolo-catalogo">
    <div class="contenitore">
      <nav class="briciole" aria-label="{t["percorso"]}"><a href="index.html">{t["home"]}</a> / {t["cat_h1"]}</nav>
      <h1 id="titolo-catalogo">{t["cat_h1"]}</h1>
      <p class="cat-istruzioni">{t["cat_p"]}</p>
      <div class="filtri" role="group" aria-label="{t["filtra"]}">{filtri}</div>
    </div>
  </section>
  <div class="catalogo">
    <div class="contenitore" id="griglia">{"".join(gruppo(s) for s in settori)}
    </div>
    <section class="contenitore catalogo-linee" aria-labelledby="titolo-linee">
      <h2 id="titolo-linee">{t["prod_sotto"]}</h2>
      {linee(t, False)}
      <p class="centro nota-catalogo">{t["cat_nota"]} <a href="index.html#contatti">{t["scrivici"]}</a></p>
    </section>
  </div>'''

    prodotti = {}
    for s in settori:
        for p in s["prodotti"]:
            prodotti[p["id"]] = {k: p.get(k) for k in ("nome", "img", "desc", "dati", "tecniche", "generali")}
            prodotti[p["id"]]["nomeSettore"] = s["nome"]
            r = ridotta(p["img"], 800)
            prodotti[p["id"]]["src"] = (radice(lang) + r[0]) if r else IMG + p["img"]
    extra = f'<script>window.PRODOTTI={json.dumps(prodotti, ensure_ascii=False)};window.IMG="{IMG}";</script>\n'
    scrivi(lang, "catalogo.html", t["cat_meta_titolo"], t["cat_meta_desc"], corpo, t, extra)


for lang in LINGUE:
    IMG = img_locale(lang)
    home(lang)
    catalogo(lang)
    PROF = "../"
    IMG = img_locale(lang)
    pagine_prodotto(lang)
    PROF = ""

# ======================================================================== FILE DI SERVIZIO
with open("sitemap.xml", "w") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + "".join(f"<url><loc>{url_pagina(l, p)}</loc></url>\n" for l, p in PAGINE) + "</urlset>\n")
with open("robots.txt", "w") as f:
    f.write(f"User-agent: *\nAllow: /\n\nSitemap: {BASE_URL}sitemap.xml\n")
t = TESTI["it"]
with open("404.html", "w") as f:  # indirizzi assoluti: viene mostrata a qualsiasi profondità
    f.write(f'''<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{t["nf_h1"]} | Bluergo</title>
<link rel="stylesheet" href="{BASE_URL}style.css?v={V}">
</head>
<body>
<main class="contenitore non-trovata">
  <a href="{BASE_URL}"><img src="{BASE_URL}assets/logo.svg" width="311" height="102" alt="Bluergo"></a>
  <h1>{t["nf_h1"]}</h1>
  <p>{t["nf_p"]} <span lang="en">Page not found.</span></p>
  <p class="azioni"><a class="bottone" href="{BASE_URL}">Italiano</a>{"".join(f'<a class="bottone secondario" href="{BASE_URL}{l}/" lang="{l}">{NOMI_LINGUE[l]}</a>' for l in LINGUE if l != "it")}</p>
</main>
</body>
</html>
''')
# Elenco di foto, logo e PDF usati dal sito: lo legge il workflow che li copia in assets/uploads/
import re
usati = set()
for cartella in ["."] + [l for l in LINGUE if l != "it"]:
    for nome in ("index.html", "catalogo.html"):
        testo = open(os.path.join(cartella, nome)).read()
        usati.update(re.findall(r'(?:wp-content|assets)/uploads/([0-9]{4}/[0-9]{2}/[^"\'\s#?)]+)', testo))
        usati.update(re.findall(r'"img": "([0-9]{4}/[0-9]{2}/[^"]+)"', testo))
usati |= SORGENTI_RIDOTTE
with open("assets.txt", "w") as f:
    f.write("\n".join(sorted(usati)) + "\n")

print("sito generato in", ", ".join(LINGUE), "| file esterni usati:", len(usati), "| asset locali:", "sì" if LOCALE else "no")
