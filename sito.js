(function(){
  var anno=document.getElementById('anno');
  if(anno)anno.textContent=new Date().getFullYear();

  /* ---------- Finestra pop-up ---------- */
  var finestra=document.getElementById('finestra');
  var pannello=document.getElementById('finestra-pannello');
  var contenuto=document.getElementById('finestra-contenuto');
  var origine=null,accumulo=0;

  function apri(html,larga){
    origine=document.activeElement;
    contenuto.innerHTML=html;
    pannello.classList.toggle('larga',!!larga);
    pannello.scrollTop=0;accumulo=0;
    if(finestra.showModal)finestra.showModal();else finestra.setAttribute('open','');
    pannello.focus({preventScroll:true});
  }
  function chiudi(){
    if(!finestra.open)return;
    finestra.close?finestra.close():finestra.removeAttribute('open');
  }
  finestra.addEventListener('close',function(){
    contenuto.innerHTML='';
    if(origine&&origine.focus)origine.focus({preventScroll:true});
  });
  finestra.querySelector('.finestra-chiudi').addEventListener('click',chiudi);
  /* clic sullo sfondo */
  finestra.addEventListener('click',function(e){if(e.target===finestra)chiudi();});
  /* scorrere fuori dal riquadro, o oltre la fine del contenuto, chiude */
  function fineContenuto(){return pannello.scrollTop+pannello.clientHeight>=pannello.scrollHeight-2;}
  finestra.addEventListener('wheel',function(e){
    if(e.target===finestra){chiudi();return;}
    if(e.target.closest('iframe'))return;
    if(e.deltaY>0&&fineContenuto()){accumulo+=e.deltaY;if(accumulo>160)chiudi();}
    else accumulo=0;
  },{passive:true});
  var yTocco=null;
  finestra.addEventListener('touchstart',function(e){yTocco=e.touches[0].clientY;},{passive:true});
  finestra.addEventListener('touchmove',function(e){
    if(yTocco===null)return;
    var d=yTocco-e.touches[0].clientY;
    if(e.target===finestra&&Math.abs(d)>30){chiudi();yTocco=null;return;}
    if(d>90&&fineContenuto()){chiudi();yTocco=null;}
  },{passive:true});

  /* pop-up da template */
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
    var vista=touch?'<p class="finestra-intro">Sul telefono il documento si apre meglio a schermo intero.</p>'
      :'<iframe class="pdf" src="'+url+'#view=FitH" title="'+tit+'"></iframe>';
    apri('<h2 id="finestra-titolo">'+tit+'</h2><p class="nota">'+info+'</p>'+vista+
      '<p class="azioni"><a class="bottone" href="'+url+'" target="_blank" rel="noopener">Apri a schermo intero</a></p>',!touch);
  });

  /* ---------- Striscia sezioni ---------- */
  var striscia=document.getElementById('sezioni-scorri');
  if(striscia){
    document.querySelectorAll('.freccia').forEach(function(b){
      b.addEventListener('click',function(){
        striscia.scrollBy({left:Number(b.getAttribute('data-dir'))*striscia.clientWidth*0.8,behavior:'smooth'});
      });
    });
    striscia.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        var voci=[].slice.call(striscia.querySelectorAll('a')),i=voci.indexOf(document.activeElement);
        if(i<0)return;e.preventDefault();
        var n=voci[Math.max(0,Math.min(voci.length-1,i+(e.key==='ArrowRight'?1:-1)))];
        n.focus();n.scrollIntoView({inline:'nearest',block:'nearest',behavior:'smooth'});
      }
    });
  }

  /* ---------- Catalogo ---------- */
  var griglia=document.getElementById('griglia');
  if(griglia&&window.PRODOTTI){
    var filtri=document.querySelectorAll('.filtro');
    function filtra(chiave){
      if(!document.querySelector('.filtro[data-filtro="'+chiave+'"]'))chiave='tutti';
      filtri.forEach(function(f){f.setAttribute('aria-pressed',f.getAttribute('data-filtro')===chiave);});
      griglia.querySelectorAll('li').forEach(function(li){li.hidden=chiave!=='tutti'&&li.getAttribute('data-settore')!==chiave;});
      document.querySelectorAll('.settore-intro').forEach(function(p){p.hidden=p.getAttribute('data-intro')!==chiave;});
    }
    filtri.forEach(function(f){f.addEventListener('click',function(){
      var k=f.getAttribute('data-filtro');filtra(k);
      history.replaceState(null,'',k==='tutti'?location.pathname:'#'+k);
    });});
    filtra(location.hash.slice(1)||'tutti');

    function scheda(id){
      var p=window.PRODOTTI[id];if(!p)return;
      var h='<div class="scheda-pop"><figure><img src="'+window.IMG+p.img+'" alt="'+p.nome+'"></figure><div>'+
        '<p class="nota">'+p.nomeSettore+'</p><h2 id="finestra-titolo">'+p.nome+'</h2>'+
        p.desc.map(function(d){return '<p>'+d+'</p>';}).join('')+'</div></div><div class="specifiche">';
      if(p.dati)h+='<div><h3>Caratteristiche tecniche</h3><dl>'+p.dati.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>';}).join('')+'</dl></div>';
      if(p.tecniche)h+='<div><h3>Caratteristiche tecniche</h3><ul>'+p.tecniche.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul></div>';
      if(p.generali)h+='<div><h3>Caratteristiche generali</h3><ul>'+p.generali.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul></div>';
      h+='</div><p class="azioni"><a class="bottone" href="index.html?prodotto='+encodeURIComponent(p.nome)+'#contatti">Chiedi informazioni su questo prodotto</a></p>';
      apri(h,true);
    }
    griglia.addEventListener('click',function(e){
      var b=e.target.closest('.prodotto');if(b)scheda(b.getAttribute('data-prodotto'));
    });
  }

  /* ---------- Modulo contatti ---------- */
  var modulo=document.getElementById('modulo');
  if(modulo){
    var q=new URLSearchParams(location.search).get('prodotto');
    if(q)modulo.elements.oggetto.value='Informazioni su: '+q;
    modulo.addEventListener('submit',function(e){
      e.preventDefault();
      if(!modulo.reportValidity())return;
      var f=modulo.elements;
      var corpo='Nome: '+f.nome.value+' '+f.cognome.value+'\nAzienda: '+f.azienda.value+'\nEmail: '+f.email.value+'\n\n'+f.messaggio.value;
      location.href='mailto:info@bluergo.com?subject='+encodeURIComponent(f.oggetto.value)+'&body='+encodeURIComponent(corpo);
      document.getElementById('esito').hidden=false;
    });
  }

  /* ---------- Cookie ---------- */
  var banner=document.getElementById('cookie'),chiave='bluergo-cookie',scelta=null;
  try{scelta=localStorage.getItem(chiave)}catch(e){}
  if(!scelta)banner.hidden=false;
  banner.addEventListener('click',function(e){
    var b=e.target.closest('[data-scelta]');if(!b)return;
    try{localStorage.setItem(chiave,b.getAttribute('data-scelta'))}catch(err){}
    banner.hidden=true;
  });
  document.getElementById('preferenze-cookie').addEventListener('click',function(){
    banner.hidden=false;banner.querySelector('.bottone').focus();
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!banner.hidden&&!finestra.open){
      try{localStorage.setItem(chiave,'rifiutati')}catch(err){}
      banner.hidden=true;
    }
  });
})();
