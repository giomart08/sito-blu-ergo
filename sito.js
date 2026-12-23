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

  /* ---------- Catalogo ---------- */
  var griglia=document.getElementById('griglia');
  if(griglia&&window.PRODOTTI){
    var filtri=document.querySelectorAll('.filtro');
    function filtra(chiave){
      if(!document.querySelector('.filtro[data-filtro="'+chiave+'"]'))chiave='tutti';
      filtri.forEach(function(f){f.setAttribute('aria-pressed',f.getAttribute('data-filtro')===chiave);});
      griglia.querySelectorAll('.gruppo').forEach(function(g){g.hidden=chiave!=='tutti'&&g.getAttribute('data-settore')!==chiave;});
    }
    filtri.forEach(function(f){f.addEventListener('click',function(){
      var k=f.getAttribute('data-filtro');filtra(k);
      history.replaceState(null,'',k==='tutti'?location.pathname:location.pathname+'#'+k);
    });});
    filtra(location.hash.slice(1)||'tutti');

    function scheda(id){
      var p=window.PRODOTTI[id];if(!p)return;
      var h='<div class="scheda-pop"><figure><img src="'+(p.src||window.IMG+p.img)+'" alt="'+p.nome+'" width="800" height="722"></figure><div>'+
        '<p class="nota">'+p.nomeSettore+'</p><h2 id="finestra-titolo">'+p.nome+'</h2>'+
        p.desc.map(function(d){return '<p>'+d+'</p>';}).join('')+'</div></div><div class="specifiche">';
      if(p.dati)h+='<div><h3>'+T.tecniche+'</h3><dl>'+p.dati.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>';}).join('')+'</dl></div>';
      if(p.tecniche)h+='<div><h3>'+T.tecniche+'</h3><ul>'+p.tecniche.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul></div>';
      if(p.generali)h+='<div><h3>'+T.generali+'</h3><ul>'+p.generali.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul></div>';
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
    var q=new URLSearchParams(location.search).get('prodotto');
    if(q)modulo.elements.oggetto.value=T.info_su+q;
    var esito=document.getElementById('esito');
    modulo.addEventListener('submit',function(e){
      e.preventDefault();
      if(!modulo.reportValidity())return;
      var f=modulo.elements;
      var corpo=T.m_nome+': '+f.nome.value.trim()+' '+f.cognome.value.trim()+'\n'+T.m_azienda+': '+f.azienda.value.trim()+'\n'+T.m_email+': '+f.email.value.trim()+'\n\n'+f.messaggio.value.trim();
      var completo=f.oggetto.value.trim()+'\n\n'+corpo;
      esito.hidden=false;
      if(!esito.querySelector('.esito-azioni')){
        var box=document.createElement('div');box.className='esito-azioni';
        box.innerHTML='<button type="button" class="bottone secondario piccolo" data-copia="email"></button> <button type="button" class="bottone secondario piccolo" data-copia="msg"></button>';
        box.children[0].textContent=T.copia_email;box.children[1].textContent=T.copia_msg;
        esito.appendChild(box);
        box.addEventListener('click',function(ev){
          var b=ev.target.closest('[data-copia]');if(!b)return;
          copia(b.getAttribute('data-copia')==='email'?'info@bluergo.com':esito.dataset.messaggio,b);
        });
      }
      esito.dataset.messaggio=completo;
      location.href='mailto:info@bluergo.com?subject='+encodeURIComponent(f.oggetto.value.trim())+'&body='+encodeURIComponent(corpo);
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
