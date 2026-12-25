"""Estrae dal catalogo PDF ufficiale il datasheet di ogni prodotto. Serve qpdf. Uso: python3 estrai_schede.py
Da rieseguire solo se cambia il catalogo (controllare i numeri di pagina in PAGINE_CATALOGO, dati.py)."""
import os
import subprocess
from dati import PAGINE_CATALOGO

os.makedirs("assets/schede", exist_ok=True)
for sigla, file in (("it-en-de", "CAT.-IT-EN-DE-1_18.pdf"), ("it-en-fr", "CAT.-IT-EN-FR-1_18.pdf")):
    for prodotto, pagine in PAGINE_CATALOGO.items():
        subprocess.run(["qpdf", "--empty", "--object-streams=generate", "--pages", f"assets/uploads/2018/01/{file}", pagine, "--",
                        f"assets/schede/bluergo-{prodotto}-{sigla}.pdf"], check=True)
