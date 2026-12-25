(function(){
  var T=window.T||{};
  var anno=document.getElementById('anno');
  if(anno)anno.textContent=new Date().getFullYear();

  /* ---------- Menu ad hamburger (solo su finestre strette) ---------- */
  var hamburger=document.querySelector('.hamburger');
  var menu=document.getElementById('menu');
  var velo=document.querySelector('.velo');
  function menuAperto(){return menu.classList.contains('aperta');}
  function apriMenu(){
    menu.classList.add('aperta');velo.hidden=false;
    requestAnimationFrame(function(){velo.classList.add('visibile');});
    hamburger.setAttribute('aria-expanded','true');hamburger.setAttribute('aria-label',hamburger.dataset.chiudi);
  }
  function chiudiMenu(){
    if(!menuAperto())return;
    menu.classList.remove('aperta');velo.classList.remove('visibile');
    setTimeout(function(){if(!menuAperto())velo.hidden=true;},300);
    hamburger.setAttribute('aria-expanded','false');hamburger.setAttribute('aria-label',hamburger.dataset.apri);
  }
  if(hamburger){
    hamburger.addEventListener('click',function(){menuAperto()?chiudiMenu():apriMenu();});
    velo.addEventListener('click',chiudiMenu);
    menu.addEventListener('click',function(e){if(e.target.closest('a'))chiudiMenu();});
    window.matchMedia('(min-width:961px)').addEventListener('change',function(m){if(m.matches)chiudiMenu();});
  }

  /* lingua: si apre la home nella lingua scelta, dall'inizio */
  document.querySelectorAll('[data-lingua]').forEach(function(a){
    a.addEventListener('click',function(){a.href=a.href.split('#')[0];});
  });

  /* ---------- Finestra pop-up ---------- */
  var finestra=document.getElementById('finestra');
  var pannello=document.getElementById('finestra-pannello');
  var contenuto=document.getElementById('finestra-contenuto');
  var origine=null;
  function apri(html,larga){
    origine=document.activeElement;
    contenuto.innerHTML=html;
    pannello.classList.toggle('larga',!!larga);
    pannello.scrollTop=0;
    if(finestra.showModal)finestra.showModal();else finestra.setAttribute('open','');
    pannello.focus({preventScroll:true});
  }
  function chiudi(){
    if(!finestra.open)return;
    finestra.close?finestra.close():finestra.removeAttribute('open');
  }
  finestra.addEventListener('close',function(){
    if(history.state&&history.state.scheda)history.back();
    contenuto.innerHTML='';
    if(origine&&origine.focus)origine.focus({preventScroll:true});
  });
  finestra.querySelector('.finestra-chiudi').addEventListener('click',chiudi);
  finestra.addEventListener('click',function(e){if(e.target===finestra)chiudi();});
  /* scorrere sullo sfondo, fuori dal riquadro, chiude; dentro il riquadro si legge fino in fondo */
  finestra.addEventListener('wheel',function(e){if(e.target===finestra)chiudi();},{passive:true});
  var yTocco=null;
  finestra.addEventListener('touchstart',function(e){yTocco=e.target===finestra?e.touches[0].clientY:null;},{passive:true});
  finestra.addEventListener('touchmove',function(e){
    if(yTocco!==null&&Math.abs(yTocco-e.touches[0].clientY)>30){chiudi();yTocco=null;}
  },{passive:true});

  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-popup]');if(!b)return;
    var t=document.getElementById(b.getAttribute('data-popup'));
    if(t)apri(t.innerHTML);
  });

  /* documenti PDF */
  var touch=window.matchMedia('(pointer:coarse)').matches||window.innerWidth<700;
  document.addEventListener('click',function(e){
    var b=e.target.closest('.documento');if(!b)return;
    var url=b.getAttribute('data-pdf'),tit=b.getAttribute('data-titolo'),info=b.getAttribute('data-info');
    var vista=touch?'<p class="finestra-intro">'+T.pdf_mobile+'</p>'
      :'<iframe class="pdf" src="'+url+'#view=FitH" title="'+tit+'"></iframe>';
    apri('<h2 id="finestra-titolo">'+tit+'</h2><p class="nota">'+info+'</p>'+vista+
      '<p class="azioni"><a class="bottone" href="'+url+'" target="_blank" rel="noopener noreferrer">'+T.apri_pdf+'</a></p>',!touch);
  });

  /* ---------- Logo: quello piccolo in alto compare quando il logo grande esce dalla vista ---------- */
  var marchio=document.querySelector('.marchio');
  if(marchio&&'IntersectionObserver' in window){
    new IntersectionObserver(function(v){
      document.documentElement.classList.toggle('marchio-visibile',v[v.length-1].isIntersecting);
    },{rootMargin:'-80px 0px 0px 0px'}).observe(marchio);
  }

  /* ---------- Striscia sezioni ---------- */
  var striscia=document.getElementById('sezioni-scorri');
  if(striscia){
    document.querySelectorAll('.freccia').forEach(function(b){
      b.addEventListener('click',function(){
        striscia.scrollBy({left:Number(b.getAttribute('data-dir'))*striscia.clientWidth*0.8,behavior:'smooth'});
      });
    });
    striscia.addEventListener('keydown',function(e){
      if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
      var voci=[].slice.call(striscia.querySelectorAll('a')),i=voci.indexOf(document.activeElement);
      if(i<0)return;e.preventDefault();
      var n=voci[Math.max(0,Math.min(voci.length-1,i+(e.key==='ArrowRight'?1:-1)))];
      n.focus();n.scrollIntoView({inline:'nearest',block:'nearest',behavior:'smooth'});
    });
  }

  /* ---------- Movimento ----------
     Senza script, o con "riduci movimento" attivo, tutto è già visibile e completo. */
  var fermo=window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* esegue una volta, quando l'elemento entra in vista */
  function quandoVisto(el,soglia,fai){
    if(fermo||!el||!('IntersectionObserver' in window))return;
    el.classList.add('attesa');
    var o=new IntersectionObserver(function(v){
      if(!v[v.length-1].isIntersecting)return;
      o.disconnect();el.classList.remove('attesa');el.classList.add('visto');if(fai)fai();
    },{threshold:soglia});
    o.observe(el);
  }

  /* numeri di Chi siamo: contano da zero una sola volta */
  var kpi=document.querySelector('.kpi');
  if(kpi&&!fermo&&'IntersectionObserver' in window){
    var numeri=[].map.call(kpi.querySelectorAll('[data-conta]'),function(e){
      var finale=e.textContent,sep=(finale.match(/\D/)||[''])[0];
      return {e:e,finale:finale,sep:sep,n:Number(finale.replace(/\D/g,''))};
    });
    var largo=function(){numeri.forEach(function(x){x.e.style.minWidth='';x.e.style.minWidth=x.e.offsetWidth+'px';});};
    var scrivi=function(x,n){x.e.textContent=x.sep?String(n).replace(/\B(?=(\d{3})+$)/g,x.sep):String(n);};
    largo();numeri.forEach(function(x){scrivi(x,0);});
    quandoVisto(kpi,.3,function(){
      var via=null;
      requestAnimationFrame(function passo(ora){
        via=via||ora;
        var p=Math.min(1,(ora-via)/1100),f=1-Math.pow(1-p,3);
        numeri.forEach(function(x){if(p<1)scrivi(x,Math.round(x.n*f));else{x.e.textContent=x.finale;x.e.style.minWidth='';}});
        if(p<1)requestAnimationFrame(passo);
      });
    });
  }

  quandoVisto(document.querySelector('.mappa'),.5);

  /* filo di rame dei 5 passaggi: a ogni passaggio fa una piccola bobina e l'impulso lo percorre con lo scorrimento */
  var passi=document.getElementById('passi');
  if(passi&&window.ResizeObserver){
    var NS='http://www.w3.org/2000/svg',voci=[].slice.call(passi.children);
    var svg=document.createElementNS(NS,'svg');svg.setAttribute('class','filo-passi');svg.setAttribute('aria-hidden','true');
    svg.innerHTML='<path class="filo-base"/><path class="filo-acceso"/><g class="filo-impulso"><path class="filo-scia"/><path class="filo-testa"/><circle class="alone" r="11"/><circle r="4.5"/></g>';
    var tracce=svg.querySelectorAll('path'),impulso=svg.querySelector('g'),teste=svg.querySelectorAll('circle');
    var lung=0,soglie=[],ora=0,meta=0,attivo=false,verticale=false;
    passi.classList.add('filato');
    /* la lista deve contenere solo voci: il disegno sta accanto, sovrapposto */
    var guscio=document.createElement('div');guscio.style.position='relative';
    passi.parentNode.insertBefore(guscio,passi);guscio.appendChild(passi);guscio.appendChild(svg);

    /* spira lungo l'asse di marcia: s = avanzamento, h = altezza della spira */
    function bobinaDa(s0,giri,a,r){
      var p=[];
      for(var k=1;k<=giri*20;k++){var t=2*Math.PI*k/20;p.push([s0+a*t-r*.55*Math.sin(t),r*(1-Math.cos(t))]);}
      return p;
    }
    function disegna(){
      verticale=getComputedStyle(passi).gridTemplateColumns.split(' ').length===1;
      var W=passi.offsetWidth,H=passi.offsetHeight,base=verticale?6:38,r=verticale?12:15,a=verticale?1.5:2.2,giri=4;
      svg.setAttribute('width',W);svg.setAttribute('height',H);
      var pt=function(q){return verticale?[(base+q[1]).toFixed(1),q[0].toFixed(1)]:[q[0].toFixed(1),(base-q[1]).toFixed(1)];};
      var d='M'+pt([0,0]).join(' '),fini=[];
      voci.forEach(function(li){
        var s=(verticale?li.offsetTop:li.offsetLeft)+8;
        d+='L'+pt([s,0]).join(' ')+bobinaDa(s,giri,a,r).map(function(q){return 'L'+pt(q).join(' ');}).join('');
        fini.push(d);
      });
      d+='L'+pt([verticale?H:W,0]).join(' ');
      [].forEach.call(tracce,function(t){t.setAttribute('d',d);});
      lung=tracce[0].getTotalLength();
      var prova=document.createElementNS(NS,'path');
      soglie=fini.map(function(x){prova.setAttribute('d',x);return prova.getTotalLength()/lung;});
      mostra(ora);aggiorna();
    }
    function tratto(el,da,a){
      da=Math.max(0,da);a=Math.max(da,Math.min(lung,a));
      el.style.display=a-da<.5?'none':'';
      el.style.strokeDasharray=(a-da)+' '+(lung+50);el.style.strokeDashoffset=-da;
    }
    function mostra(p){
      var l=p*lung,q=tracce[0].getPointAtLength(l);
      tratto(tracce[1],0,l);tratto(tracce[2],l-70,l-26);tratto(tracce[3],l-26,l);
      [].forEach.call(teste,function(c){c.setAttribute('cx',q.x);c.setAttribute('cy',q.y);});
      impulso.style.opacity=fermo||p<.004||p>.996?0:1;
      voci.forEach(function(li,i){li.classList.toggle('acceso',p>=soglie[i]-.02);});
    }
    function calcola(){
      var b=passi.getBoundingClientRect(),v=window.innerHeight;
      var inizio=v*.82,fine=verticale?v*.55:v*.34; /* parte quando la lista entra dal basso, arriva quando è ben in vista */
      var pos=verticale?inizio-b.top:inizio-b.top,corsa=verticale?(inizio-fine)+b.height:inizio-fine;
      return Math.max(0,Math.min(1,pos/corsa));
    }
    function anima(){
      ora+=(meta-ora)*.11;
      if(Math.abs(meta-ora)<.0008){ora=meta;attivo=false;}
      mostra(ora);
      if(attivo)requestAnimationFrame(anima);
    }
    function aggiorna(){
      meta=fermo?1:calcola();
      if(fermo){ora=1;mostra(1);return;}
      if(!attivo&&meta!==ora){attivo=true;requestAnimationFrame(anima);}
    }
    new ResizeObserver(disegna).observe(passi);
    if(!fermo)window.addEventListener('scroll',aggiorna,{passive:true});
  }

  /* ---------- Catalogo ---------- */
  var griglia=document.getElementById('griglia');
  if(griglia&&window.PRODOTTI){
    var filtri=document.querySelectorAll('.filtro');
    function filtra(chiave){
      if(!document.querySelector('.filtro[data-filtro="'+chiave+'"]'))chiave='tutti';
      var barra=document.getElementById('filtri');
      filtri.forEach(function(f){
        var attivo=f.getAttribute('data-filtro')===chiave;
        f.setAttribute('aria-pressed',attivo);
        /* su telefono la barra scorre: il filtro scelto resta in vista */
        if(attivo)barra.scrollLeft=f.offsetLeft-(barra.clientWidth-f.offsetWidth)/2;
      });
      griglia.querySelectorAll('.gruppo').forEach(function(g){g.hidden=chiave!=='tutti'&&g.getAttribute('data-settore')!==chiave;});
    }
    filtri.forEach(function(f){f.addEventListener('click',function(){
      var k=f.getAttribute('data-filtro');filtra(k);
      history.replaceState(null,'',k==='tutti'?location.pathname:location.pathname+'#'+k);
    });});
    filtra(location.hash.slice(1)||'tutti');

    function scheda(id){
      var p=window.PRODOTTI[id];if(!p)return;
      var h='<div class="scheda-pop"><figure class="riquadro"><img src="'+p.src+'" alt="'+p.nome+'" width="'+p.w+'" height="'+p.h+'"></figure><div>'+
        '<p class="nota">'+p.nomeSettore+'</p><h2 id="finestra-titolo">'+p.nome+'</h2>'+
        p.desc.map(function(d){return '<p>'+d+'</p>';}).join('')+'</div></div><div class="specifiche">'+p.specifiche;
      h+='</div><p class="azioni"><a class="bottone" href="index.html?prodotto='+encodeURIComponent(p.nome)+'#contatti">'+T.chiedi+'</a><a class="bottone secondario" href="prodotti/'+id+'.html">'+T.pagina+'</a></p>';
      apri(h,true);
    }
    griglia.addEventListener('click',function(e){
      var b=e.target.closest('.prodotto');
      /* clic normale: pop-up. Con Ctrl, Cmd, Maiusc o tasto centrale il link apre la pagina del prodotto */
      if(!b||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      var id=b.getAttribute('data-prodotto');
      history.pushState({scheda:id},'','?apri='+id);
      scheda(id);
    });
    /* il tasto Indietro chiude la scheda e resta nel catalogo */
    window.addEventListener('popstate',function(e){
      var id=e.state&&e.state.scheda;
      if(id){if(!finestra.open)scheda(id);}
      else chiudi();
    });
    var daAprire=new URLSearchParams(location.search).get('apri');
    if(daAprire&&window.PRODOTTI[daAprire]){
      var bott=griglia.querySelector('[data-prodotto="'+daAprire+'"]');
      if(bott)bott.scrollIntoView({block:'center'});
      scheda(daAprire);
    }
  }

  /* ---------- Modulo contatti ---------- */
  function copia(testo,bottone){
    var etichetta=bottone.textContent;
    function fatto(ok){bottone.textContent=ok?T.copiato:T.non_copiato;setTimeout(function(){bottone.textContent=etichetta;},2500);}
    if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(testo).then(function(){fatto(true);},function(){fatto(false);});}
    else{
      var a=document.createElement('textarea');a.value=testo;a.setAttribute('readonly','');a.style.cssText='position:fixed;opacity:0';
      document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy');}catch(err){}
      document.body.removeChild(a);fatto(ok);
    }
  }
  var modulo=document.getElementById('modulo');
  if(modulo){
    var MAX=10*1024*1024,TIPI=/\.(pdf|step|stp|iges|igs|dxf|zip)$/i;
    var esito=document.getElementById('esito'),conferma=document.getElementById('conferma');
    var zona=document.getElementById('zona'),scegli=document.getElementById('allegati'),elenco=document.getElementById('elenco-file');
    var invia=modulo.querySelector('.invia'),etichettaInvia=invia.textContent,file=[],inCorso=false;
    var campi=[].slice.call(modulo.querySelectorAll('[required],#email'));

    var par=new URLSearchParams(location.search);
    if(par.get('prodotto'))modulo.elements.oggetto.value=T.info_su+par.get('prodotto');
    if(par.get('disegno'))modulo.elements.oggetto.value=T.disegno_di+par.get('disegno');

    /* --- controlli: l'errore appare quando si lascia il campo e sparisce appena è corretto --- */
    function mostraErrore(id,testo){
      var p=document.getElementById('err-'+id);
      p.textContent=testo;p.hidden=!testo;
    }
    function errore(c){
      if(c.type==='checkbox')return c.checked?'':T.e_consenso;
      if(!c.value.trim())return T.e_vuoto;
      if(c.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value.trim()))return T.e_email;
      return '';
    }
    function controlla(c){
      var e=errore(c);
      mostraErrore(c.id,e);
      c.setAttribute('aria-invalid',e?'true':'false');
      c.classList.toggle('valido',!e&&c.type!=='checkbox');
      return !e;
    }
    campi.forEach(function(c){
      c.addEventListener('blur',function(){if(c.value.trim()||c.hasAttribute('aria-invalid'))controlla(c);});
      c.addEventListener(c.type==='checkbox'?'change':'input',function(){
        if(c.hasAttribute('aria-invalid')||(c.type==='email'&&!errore(c)))controlla(c);
      });
    });

    /* --- allegati --- */
    function peso(n){
      var v=n<1048576?[Math.max(1,Math.round(n/1024)),'KB']:[Math.round(n/104857.6)/10,'MB'];
      return v[0].toLocaleString(document.documentElement.lang)+' '+(document.documentElement.lang==='fr'?v[1].replace('B','o'):v[1]);
    }
    function disegnaElenco(){
      elenco.textContent='';
      file.forEach(function(f,i){
        var li=document.createElement('li'),n=document.createElement('span'),s=document.createElement('small'),x=document.createElement('button');
        n.textContent=f.name;s.textContent=peso(f.size);
        x.type='button';x.textContent='×';x.setAttribute('aria-label',T.rimuovi.replace('{nome}',f.name));
        x.addEventListener('click',function(){if(inCorso)return;file.splice(i,1);mostraErrore('allegati','');disegnaElenco();scegli.focus();});
        li.appendChild(n);li.appendChild(s);li.appendChild(x);elenco.appendChild(li);
      });
    }
    function aggiungi(nuovi){
      if(inCorso)return;
      var err=[];
      [].forEach.call(nuovi,function(f){
        if(file.some(function(g){return g.name===f.name&&g.size===f.size;}))return;
        var totale=file.reduce(function(a,g){return a+g.size;},0);
        if(!TIPI.test(f.name))err.push(T.e_tipo.replace('{nome}',f.name));
        else if(totale+f.size>MAX)err.push(T.e_peso.replace('{nome}',f.name));
        else file.push(f);
      });
      mostraErrore('allegati',err.join(' '));
      disegnaElenco();
    }
    scegli.addEventListener('change',function(){aggiungi(scegli.files);scegli.value='';});
    ['dragenter','dragover'].forEach(function(t){zona.addEventListener(t,function(e){e.preventDefault();zona.classList.add('sopra');});});
    zona.addEventListener('dragleave',function(e){if(!zona.contains(e.relatedTarget))zona.classList.remove('sopra');});
    zona.addEventListener('drop',function(e){e.preventDefault();zona.classList.remove('sopra');aggiungi(e.dataTransfer.files);});
    /* un file lasciato per sbaglio fuori dal riquadro non deve far uscire dalla pagina */
    ['dragover','drop'].forEach(function(t){window.addEventListener(t,function(e){
      if(e.dataTransfer&&[].indexOf.call(e.dataTransfer.types,'Files')>=0)e.preventDefault();
    });});

    /* --- invio --- */
    function testoMessaggio(){
      var f=modulo.elements;
      return f.oggetto.value.trim()+'\n\n'+T.m_nome+': '+f.nome.value.trim()+' '+f.cognome.value.trim()+'\n'+T.m_azienda+': '+f.azienda.value.trim()+
        '\n'+T.m_email+': '+f.email.value.trim()+'\n\n'+f.messaggio.value.trim();
    }
    function mostraEsito(testo){
      esito.textContent=testo;
      var box=document.createElement('div');box.className='esito-azioni';
      [[T.copia_msg,testoMessaggio],[T.copia_email,function(){return 'info@bluergo.com';}]].forEach(function(v){
        var b=document.createElement('button');b.type='button';b.className='bottone secondario piccolo';b.textContent=v[0];
        b.addEventListener('click',function(){copia(v[1](),b);});box.appendChild(b);
      });
      esito.appendChild(box);esito.hidden=false;
    }
    function caricamento(si){
      inCorso=si;invia.disabled=si;invia.classList.toggle('carica',si);
      invia.textContent=si?T.invio:etichettaInvia;modulo.setAttribute('aria-busy',si);
    }
    modulo.addEventListener('submit',function(e){
      e.preventDefault();
      if(inCorso)return;
      esito.hidden=true;
      var sbagliati=campi.filter(function(c){return !controlla(c);});
      if(sbagliati.length){sbagliati[0].focus();return;}
      if(!window.MODULO_URL){mostraEsito(T.non_attivo);return;}
      var dati=new FormData(modulo),stop=new AbortController();
      file.forEach(function(f){dati.append('allegati[]',f,f.name);});
      var timer=setTimeout(function(){stop.abort();},90000);
      caricamento(true);
      fetch(window.MODULO_URL,{method:'POST',body:dati,headers:{Accept:'application/json'},signal:stop.signal}).then(function(r){
        if(!r.ok)throw new Error('stato '+r.status);
        var p=conferma.querySelector('p');
        p.textContent=p.dataset.testo.replace('{email}',modulo.elements.email.value.trim());
        modulo.reset();file=[];disegnaElenco();
        campi.forEach(function(c){c.removeAttribute('aria-invalid');c.classList.remove('valido');});
        modulo.hidden=true;conferma.hidden=false;conferma.focus();
      }).catch(function(){mostraEsito(T.e_invio);}).then(function(){clearTimeout(timer);caricamento(false);});
    });
    document.getElementById('altra').addEventListener('click',function(){
      conferma.hidden=true;modulo.hidden=false;modulo.elements.nome.focus();
    });
  }

  /* ---------- Cookie ----------
     Il banner esiste solo se il sito usa cookie non tecnici (COOKIE_NON_TECNICI in build.py).
     Gli script che richiedono consenso vanno scritti come <script type="text/plain" data-consenso src="...">:
     partono solo dopo "Accetta". */
  var banner=document.getElementById('cookie'),chiave='bluergo-cookie',scelta=null;
  function attivaScriptConsentiti(){
    document.querySelectorAll('script[type="text/plain"][data-consenso]').forEach(function(vecchio){
      var nuovo=document.createElement('script');
      [].forEach.call(vecchio.attributes,function(a){if(a.name!=='type'&&a.name!=='data-consenso')nuovo.setAttribute(a.name,a.value);});
      nuovo.text=vecchio.text;vecchio.parentNode.replaceChild(nuovo,vecchio);
    });
  }
  if(banner&&window.COOKIE_NON_TECNICI){
    try{scelta=localStorage.getItem(chiave)}catch(e){}
    if(scelta==='accettati')attivaScriptConsentiti();
    if(!scelta)banner.hidden=false;
    banner.addEventListener('click',function(e){
      var b=e.target.closest('[data-scelta]');if(!b)return;
      var v=b.getAttribute('data-scelta');
      try{localStorage.setItem(chiave,v)}catch(err){}
      banner.hidden=true;
      if(v==='accettati')attivaScriptConsentiti();
    });
    var pref=document.getElementById('preferenze-cookie');
    if(pref)pref.addEventListener('click',function(){banner.hidden=false;banner.querySelector('.bottone').focus();});
  }
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(hamburger&&menuAperto()){chiudiMenu();hamburger.focus();return;}
    if(banner&&!banner.hidden&&!finestra.open){
      try{localStorage.setItem(chiave,'rifiutati')}catch(err){}
      banner.hidden=true;
    }
  });
})();
