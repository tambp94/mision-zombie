// Misión zombie de Reyes: lógica de la página
{

  const ico={star:'<path d="M27 6l6 14 15 1-11 10 4 15-14-8-14 8 4-15L6 21l15-1z"/>',cross:'<path d="M21 8h12v13h13v12H33v13H21V33H8V21h13z"/>',bolt:'<path d="M30 4L10 31h14l-4 19 22-29H28z"/>',eye:'<path d="M4 27q23-24 46 0-23 24-46 0z"/><circle cx="27" cy="27" r="7" fill="#141615"/>',boom:'<circle cx="25" cy="31" r="16"/><path d="M34 16l8-10 3 3-8 9z"/>',map:'<path d="M6 12l14-5 14 5 14-5v35l-14 5-14-5-14 5z"/>'};
  const squad=[
    {k:'emilio',n:'Emilio',r:'Comandante veterano',i:'star',a:'Escopeta de doble cañón',h:'Mantener la calma cuando todo el mundo grita',d:'Pararse a dar consejos en mitad del ataque'},
    {k:'maika',n:'Maika',r:'Francotiradora',i:'eye',a:'Rifle de precisión',h:'No falla un disparo, y lo sabe',d:'Avisar a todos de cada zombie que ve'},
    {k:'juanka',n:'Juanka',r:'Artillero pesado',i:'boom',a:'Lo más grande que haya',h:'Vaciar el cargador sin pestañear',d:'Recargar justo cuando más falta hace'},
    {k:'monica',n:'Mónica',r:'Exploradora',i:'bolt',a:'Pistolas dobles',h:'Siempre la primera en llegar',d:'Ir tan rápido que deja atrás al equipo'},
    {k:'miguel',n:'Miguel',r:'Especialista en explosivos',i:'cross',a:'Granadas y buen humor',h:'Despejar pasillos enteros de una vez',d:'Celebrar las victorias antes de tiempo'},
    {k:'tam',n:'Tam',r:'Estratega y hacker',i:'map',a:'Su portátil y un plan B',h:'Pasarse el apocalipsis con un Ctrl+Z',d:'Encontrar fecha para seis personas, la misión más difícil del juego'}];
  const me=location.hash.slice(1).toLowerCase();
  document.getElementById('squad').innerHTML=squad.map(p=>`<article class="card${p.k&&p.k===me?' me':''}">${p.k&&p.k===me?'<span class="tag">Eres tú</span>':''}<svg viewBox="0 0 54 54" fill="#d7261e">${ico[p.i]}</svg><h3>${p.n}</h3><p class="role">${p.r}</p><dl><dt>Arma favorita</dt><dd>${p.a}</dd><dt>Habilidad especial</dt><dd>${p.h}</dd><dt>Punto débil</dt><dd>${p.d}</dd></dl></article>`).join('');

  const R=document.getElementById('range'),sc=document.getElementById('sc'),tm=document.getElementById('tm'),ov=document.getElementById('over'),ot=document.getElementById('ot'),om=document.getElementById('om'),go=document.getElementById('go');
  // Duración de la partida en segundos según el nivel: normal, veterano y Apocalipsis.
  const DUR=30,DUR_VET=45,DUR_APO=60;
  let dur=DUR,score=0,left=DUR,run=false,tick=null;
  // Sistema de puntos: valor por tipo, racha (×2 a los 5 aciertos seguidos, ×3 a los 10) y penalizaciones.
  const PTS={normal:10,bonoEscondido:5,rapido:25,tanqueImpacto:5,tanqueAbatido:15,fallo:-2,escapado:-5,civil:-25,jefe:100,superjefe:250};
  let kills=0,hits=0,shots=0,streak=0,bestStreak=0,escaped=0,kt={};
  const resetKt=()=>{kt={normales:0,rapidos:0,tanques:0,jefes:0,civiles:0}};resetKt();
  // Niveles: veterano al llegar a 550 puntos; Apocalipsis con 1000 puntos y al menos una partida en veterano.
  // Cuenta tu récord del ranking si juegas con tu nombre; si eres Mirón, el de este dispositivo.
  const VET_PTS=550,APO_PTS=1000;
  let level=1,veteran=false,civAt=[],bossAt=[],superOut=false,darkAt=[],hordeAt=[];
  const myBest=()=>{const me=yo.value;if(!me)return best;const r=ranking.find(x=>x.nombre===me);return r?r.record:0};
  const playedVet=()=>{const me=yo.value;if(!me){try{return localStorage.getItem('zvet')==='1'}catch(e){return false}}const r=ranking.find(x=>x.nombre===me);return !!(r&&r.veterano)};
  const myLevel=()=>{const n=myBest();return n>=APO_PTS&&playedVet()?3:n>=VET_PTS?2:1};
  let shownLevel=null;
  const vetInfo=()=>{const n=myBest(),el=document.getElementById('ov2');if(!el)return;
    if(!run&&go.textContent!=='Otra vez'&&n)om.textContent=(yo.value?'Tu récord: '+n+' puntos. ¿Lo superas?':'Tu mejor marca en este dispositivo: '+n+' puntos. ¿La superas?');
    // Solo se avisa justo cuando se desbloquea un modo nuevo, no en cada partida.
    const lv=myLevel();
    const up=shownLevel!==null&&lv>shownLevel;
    el.textContent=up?(lv===3?'Modo Apocalipsis desbloqueado':'Modo veterano desbloqueado'):'';
    if(up)om.textContent='';
    shownLevel=lv;return up};
  const banner=t=>{const d=document.createElement('div');d.className='banner';d.textContent=t;R.appendChild(d);setTimeout(()=>d.remove(),1600)};
  const mult=()=>streak>=10?3:streak>=5?2:1;
  const rc=document.getElementById('rc');
  const showScore=()=>{sc.textContent=score;const m=mult();rc.textContent=m>1?'Racha ×'+m:'';rc.className='racha'+(m>2?' x3':'')};
  const addPts=(n,x,y)=>{score=Math.max(0,score+n);showScore();fx(n<0?'plus minus':'plus',x,y,(n>0?'+':'')+n,800)};
  let best=0;try{best=+localStorage.getItem('zbestpts')||0}catch(e){}

  // Tres tipos, cada uno con su aspecto y su comportamiento: tamaño, velocidad (px/s) y disparos que aguanta.
  const SVG_NORMAL='<svg viewBox="-40 -95 80 100"><ellipse cx="0" cy="0" rx="16" ry="4" fill="#000" opacity=".45"/><path d="M-8 0L-6-36h5L-2 0zM3 0l-1-36h5l3 36z" fill="#4a3b2c"/><path d="M-10-34q-2-26 5-34h14q4 10 2 34l-5 4-4-5-5 4z" fill="#4f5d6b"/><path d="M-4-60l5 9M4-46l-5 6" stroke="#8a1a14" stroke-width="2.5"/><path d="M6-62l26 4v5l-26-2zM3-56l26 8-1 5-26-6z" fill="#7d9a6a"/><circle cx="3" cy="-78" r="10" fill="#8aa877"/><path d="M-6-84q4-8 14-4l-3 2 3 3-7-1-2 3z" fill="#2b2b22"/><circle cx="8" cy="-80" r="1.8" fill="#d7261e"/><path d="M6-73h6" stroke="#3a1a14" stroke-width="1.6"/></svg>';
  const SVG_RAPIDO='<svg viewBox="-40 -95 80 100"><ellipse cx="0" cy="0" rx="18" ry="3.5" fill="#000" opacity=".45"/><path d="M-4-34l-14 20-4 14h5l4-14L0-32zM2-34l12 16-4 18h5l5-18-12-18z" fill="#2e2e2e"/><path d="M-6-34L4-62h10L8-32z" fill="#7a2620"/><path d="M10-58l20-8 1 4-20 9zM4-56l-18 10 2 4 17-9z" fill="#b8b48a"/><circle cx="18" cy="-70" r="8" fill="#b8b48a"/><path d="M11-76q6-6 14-2l-4 1z" fill="#3a3626"/><circle cx="22" cy="-72" r="2.2" fill="#ff3b2e"/><path d="M19-65h6" stroke="#3a1a14" stroke-width="1.6"/></svg>';
  const SVG_TANQUE='<svg viewBox="-40 -95 80 100"><ellipse cx="0" cy="0" rx="24" ry="5" fill="#000" opacity=".5"/><path d="M-16 0l2-34h11l-1 34zM4 0l-1-34h11l3 34z" fill="#2b2f33"/><path d="M-22-30q-6-32 6-44h34q12 12 6 44z" fill="#9a5222"/><path d="M-20-44h42v5h-42zM-14-74l26 30" stroke="#3a3a3a" stroke-width="4"/><path d="M14-68l20 14-2 8-20-12z M-18-66l-8 26 8 2 6-22z" fill="#6d7a63"/><circle cx="35" cy="-49" r="6.5" fill="#5e6a55"/><circle cx="-22" cy="-36" r="6.5" fill="#5e6a55"/><circle cx="2" cy="-80" r="8" fill="#6d7a63"/><circle cx="6" cy="-81" r="2" fill="#d7261e"/><path d="M-3-86l4 6" stroke="#3a1a14" stroke-width="1.5"/></svg>';
  const SVG_CIVIL='<svg viewBox="-40 -95 80 100"><ellipse cx="0" cy="0" rx="16" ry="3.5" fill="#000" opacity=".4"/><path d="M-4-34l-12 18-3 16h5l3-14 10-18zM2-34l10 14-2 20h5l3-20-10-16z" fill="#2f4a7a"/><path d="M-19-1h7v2h-7zM8-1h7v2H8z" fill="#eee"/><path d="M-9-34q-2-24 4-32h12q5 8 3 32z" fill="#f2c230"/><path d="M-5-66h12l-2 5H-3z" fill="#d9a514"/><path d="M6-60l14 10-2 4-14-8zM-6-60l-10 14 4 2 10-12z" fill="#f2c230"/><circle cx="19" cy="-47" r="3" fill="#e0b48a"/><circle cx="-14" cy="-44" r="3" fill="#e0b48a"/><circle cx="4" cy="-76" r="9" fill="#e0b48a"/><path d="M-5-79q2-10 12-8 5 2 5 6l-8-2-5 6z" fill="#5a3a22"/><circle cx="8" cy="-77" r="1.3" fill="#222"/><ellipse cx="9" cy="-71" rx="1.8" ry="2.4" fill="#5a2020"/></svg>';
  const SVG_JEFE='<svg viewBox="-40 -95 80 100"><ellipse cx="0" cy="0" rx="28" ry="5" fill="#000" opacity=".55"/><path d="M-18 0l3-36h12l-1 36zM5 0l-1-36h12l4 36z" fill="#241a1a"/><path d="M-26-32q-8-34 8-50h36q14 16 6 50z" fill="#4a1626"/><path d="M-24-42h50" stroke="#8a8a8a" stroke-width="4" stroke-dasharray="5 3"/><path d="M-18-80l-7-11 11 6zM20-80l8-11-2 13zM1-84l3-11 4 11z" fill="#d9d2bf"/><path d="M16-74l22 18-4 8-22-14zM-20-70l-10 30 8 2 8-26z" fill="#5d6b55"/><circle cx="37" cy="-51" r="8" fill="#4e5a47"/><circle cx="-27" cy="-36" r="8" fill="#4e5a47"/><circle cx="2" cy="-84" r="11" fill="#5d6b55"/><circle cx="-2" cy="-86" r="2.4" fill="#ffde3b"/><circle cx="7" cy="-86" r="2.4" fill="#ffde3b"/><path d="M-4-78h12M-1-80v4M2-80v4M5-80v4" stroke="#2a1a14" stroke-width="1.4"/></svg>';
  const SVG_SUPER=SVG_JEFE.replace('#4a1626','#1d2a4a').replaceAll('#5d6b55','#7a5d8a').replaceAll('#4e5a47','#634a70').replaceAll('#ffde3b','#ff2a1a').replace('M-18-80l-7-11 11 6zM20-80l8-11-2 13zM1-84l3-11 4 11z','M-20-80l-12-18 16 10zM22-80l12-18-4 20zM1-86l3-16 5 16z');
  // Ojos que brillan durante los apagones (posición en % del dibujo). Los civiles no tienen.
  const eye=(x,y)=>'<i style="left:'+x+'%;top:'+y+'%"></i>';
  const EYES={normal:'<span class="eyes">'+eye(60,15)+'</span>',rapido:'<span class="eyes">'+eye(77.5,23)+'</span>',tanque:'<span class="eyes">'+eye(57.5,14)+'</span>',
    jefe:'<span class="eyes">'+eye(47.5,9)+eye(58.75,9)+'</span>',superjefe:'<span class="eyes">'+eye(47.5,9)+eye(58.75,9)+'</span>'};
  const TYPES={
    normal:{n:'Normal',svg:SVG_NORMAL,sz:1,v:[40,60],hp:1,sw:.55},
    rapido:{n:'Rápido',svg:SVG_RAPIDO,sz:.8,v:[150,200],hp:1,sw:.16},
    tanque:{n:'Tanque',svg:SVG_TANQUE,sz:1.3,v:[20,28],hp:3,sw:.8},
    // Modo veterano (más de 3 partidas): civiles que no hay que disparar y jefe final.
    civil:{n:'Civil',svg:SVG_CIVIL,sz:.85,v:[90,120],hp:1,sw:.2},
    jefe:{n:'Jefe final',svg:SVG_JEFE,sz:2,v:[22,28],hp:8,sw:.9},
    superjefe:{n:'Superjefe',svg:SVG_SUPER,sz:2.4,v:[18,22],hp:15,sw:1}};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const SPLAT='<svg viewBox="0 0 70 70"><g fill="#b3150f"><circle cx="35" cy="35" r="16"/><circle cx="14" cy="22" r="6"/><circle cx="56" cy="18" r="5"/><circle cx="58" cy="50" r="7"/><circle cx="18" cy="54" r="4"/></g></svg>';
  const isMob=()=>matchMedia('(pointer:coarse)').matches;
  let zs=[],raf=0,last=0,nextSpawn=0;
  const fx=(cls,x,y,html,ms)=>{const d=document.createElement('div');d.className=cls;d.style.left=x+'px';d.style.top=y+'px';if(html)d.innerHTML=html;R.appendChild(d);setTimeout(()=>d.remove(),ms)};
  const covers=()=>{const rr=R.getBoundingClientRect(),k=rr.width/R.offsetWidth||1;return [...R.querySelectorAll('.cover.hidespot')].map(c=>{const r=c.getBoundingClientRect();return {x:(r.left-rr.left)/k,w:r.width/k,base:(r.bottom-rr.top)/k}})};
  const flip=z=>{const m=z.dir<0?'scaleX(-1)':'';z.b.querySelector('svg').style.transform=m;const e=z.b.querySelector('.eyes');if(e)e.style.transform=m};
  const goCover=(z,c)=>{z.cover=c;z.tx=c.x+(c.w-z.bw)/2;z.dir=z.tx>z.x?1:-1;z.y=c.base-z.bh-7;/* pies un poco por encima del borde inferior de la cobertura */z.state='walk';z.peeks=0;z.maxPeeks=2+Math.floor(Math.random()*2);flip(z)};
  // Qué puede salir según los segundos que llevas: al principio solo normales.
  const pickType=el=>{const p=['normal','normal','normal'];if(el>=3)p.push('rapido','rapido');if(el>=6)p.push('tanque');if(el>=12)p.push('rapido','tanque');return p[Math.floor(Math.random()*p.length)]};
  const spawnZ=forced=>{
    const el=dur-left,mob=isMob(),t=TYPES[forced||pickType(el)],w=R.clientWidth,h=R.clientHeight,boss=t===TYPES.jefe||t===TYPES.superjefe;
    // Algunos normales se esconden tras la valla o los bidones y asoman (a partir de los 3 s).
    const hide=t===TYPES.normal&&el>=3&&Math.random()<.5;
    // Todos pisan el suelo: carril delantero (por delante de las coberturas) o de fondo (por detrás).
    let k,base,zi;
    if(hide){k=.9;zi=1}
    else if(boss||Math.random()<.35){k=1;base=h-10;zi=3}
    else{const d=Math.random();k=.72+.13*(1-d);base=h-48-d*18;zi=1}
    k*=t.sz*(mob?.85:1);
    const bw=64*k,bh=96*k,dir=Math.random()<.5?1:-1;
    const b=document.createElement('button');b.type='button';b.className='tgt walking';b.setAttribute('aria-label',t===TYPES.civil?'Civil':'Zombie '+t.n);
    b.innerHTML='<div class="zb">'+t.svg+'</div>'+(EYES[forced||'']||EYES[Object.keys(TYPES).find(k=>TYPES[k]===t)]||'')+(t.hp>1?'<div class="hp">'+'<i></i>'.repeat(t.hp)+'</div>':'');
    b.style.width=bw+'px';b.style.height=bh+'px';b.style.zIndex=zi;b.style.setProperty('--sw',t.sw+'s');
    const z={b,t,hide,hp:t.hp,bw,bh,dir,x:dir>0?-bw:w,y:base-bh,v:rnd(...t.v)*(mob?1.15:1)*Math.max(1,w/520), // en pantallas anchas cruzan más rápido
      state:'walk',stun:0,timer:0,peeks:0,dead:false,gone:false,special:boss||t===TYPES.civil};
    if(boss){z.x=dir>0?-bw*.3:w-bw*.7;z.v=w*rnd(.015,.02);z.entry=true;z.tx=w/2-bw/2-dir*w*.12;banner(t===TYPES.superjefe?'¡Superjefe!':'¡Jefe final!')} // el jefe entra deprisa hasta cerca del centro y luego avanza despacio
    if(hide){b.classList.add('hider');const cs=covers();goCover(z,cs[Math.floor(Math.random()*cs.length)])}else flip(z);
    b.style.left=z.x+'px';b.style.top=z.y+'px';
    b.addEventListener('pointerdown',e=>{e.preventDefault();hitZ(z,e)});
    R.appendChild(b);zs.push(z);
  };
  const boss=z=>z.t===TYPES.jefe||z.t===TYPES.superjefe;
  const hitZ=(z,e)=>{
    if(z.dead||!run)return;
    const rr=R.getBoundingClientRect(),k=rr.width/R.offsetWidth||1,x=(e.clientX-rr.left)/k,y=(e.clientY-rr.top)/k;
    fx('splat',x,y,SPLAT,600);
    if(z.t===TYPES.civil){ // ¡era un civil!: resta y corta la racha
      streak=0;z.dead=true;kt.civiles++;addPts(PTS.civil,x,y-24);fx('plus minus',x,y-50,'¡Civil!',900);
      z.b.classList.remove('walking');z.b.style.setProperty('--fall',(z.dir>0?-1:1)*85+'deg');z.b.classList.add('dead');setTimeout(()=>{z.b.remove();z.gone=true},800);return;
    }
    hits++;streak++;bestStreak=Math.max(bestStreak,streak);
    z.hp--;
    if(z.hp>0){ // aguanta: retrocede un poco, pierde una marca de vida y el impacto ya puntúa
      z.stun=.35;z.x-=z.dir*12;const pips=z.b.querySelectorAll('.hp i');if(pips[z.hp])pips[z.hp].classList.add('off');
      z.b.classList.add('hurt');setTimeout(()=>z.b.classList.remove('hurt'),260);
      if(z.t===TYPES.tanque)addPts(PTS.tanqueImpacto*mult(),x,y-24);else showScore();return;
    }
    const base=z.t===TYPES.superjefe?PTS.superjefe:z.t===TYPES.jefe?PTS.jefe:z.t===TYPES.tanque?PTS.tanqueAbatido:z.t===TYPES.rapido?PTS.rapido:PTS.normal;
    z.dead=true;kills++;kt[z.t===TYPES.rapido?'rapidos':z.t===TYPES.tanque?'tanques':boss(z)?'jefes':'normales']++;addPts((base+(z.crouched?PTS.bonoEscondido:0))*mult(),x,y-24); // +5 si ya se había agachado antes
    z.b.classList.remove('walking','up','down');z.b.style.setProperty('--fall',(z.dir>0?-1:1)*85+'deg');z.b.classList.add('dead');
    setTimeout(()=>{z.b.remove();z.gone=true},800);
  };
  const loop=ts=>{
    if(!run)return;
    const dt=Math.min(.05,last?(ts-last)/1000:0);last=ts;
    const w=R.clientWidth,el=dur-left,mob=isMob();
    // Siempre hay unos cuantos zombies en la calle, y cada vez más.
    nextSpawn-=dt;
    if(level>=2){
      while(civAt.length&&el>=civAt[0]){civAt.shift();spawnZ('civil')}
      while(bossAt.length&&el>=bossAt[0]){bossAt.shift();spawnZ('jefe')}
    }
    if(level===3){
      if(!superOut&&left<=12){superOut=true;spawnZ('superjefe')}
      while(darkAt.length&&el>=darkAt[0]){darkAt.shift();R.classList.add('dark');setTimeout(()=>R.classList.remove('dark'),2200)} // apagón
      while(hordeAt.length&&el>=hordeAt[0]){hordeAt.shift();banner('¡Horda!');const n=4+(Math.random()<.5?1:0);for(let i=0;i<n;i++)setTimeout(()=>run&&spawnZ(Math.random()<.65?'normal':'rapido'),i*180)}
    }
    const alive=zs.filter(z=>!z.dead&&!z.special).length,cap=Math.min(7,2+Math.floor(el/6))+(mob?1:0);
    if(nextSpawn<=0&&alive<cap){spawnZ();nextSpawn=Math.max(.3,rnd(.5,1.1)-el*.02)}
    for(const z of zs){
      if(z.dead)continue;
      if(z.stun>0)z.stun-=dt;
      else if(z.hide&&(z.state==='hide'||z.state==='peek')){
        z.timer-=dt;
        if(z.timer<=0){
          if(z.state==='hide'){z.state='peek';z.timer=rnd(.7,1.1)*(mob?.85:1)}
          else if(++z.peeks>=z.maxPeeks){ // tras asomar 2 o 3 veces, cambia de escondite o huye
            const cs=covers().filter(c=>Math.abs(c.x-z.cover.x)>5);
            if(Math.random()<.55&&cs.length)goCover(z,cs[Math.floor(Math.random()*cs.length)]);
            else{z.state='leave';z.dir=z.x+z.bw/2<w/2?-1:1;flip(z)}
          }else{z.state='hide';z.timer=rnd(.8,1.5)}
        }
      }else{
        z.x+=z.dir*(z.entry?w*.35:z.v)*dt; // el jefe: entrada rápida y luego muy lento
        if(z.entry&&(z.dir>0?z.x>=z.tx:z.x<=z.tx))z.entry=false;
        if(z.hide&&z.state==='walk'&&(z.dir>0?z.x>=z.tx:z.x<=z.tx)){z.x=z.tx;z.state='hide';z.crouched=true;z.timer=rnd(.5,1)}
      }
      const moving=z.stun<=0&&(z.state==='walk'||z.state==='leave');
      z.b.classList.toggle('walking',moving);z.b.classList.toggle('down',z.state==='hide');z.b.classList.toggle('up',z.state==='peek');
      z.b.style.left=z.x+'px';z.b.style.top=z.y+'px';
      if(z.x<-z.bw-20||z.x>w+20){z.dead=true;z.gone=true;z.b.remove();if(!z.special){escaped++;addPts(PTS.escapado,Math.min(w-30,Math.max(30,z.x)),R.clientHeight-90)}} // se ha escapado
    }
    zs=zs.filter(z=>!z.gone);
    raf=requestAnimationFrame(loop);
  };
  // Efecto de disparo en cada toque: fogonazo, sacudida y polvo si fallas.
  R.addEventListener('pointerdown',e=>{
    if(!run||e.target.closest('.over,.fsb'))return; // tocar el botón de pantalla completa no cuenta como disparo
    const rr=R.getBoundingClientRect(),k=rr.width/R.offsetWidth||1,x=(e.clientX-rr.left)/k,y=(e.clientY-rr.top)/k;
    fx('shot',x,y,'',320);shots++;
    if(!e.target.closest('.tgt')){fx('dust',x,y,'',450);streak=0;addPts(PTS.fallo,x,y-20)} // fallo: resta y corta la racha
    R.classList.remove('kick');void R.offsetWidth;R.classList.add('kick');
  });
  const end=()=>{
    run=false;R.classList.remove('playing');clearInterval(tick);cancelAnimationFrame(raf);R.querySelectorAll('.tgt').forEach(t=>t.remove());zs=[];
    const prevBest=myBest(),rec=score>prevBest&&score>0;
    if(score>best){best=score;try{localStorage.setItem('zbestpts',best)}catch(e){}}
    ot.textContent=score+' puntos';
    const prec=shots?Math.round(hits/shots*100):0;
    // Resumen breve: valoración, tres cifras y el puesto (el detalle está en el historial)
    document.getElementById('sub2').textContent=(score>=600?'¡Nivel leyenda!':score>=350?'Nada mal':score>=150?'Aprobado justo':'Te han comido')+(rec?' · Nuevo récord':'');
    const third=kt.civiles?[kt.civiles,kt.civiles===1?'civil':'civiles',' bad']:[escaped,'escapados',''];
    document.getElementById('res').innerHTML=[[kills,'zombies',''],[prec+' %','precisión',''],third].map(([v,l,c])=>'<div class="st'+c+'"><b>'+v+'</b><span>'+l+'</span></div>').join('');
    om.textContent='';
    go.textContent='Otra vez';ov.style.display='grid';
    R.classList.remove('dark');if(level>=2){try{localStorage.setItem('zvet','1')}catch(e){}}
    saveRecord(score,kills,shots,hits,kt);vetInfo();
  };
  // Pantalla completa: amplía el juego entero de forma proporcional (como un zoom), centrado sobre fondo negro.
  const arena=document.getElementById('arena'),fsb=document.getElementById('fsb'),fsi=document.getElementById('fsi');let realFs=false;
  const fit=()=>{
    if(!arena.classList.contains('fs'))return;
    const H=340;let k=Math.min(2.2,Math.max(1,innerHeight/H));
    const bw=Math.min(1240,Math.max(360,innerWidth/k));k=Math.min(k,innerWidth/bw,innerHeight/H);
    R.style.width=bw+'px';R.style.height=H+'px';R.style.transform='scale('+k+')';
  };
  const setFs=on=>{
    arena.classList.toggle('fs',on);document.body.style.overflow=on?'hidden':'';
    if(on)fit();else{R.style.width='';R.style.height='';R.style.transform=''}
    fsi.setAttribute('d',on?'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5':'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
    fsb.setAttribute('aria-label',on?'Salir de pantalla completa':'Pantalla completa');
  };
  fsb.addEventListener('click',()=>{
    const on=!arena.classList.contains('fs');setFs(on);
    try{
      if(on&&arena.requestFullscreen)arena.requestFullscreen().then(()=>{realFs=true;fit();try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{});
      else if(!on&&document.fullscreenElement){realFs=false;document.exitFullscreen().catch(()=>{})}
    }catch(e){}
  });
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&realFs){realFs=false;setFs(false)}else fit()});
  addEventListener('resize',fit);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&arena.classList.contains('fs')&&!document.fullscreenElement)setFs(false)});
  go.addEventListener('click',()=>{score=0;kills=hits=shots=streak=bestStreak=escaped=0;resetKt();
    level=myLevel();veteran=level>=2;dur=[DUR,DUR_VET,DUR_APO][level-1];superOut=false;R.classList.remove('dark');
    civAt=level===3?[rnd(5,12),rnd(14,22),rnd(24,32),rnd(34,42),rnd(44,52)]:level===2?[rnd(6,20),rnd(22,34)]:[];
    bossAt=level===3?[18,34]:level===2?[dur-10]:[];
    darkAt=level===3?[rnd(9,12),rnd(24,28),rnd(40,44)]:[];
    hordeAt=level===3?[rnd(14,17),rnd(30,33),rnd(44,47)]:[];showScore();document.getElementById('res').innerHTML='';document.getElementById('sub2').textContent='';left=dur;tm.textContent=dur;ov.style.display='none';run=true;R.classList.add('playing');
    zs=[];last=0;nextSpawn=0;raf=requestAnimationFrame(loop);
    tick=setInterval(()=>{left--;tm.textContent=left;if(left<=0)end()},1000);});
  const btn=document.getElementById('ok'),st=document.getElementById('stamp'),msg=document.getElementById('msg');
  const who={emilio:['Emilio','invitado'],maika:['Maika','invitada'],juanka:['Juanka','invitado'],monica:['Mónica','invitada'],miguel:['Miguel','invitado']};
  const greet=()=>{const w=who[location.hash.slice(1).toLowerCase()];const h=location.hash.slice(1).toLowerCase();document.getElementById('t').textContent=h==='tam'?'Tam, tu escuadrón te espera':w?w[0]+', estás '+w[1]+' a sobrevivir':'Estáis invitados a sobrevivir';};
  greet();window.addEventListener('hashchange',greet);
  const lines=['Misión aceptada. Empieza a calentar el dedo del gatillo.','Apuntado. Los zombies ya están nerviosos.','Hecho. Ahora toca escoger fecha en el grupo.'];

  const API='https://script.google.com/macros/s/AKfycbyBVPrTAiDTqQZoL71aAofvgDu-b3kJifkRHEFcoQSTr_D_y_xI99DaHj22ecr3AVC86g/exec';
  const yo=document.getElementById('yo'),sv=document.getElementById('save'),av=document.getElementById('av'),avn=document.getElementById('avn');
  const HN={emilio:'Emilio',maika:'Maika',juanka:'Juanka',monica:'Mónica',miguel:'Miguel',tam:'Tam'};
  if(HN[location.hash.slice(1).toLowerCase()])yo.value=HN[location.hash.slice(1).toLowerCase()];
  let resp=[];
  const pick=document.getElementById('pick');
  document.getElementById('pn').innerHTML=Object.entries(HN).map(([k,n])=>`<button type="button" data-k="${k}">${n}</button>`).join('');
  document.getElementById('pn').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;location.hash=b.dataset.k;location.reload();});
  document.getElementById('skip').addEventListener('click',()=>{pick.hidden=true});
  if(!yo.value)pick.hidden=false;
  const sel=new Map(),cal=document.getElementById('cal'),sum=document.getElementById('sum');
  const fmt=d=>['dom','lun','mar','mié','jue','vie','sáb'][d.getDay()]+' '+d.getDate()+' '+['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][d.getMonth()];
  const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const months={};
  for(let d=new Date(2027,0,7);d<=new Date(2027,2,31);d.setDate(d.getDate()+1)){
    if(d.getDay()===5||d.getDay()===6||d.getDay()===0){const m=d.toLocaleDateString('es-ES',{month:'long'});(months[m]=months[m]||[]).push(new Date(d));}
  }
  cal.innerHTML='<div class="months">'+Object.entries(months).map(([m,ds])=>`<div><p class="mon">${m[0].toUpperCase()+m.slice(1)}</p><div class="wk"><span>vie</span><span>sáb</span><span>dom</span>${'<i></i>'.repeat({5:0,6:1,0:2}[ds[0].getDay()])}${ds.map(d=>`<button type="button" class="chip" aria-pressed="false" aria-label="${fmt(d)}" data-k="${key(d)}">${d.getDate()}</button>`).join('')}</div></div>`).join('')+'</div>';
  const upd=()=>{
    const n=sel.size;sv.disabled=!n;
    sum.textContent=n?n+(n===1?' día marcado: ':' días marcados: ')+[...sel.entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(e=>e[1]).join(', '):'Aún no has marcado ningún día.';
  };
  cal.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.k,on=b.getAttribute('aria-pressed')!=='true';
    b.setAttribute('aria-pressed',on);if(on){const [y,m,d]=k.split('-').map(Number);sel.set(k,fmt(new Date(y,m-1,d)))}else sel.delete(k);upd();});
  document.getElementById('oadd').addEventListener('click',()=>{const v=document.getElementById('od').value;if(!v)return;const [y,m,d]=v.split('-').map(Number);
    sel.set(v,fmt(new Date(y,m-1,d)));const c=cal.querySelector(`[data-k="${v}"]`);if(c)c.setAttribute('aria-pressed','true');upd();});

  const fk=k=>{const[y,m,d]=k.split('-').map(Number);return fmt(new Date(y,m-1,d))};
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const render=()=>{
    const by={};resp.forEach(r=>r.fechas.forEach(f=>{if(/^\d{4}-\d{2}-\d{2}$/.test(f))(by[f]=by[f]||[]).push(r.nombre)}));
    const ks=Object.keys(by).sort(),names=resp.map(r=>r.nombre);
    avn.textContent=names.length?'Han respondido '+names.length+' de 6: '+names.join(', ')+'.':'Todavía nadie ha marcado fechas. Acepta la misión y sé el primero.';
    if(!ks.length){av.innerHTML='';return}
    const max=Math.max(...ks.map(k=>by[k].length));
    const rank=[...ks].sort((a,b)=>by[b].length-by[a].length||(a<b?-1:1)),top3=rank.slice(0,2),rest=rank.slice(2).sort();
    const row=k=>{const n=by[k].length,top=n===max;return `<div class="row${top?' top':''}"><span class="d">${fk(k)}</span><span class="bar"><i style="width:${Math.min(100,n/6*100)}%"></i></span><span class="c">${n}/6</span><span class="who">${esc(by[k].join(', '))}${top?'<span class="fav">'+(n===6?'¡Todos pueden!':'La favorita')+'</span>':''}</span></div>`};
    av.innerHTML=top3.map(row).join('')+(rest.length?`<details class="more"><summary>Ver ${rest.length} fecha${rest.length>1?'s':''} más</summary><div class="rows">${rest.map(row).join('')}</div></details>`:'');
  };
  const accepted=()=>{st.innerHTML='MISIÓN<br>ACEPTADA';btn.textContent='Misión aceptada';document.getElementById('dates').classList.add('open');
    msg.textContent='Ya tienes fechas guardadas. Puedes cambiarlas cuando quieras.';};
  let ranking=[];
  const renderRank=()=>{
    const rk=document.getElementById('rk'),me=yo.value,got={};ranking.forEach(r=>got[r.nombre]=r.record);
    const pt={};ranking.forEach(r=>pt[r.nombre]=r.partidas||0);
    const all=Object.values(HN).concat(got['Mirón']!==undefined?['Mirón']:[]).map(n=>({nombre:n,record:got[n]})).sort((a,b)=>(b.record??-1)-(a.record??-1));
    const slot=(r,i)=>{const has=r&&r.record!==undefined;return `<div class="pd p${i+1}${has?'':' empty'}${has&&r.nombre===me?' me':''}"${has?` data-n="${esc(r.nombre)}" role="button" tabindex="0"`:''}><span class="nm">${has?esc(r.nombre):'—'}</span><span class="z">${has?r.record+'<small>puntos</small>':'&nbsp;'}</span><span class="pt">${has?pt[r.nombre]+(pt[r.nombre]===1?' partida':' partidas'):'&nbsp;'}</span><div class="step">${i+1}</div></div>`};
    document.getElementById('pod').innerHTML=[1,0,2].map(i=>slot(all[i],i)).join('');
    const restR=all.slice(3);
    rk.innerHTML=restR.map((r,j)=>{const i=j+3;const has=r.record!==undefined;return `<li class="${r.nombre===me?'me ':''}${has?'':'zero'}"${has?` data-n="${esc(r.nombre)}" role="button" tabindex="0"`:''}><span class="pos">${has?i+1+'.º':'–'}</span><span class="nm">${esc(r.nombre)}</span><span class="pts">${has?r.record+'<small>puntos · '+pt[r.nombre]+(pt[r.nombre]===1?' partida':' partidas')+'</small>':'<small>sin entrenar</small>'}</span></li>`}).join('');
  };
  // Historial de partidas de un superviviente (al tocarlo en el podio o en el ranking)
  const hist=document.getElementById('hist'),hlist=document.getElementById('hlist'),hsum=document.getElementById('hsum');
  const dash=v=>v===null||v===undefined?'—':v;
  const fdate=iso=>{const d=new Date(iso);return isNaN(d)?'—':d.getDate()+'/'+(d.getMonth()+1)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
  const openHist=n=>{
    if(!ready)return;
    document.getElementById('ht').textContent=n;hsum.textContent='';hlist.innerHTML='<p class="hnone">Cargando partidas…</p>';hist.hidden=false;
    fetch(API+'?historial='+encodeURIComponent(n)).then(r=>r.json()).then(d=>{
      const ps=d.partidas||[];
      if(!ps.length){hlist.innerHTML='<p class="hnone">Aún no hay partidas.</p>';return}
      const tz=ps.reduce((a,p)=>a+(p.zombies||0),0),td=ps.reduce((a,p)=>a+(p.disparos||0),0),ta=ps.reduce((a,p)=>a+(p.aciertos||0),0);
      hsum.textContent=ps.length+(ps.length===1?' partida':' partidas')+' · récord '+Math.max(...ps.map(p=>p.puntos||0))+' puntos · '+tz+' zombies abatidos'+(td?' · precisión '+Math.round(ta/td*100)+' %':'');
      hlist.innerHTML=ps.map(p=>{const t=p.tipos||{},pr=p.disparos?Math.round(p.aciertos/p.disparos*100)+' %':'—';
        const det=t.normales===null||t.normales===undefined?'':`<div class="htipos">Normales ${t.normales} · Rápidos ${t.rapidos} · Tanques ${t.tanques}${p.modo!=='Normal'?' · Jefes '+t.jefes+' · Civiles alcanzados '+t.civiles:''}</div>`;
        return `<div class="hrow"><div class="htop"><span>${esc(fdate(p.fecha))} · ${esc(p.modo)}</span><b>${dash(p.puntos)} pts</b></div><div class="hstats">Zombies ${dash(p.zombies)} · Disparos ${dash(p.disparos)} · Aciertos ${dash(p.aciertos)} (${pr})</div>${det}</div>`}).join('');
    }).catch(()=>{hlist.innerHTML='<p class="hnone">No se ha podido cargar el historial.</p>'});
  };
  const onPick=e=>{const el=e.target.closest('[data-n]');if(el&&(e.type==='click'||e.key==='Enter'))openHist(el.dataset.n)};
  ['pod','rk'].forEach(id=>{const el=document.getElementById(id);el.addEventListener('click',onPick);el.addEventListener('keydown',onPick)});
  document.getElementById('hclose').addEventListener('click',()=>{hist.hidden=true});
  hist.addEventListener('click',e=>{if(e.target===hist)hist.hidden=true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hist.hidden=true});
  const saveRecord=(pts,zombies,disparos,aciertos,tipos)=>{
    if(!ready)return;
    fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({tipo:'record',nombre:yo.value||'Mirón',puntos:pts,zombies:zombies,disparos:disparos,aciertos:aciertos,tipos:tipos,modo:['Normal','Veterano','Apocalipsis'][level-1],dispositivo:matchMedia('(pointer:coarse)').matches?'Móvil':'PC'})})
      .then(r=>r.json()).then(d=>{if(!d.ok)return;ranking=d.ranking||[];renderRank();const unlocked=vetInfo();const who=yo.value||'Mirón',pos=ranking.findIndex(r=>r.nombre===who)+1;
        if(pos&&!unlocked)om.textContent=yo.value?pos+'.º del escuadrón':'Mirón: '+pos+'.º del ranking'}).catch(()=>{});
  };
  const mine=()=>{const r=resp.find(x=>x.nombre===yo.value);if(!r)return;accepted();sel.clear();cal.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed','false'));
    r.fechas.forEach(k=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(k))return;sel.set(k,fk(k));const c=cal.querySelector(`[data-k="${k}"]`);if(c)c.setAttribute('aria-pressed','true')});upd();};
  const ready=API.startsWith('https://');
  if(!ready){avn.textContent='La disponibilidad aún no está conectada.';renderRank();}
  else fetch(API).then(r=>r.json()).then(d=>{resp=d.respuestas||[];ranking=d.ranking||[];render();renderRank();mine();vetInfo()}).catch(()=>{avn.textContent='No se han podido cargar las respuestas. Prueba a recargar la página.'});
  sv.addEventListener('click',()=>{
    if(!yo.value){pick.hidden=false;return}
    if(!ready){sum.textContent='La disponibilidad aún no está conectada.';return}
    sv.disabled=true;sv.textContent='Guardando…';
    fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({nombre:yo.value,fechas:[...sel.keys()]})})
      .then(r=>r.json()).then(d=>{if(!d.ok)throw 0;resp=d.respuestas||[];render();sv.textContent='¡Guardado!';accepted();sum.textContent='Fechas guardadas. Ya salen en la disponibilidad del escuadrón.';
        document.getElementById('avs').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>{sv.textContent='Guardar mis fechas';upd()},2500)})
      .catch(()=>{sv.textContent='Guardar mis fechas';upd();sum.textContent='No se han podido guardar. Inténtalo otra vez en un momento.'});
  });
  btn.addEventListener('click',()=>{
    st.innerHTML='MISIÓN<br>ACEPTADA';
    st.classList.remove('on');void st.offsetWidth;st.classList.add('on');
    msg.textContent=lines[Math.floor(Math.random()*lines.length)];
    btn.textContent='Misión aceptada';
    const dt=document.getElementById('dates');if(!dt.classList.contains('open')){dt.classList.add('open');dt.scrollIntoView({behavior:'smooth',block:'start'});}
  });
}
