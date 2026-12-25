/* Filo di rame della home: cinque passaggi e card "600 tonnellate".
   Le bobine sono disegnate su canvas: rocchetto, spire affiancate e riflessi del metallo.
   Senza script, o con "riduci movimento" attivo, i contenuti sono comunque completi. */
(function(){
  var fermo=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var CHIARO={flangia:['#1B2536','#5D6C84','#2A3548','#121A28'],pallido:.26};
  var SCURO={flangia:['#66748A','#E3E9F0','#9AA7B8','#4B586C'],pallido:0};

  /* Un filo: tratti dritti e bobine lungo un asse s; h è la distanza dall'asse. In verticale s scende. */
  function Filo(canvas,tema){
    var ctx=canvas.getContext('2d'),pieno=document.createElement('canvas'),vuoto=document.createElement('canvas'),px=1,o=null,tratti=[],totale=0;

    function assi(c){o.verticale?c.setTransform(0,px,px,0,px*o.base,0):c.setTransform(px,0,0,px,0,px*o.base);}

    function spira(c,b,k,da){ /* mezza spira visibile, dal basso in alto */
      c.beginPath();
      for(var i=0;i<=12;i++){
        var f=Math.PI*i/12,s=b.s0+(k+.5)*o.p+(f/Math.PI-.5)*o.p*.55,h=o.R*Math.cos(f);
        i?c.lineTo(s+da,h):c.moveTo(s+da,h);
      }
      c.stroke();
    }
    function sfuma(c,h0,h1,colori){
      var g=c.createLinearGradient(0,h0,0,h1);
      colori.forEach(function(x){g.addColorStop(x[0],x[1]);});return g;
    }
    function rett(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill();}

    function flange(c,b,quale){ /* quale: 1 = ingresso, 2 = uscita, vuoto = entrambe */
      var F=o.flangia,H=o.R+o.bordo;
      c.fillStyle=sfuma(c,-H,H,[[0,tema.flangia[0]],[.25,tema.flangia[1]],[.6,tema.flangia[2]],[1,tema.flangia[3]]]);
      if(quale!==2)rett(c,b.s0-F,-H,F,2*H,F*.4);
      if(quale!==1)rett(c,b.s1,-H,F,2*H,F*.4);
    }
    /* rocchetto ancora senza filo: si vede dove l'avvolgimento non è arrivato */
    function disegnaVuoto(){
      var c=vuoto.getContext('2d'),r=o.R*.72;
      vuoto.width=canvas.width;vuoto.height=canvas.height;assi(c);
      tratti.forEach(function(b){if(!b.n)return;
        c.fillStyle=sfuma(c,-r,r,[[0,'#3A475C'],[.28,'#8594AA'],[.6,'#4F5D74'],[1,'#263246']]);
        c.fillRect(b.s0,-r,b.s1-b.s0,2*r);flange(c,b);
      });
    }
    function disegnaPieno(){
      var c=pieno.getContext('2d'),R=o.R,w=o.w;
      pieno.width=canvas.width;pieno.height=canvas.height;
      tratti.forEach(function(b){ if(!b.n)return;
        /* anima del rocchetto */
        c.lineCap='round';assi(c);
        c.fillStyle='#4A210B';c.fillRect(b.s0,-R,b.s1-b.s0,2*R);
        var corpo=sfuma(c,-R-w/2,R+w/2,[[0,'#6E3211'],[.14,'#B5622E'],[.3,'#F0AE7B'],[.4,'#D98A51'],[.66,'#AD5A28'],[.88,'#7A3813'],[1,'#542409']]);
        var luce=sfuma(c,-R,R,[[0,'rgba(255,236,214,0)'],[.16,'rgba(255,236,214,.35)'],[.27,'rgba(255,246,235,.95)'],[.42,'rgba(255,226,196,.3)'],[.75,'rgba(255,220,190,.08)'],[1,'rgba(255,220,190,0)']]);
        for(var k=0;k<b.n;k++){
          c.strokeStyle='#451D08';c.lineWidth=w*1.08;spira(c,b,k,0);
          c.strokeStyle=corpo;c.lineWidth=w*.8;spira(c,b,k,-w*.04);
          c.strokeStyle=luce;c.lineWidth=w*.24;spira(c,b,k,-w*.16);
        }
      });
      /* tratti dritti: entrano ed escono da dietro le flange, che si disegnano per ultime */
      assi(c);
      var hf=R,g2=sfuma(c,hf-w*.46,hf+w*.46,[[0,'#8C4319'],[.28,'#F6C096'],[.45,'#CF7C43'],[.78,'#8A4116'],[1,'#4E220A']]);
      c.fillStyle=g2;
      tratti.forEach(function(b){if(!b.n)c.fillRect(b.s0-(b.primo?0:o.flangia*.5),hf-w*.46,b.s1-b.s0+(b.primo?0:o.flangia*.5)+(b.ultimo?0:o.flangia*.5),w*.92);});
      tratti.forEach(function(b){if(b.n)flange(c,b);});
    }

    /* o: {L,A,base,verticale,R,p,w,flangia,bordo,bobine:[{s,n}]} */
    this.prepara=function(opz){
      o=opz;px=Math.min(2.5,window.devicePixelRatio||1);
      var W=o.verticale?o.A:o.L,H=o.verticale?o.L:o.A;
      canvas.width=Math.round(W*px);canvas.height=Math.round(H*px);
      canvas.style.width=W+'px';canvas.style.height=H+'px';
      tratti=[];totale=0;var s=0;
      function metti(t){t.d0=totale;totale+=t.lung;tratti.push(t);}
      o.bobine.forEach(function(b,i){
        var a=b.s+o.flangia,z=a+b.n*o.p;
        metti({s0:s,s1:b.s,lung:Math.max(1,b.s-s),primo:!i});
        metti({s0:a,s1:z,n:b.n,lung:(z-a)*2.1});
        s=z+o.flangia;
      });
      metti({s0:s,s1:o.L,lung:Math.max(1,o.L-s),ultimo:true});
      disegnaPieno();if(!tema.pallido)disegnaVuoto();
      return tratti.filter(function(t){return t.n;}).map(function(t){return (t.d0+t.lung*.45)/totale;});
    };

    function punto(d){
      for(var i=0;i<tratti.length;i++){var t=tratti[i];
        if(d<=t.d0+t.lung||i===tratti.length-1){
          var q=Math.max(0,Math.min(1,(d-t.d0)/t.lung)),s=t.s0+(t.s1-t.s0)*q;
          if(!t.n)return {s:s,h:o.R,davanti:1,t:t,q:q};
          var f=2*Math.PI*q*t.n,m=f%(2*Math.PI);
          return {s:s,h:o.R*Math.cos(f),davanti:m<Math.PI?1:.35,t:t,q:q};
        }}
    }
    function mescola(e,al){ /* e: 0 = testa verde, 1 = coda blu */
      var a=[92,214,96],b=[38,104,255];
      return 'rgba('+a.map(function(x,i){return Math.round(x+(b[i]-x)*e);}).join(',')+','+al+')';
    }

    /* p: quanto filo è percorso, da 0 a 1; forza: intensità dell'impulso */
    this.mostra=function(p,forza){
      var d=p*totale,t=punto(d),W=canvas.width,H=canvas.height;
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
      if(tema.pallido){ctx.globalAlpha=tema.pallido;ctx.drawImage(pieno,0,0);ctx.globalAlpha=1;}
      else if(p<1)ctx.drawImage(vuoto,0,0);
      ctx.save();ctx.beginPath();
      var taglio=p>=1?1e5:t.s*px;
      o.verticale?ctx.rect(0,0,W,taglio):ctx.rect(0,0,taglio,H);
      ctx.clip();ctx.drawImage(pieno,0,0);ctx.restore();
      if(!forza)return;
      assi(ctx);ctx.save();ctx.lineCap='round';

      /* la corrente nella bobina genera un campo magnetico: linee tenui, solo mentre l'impulso la attraversa */
      if(t.t.n){
        var I=Math.sin(Math.PI*t.q)*forza,cs=(t.t.s0+t.t.s1)/2,rs=(t.t.s1-t.t.s0)/2+o.flangia;
        ctx.lineWidth=1.1;
        [0,1].forEach(function(k){
          ctx.strokeStyle=mescola(.25+k*.4,(.5-k*.18)*I);
          ctx.beginPath();ctx.ellipse(cs,0,rs+5+k*7,o.R+o.bordo+4+k*5,0,0,2*Math.PI);ctx.stroke();
        });
      }

      /* scia */
      var coda=o.scia;
      ctx.shadowBlur=9*px;
      tratti.forEach(function(b){
        if(b.d0>d||b.d0+b.lung<d-coda)return;
        if(!b.n){
          var da=Math.max(b.d0,d-coda),a=Math.min(b.d0+b.lung,d),k=(b.s1-b.s0)/b.lung,s0=b.s0+(da-b.d0)*k,s1=b.s0+(a-b.d0)*k;
          if(s1-s0<.5)return;
          var g=ctx.createLinearGradient(s0,0,s1,0),e0=(d-da)/coda,e1=(d-a)/coda;
          g.addColorStop(0,mescola(e0,(1-e0)*.95*forza));g.addColorStop(1,mescola(e1,(1-e1)*.95*forza));
          ctx.shadowColor=mescola(.5,.8*forza);ctx.strokeStyle=g;ctx.lineWidth=o.w*.8;
          ctx.beginPath();ctx.moveTo(s0,o.R);ctx.lineTo(s1,o.R);ctx.stroke();
          var g3=ctx.createLinearGradient(s0,0,s1,0);
          g3.addColorStop(0,'rgba(255,255,255,0)');g3.addColorStop(1,'rgba(255,255,255,'+(1-e1)*.9*forza+')');
          ctx.shadowBlur=0;ctx.strokeStyle=g3;ctx.lineWidth=o.w*.3;ctx.stroke();ctx.shadowBlur=9*px;
        }else for(var i=0;i<b.n;i++){
          var e=(d-(b.d0+(i+.25)/b.n*b.lung))/coda;
          if(e<-.02||e>1)continue;
          e=Math.max(0,e);
          var al=Math.pow(1-e,1.5)*forza;
          ctx.shadowColor=mescola(e,.9*al);ctx.strokeStyle=mescola(e,.8*al);ctx.lineWidth=o.w*.72;spira(ctx,b,i,0);
          ctx.shadowBlur=0;ctx.strokeStyle='rgba(250,255,248,'+.85*al*al+')';ctx.lineWidth=o.w*.26;spira(ctx,b,i,-o.w*.06);ctx.shadowBlur=9*px;
        }
      });
      ctx.shadowBlur=0;

      /* testa: nucleo quasi bianco e alone; dietro la bobina se ne vede solo il riverbero */
      var r=o.w*4.2,g4=ctx.createRadialGradient(t.s,t.h,0,t.s,t.h,r),v=t.davanti*forza;
      g4.addColorStop(0,'rgba(255,255,255,'+.98*v+')');g4.addColorStop(.2,'rgba(240,255,236,'+.95*v+')');
      g4.addColorStop(.36,'rgba(92,214,96,'+.62*v+')');g4.addColorStop(.6,'rgba(60,160,190,'+.18*v+')');g4.addColorStop(1,'rgba(38,104,255,0)');
      ctx.fillStyle=g4;ctx.beginPath();ctx.arc(t.s,t.h,r,0,2*Math.PI);ctx.fill();

      /* le flange restano in primo piano anche rispetto alla luce: l'impulso ci passa dietro */
      tratti.forEach(function(b){
        if(!b.n)return;
        var pallida=tema.pallido&&t.s<b.s0,pallida2=tema.pallido&&t.s<b.s1;
        ctx.globalCompositeOperation='destination-out';flange(ctx,b);
        ctx.globalCompositeOperation='source-over';
        ctx.globalAlpha=pallida?tema.pallido:1;flange(ctx,b,1);
        ctx.globalAlpha=pallida2?tema.pallido:1;flange(ctx,b,2);
        ctx.globalAlpha=1;
      });
      ctx.restore();
    };
  }

  function tela(classe){
    var c=document.createElement('canvas');c.className=classe;c.setAttribute('aria-hidden','true');return c;
  }

  /* ---------- Cinque passaggi: l'impulso segue lo scorrimento ---------- */
  var passi=document.getElementById('passi');
  if(passi&&window.ResizeObserver){
    var voci=[].slice.call(passi.children),c1=tela('filo-passi'),filo=new Filo(c1,CHIARO);
    var soglie=[],ora=0,meta=0,attivo=false,verticale=false,larghezza=0,altezza=0;
    var guscio=document.createElement('div');guscio.className='passi-guscio';
    passi.classList.add('filato');
    passi.parentNode.insertBefore(guscio,passi);guscio.appendChild(passi);guscio.appendChild(c1);

    var disegna=function(){
      var L=passi.offsetWidth,A=passi.offsetHeight;
      if(L===larghezza&&A===altezza)return;
      larghezza=L;altezza=A;
      verticale=getComputedStyle(passi).gridTemplateColumns.split(' ').length===1;
      var p=verticale?4.6:5.4,passo=verticale?A/voci.length:L/voci.length;
      var n=Math.max(6,Math.min(verticale?8:15,Math.floor((passo-(verticale?34:56))/p)));
      soglie=filo.prepara({
        L:verticale?A:L,A:verticale?62:92,base:verticale?28:42,verticale:verticale,
        R:verticale?13:18,p:p,w:p,flangia:5,bordo:5,scia:verticale?70:120,
        bobine:voci.map(function(li){return {s:(verticale?li.offsetTop:li.offsetLeft)+14,n:n};})
      });
      if(!fermo)meta=calcola();
      mostra();aggiorna();
    };
    var mostra=function(){
      var bordo=Math.min(1,ora/.02,(1-ora)/.02);
      filo.mostra(ora,fermo?0:Math.max(0,bordo));
      voci.forEach(function(li,i){li.classList.toggle('acceso',ora>=soglie[i]);});
    };
    var calcola=function(){
      var b=passi.getBoundingClientRect(),v=window.innerHeight;
      var corsa=verticale?v*.27+b.height:v*.5;
      return Math.max(0,Math.min(1,(v*.84-b.top)/corsa));
    };
    var anima=function(){
      ora+=(meta-ora)*.1;
      if(Math.abs(meta-ora)<.0008){ora=meta;attivo=false;}
      mostra();
      if(attivo)requestAnimationFrame(anima);
    };
    var aggiorna=function(){
      if(fermo){ora=meta=1;mostra();return;}
      meta=calcola();
      if(!attivo&&meta!==ora){attivo=true;requestAnimationFrame(anima);}
    };
    new ResizeObserver(disegna).observe(passi);

    /* descrizioni: con il mouse e con Tab bastano gli stili; al tocco si apre un passaggio alla volta, Esc chiude */
    var chiudiAltri=function(tranne){voci.forEach(function(li){if(li!==tranne)li.classList.remove('aperto');});};
    passi.addEventListener('pointerup',function(e){
      if(e.pointerType==='mouse')return;
      var li=e.target.closest('li');if(!li)return;
      chiudiAltri(li);li.classList.toggle('aperto');
    });
    document.addEventListener('pointerdown',function(e){if(!passi.contains(e.target))chiudiAltri();});
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape')return;chiudiAltri();
      if(passi.contains(document.activeElement))document.activeElement.blur();
    });
    if(!fermo)window.addEventListener('scroll',aggiorna,{passive:true});
  }

  /* ---------- Card del rame: la bobina si avvolge mentre il numero sale ---------- */
  var card=document.querySelector('.kpi-grande');
  if(card&&window.ResizeObserver){
    var c2=tela('bobina-canvas'),avvolto=fermo?1:0,larg2=0,grande=new Filo(c2,SCURO);
    var vecchia=card.querySelector('.bobina');if(vecchia)vecchia.remove();
    card.appendChild(c2);
    new ResizeObserver(function(){
      var L=card.clientWidth;if(L===larg2)return;larg2=L;
      var piccola=L<420,p=piccola?6.6:9,R=piccola?24:34,n=Math.floor((L*.7)/p);
      grande.prepara({L:L,A:piccola?92:124,base:piccola?44:58,verticale:false,R:R,p:p,w:p,flangia:piccola?7:10,bordo:piccola?7:10,scia:piccola?170:300,
        bobine:[{s:(L-n*p)/2-(piccola?7:10),n:n}]});
      grande.mostra(avvolto,0);
    }).observe(card);
    if(!fermo&&'IntersectionObserver' in window){
      var occhio=new IntersectionObserver(function(v){
        if(!v[v.length-1].isIntersecting)return;
        occhio.disconnect();var via=null;
        requestAnimationFrame(function giro(t){
          via=via||t;var q=Math.min(1,(t-via)/2200);
          avvolto=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;
          grande.mostra(avvolto,Math.max(0,Math.min(1,avvolto/.03,(1-avvolto)/.03)));
          if(q<1)requestAnimationFrame(giro);
        });
      },{threshold:.45});
      occhio.observe(card);
    }else{avvolto=1;grande.mostra(1,0);}
  }
})();
