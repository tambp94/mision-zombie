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
  const DUR=30; // duración de la partida en segundos
  let score=0,left=DUR,run=false,tick=null;
  let best=0;try{best=+localStorage.getItem('zbest')||0}catch(e){}
  if(best)om.textContent='Tu mejor marca: '+best+' zombies. ¿La superas?';
  // Tres tipos, cada uno con su aspecto y su comportamiento: tamaño, velocidad (px/s) y disparos que aguanta.
  const SVG_NORMAL='<svg viewBox="-40 -95 80 100"><ellipse cx="0" cy="0" rx="16" ry="4" fill="#000" opacity=".45"/><path d="M-8 0L-6-36h5L-2 0zM3 0l-1-36h5l3 36z" fill="#4a3b2c"/><path d="M-10-34q-2-26 5-34h14q4 10 2 34l-5 4-4-5-5 4z" fill="#4f5d6b"/><path d="M-4-60l5 9M4-46l-5 6" stroke="#8a1a14" stroke-width="2.5"/><path d="M6-62l26 4v5l-26-2zM3-56l26 8-1 5-26-6z" fill="#7d9a6a"/><circle cx="3" cy="-78" r="10" fill="#8aa877"/><path d="M-6-84q4-8 14-4l-3 2 3 3-7-1-2 3z" fill="#2b2b22"/><circle cx="8" cy="-80" r="1.8" fill="#d7261e"/><path d="M6-73h6" stroke="#3a1a14" stroke-width="1.6"/></svg>';
  const SVG_RAPIDO='<svg viewBox="-40 -95 80 100"><ellipse cx="0" cy="0" rx="18" ry="3.5" fill="#000" opacity=".45"/><path d="M-4-34l-14 20-4 14h5l4-14L0-32zM2-34l12 16-4 18h5l5-18-12-18z" fill="#2e2e2e"/><path d="M-6-34L4-62h10L8-32z" fill="#7a2620"/><path d="M10-58l20-8 1 4-20 9zM4-56l-18 10 2 4 17-9z" fill="#b8b48a"/><circle cx="18" cy="-70" r="8" fill="#b8b48a"/><path d="M11-76q6-6 14-2l-4 1z" fill="#3a3626"/><circle cx="22" cy="-72" r="2.2" fill="#ff3b2e"/><path d="M19-65h6" stroke="#3a1a14" stroke-width="1.6"/></svg>';
  const SVG_TANQUE='<svg viewBox="-40 -95 80 100"><ellipse cx="0" cy="0" rx="24" ry="5" fill="#000" opacity=".5"/><path d="M-16 0l2-34h11l-1 34zM4 0l-1-34h11l3 34z" fill="#2b2f33"/><path d="M-22-30q-6-32 6-44h34q12 12 6 44z" fill="#9a5222"/><path d="M-20-44h42v5h-42zM-14-74l26 30" stroke="#3a3a3a" stroke-width="4"/><path d="M14-68l20 14-2 8-20-12z M-18-66l-8 26 8 2 6-22z" fill="#6d7a63"/><circle cx="35" cy="-49" r="6.5" fill="#5e6a55"/><circle cx="-22" cy="-36" r="6.5" fill="#5e6a55"/><circle cx="2" cy="-80" r="8" fill="#6d7a63"/><circle cx="6" cy="-81" r="2" fill="#d7261e"/><path d="M-3-86l4 6" stroke="#3a1a14" stroke-width="1.5"/></svg>';
  const TYPES={
    normal:{n:'Normal',svg:SVG_NORMAL,sz:1,v:[40,60],hp:1,sw:.55},
    rapido:{n:'Rápido',svg:SVG_RAPIDO,sz:.8,v:[150,200],hp:1,sw:.16},
    tanque:{n:'Tanque',svg:SVG_TANQUE,sz:1.3,v:[20,28],hp:3,sw:.8}};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const SPLAT='<svg viewBox="0 0 70 70"><g fill="#b3150f"><circle cx="35" cy="35" r="16"/><circle cx="14" cy="22" r="6"/><circle cx="56" cy="18" r="5"/><circle cx="58" cy="50" r="7"/><circle cx="18" cy="54" r="4"/></g></svg>';
  const isMob=()=>matchMedia('(pointer:coarse)').matches;
  let zs=[],raf=0,last=0,nextSpawn=0;
  const fx=(cls,x,y,html,ms)=>{const d=document.createElement('div');d.className=cls;d.style.left=x+'px';d.style.top=y+'px';if(html)d.innerHTML=html;R.appendChild(d);setTimeout(()=>d.remove(),ms)};
  const covers=()=>{const rr=R.getBoundingClientRect();return [...R.querySelectorAll('.cover.hidespot')].map(c=>{const r=c.getBoundingClientRect();return {x:r.left-rr.left,w:r.width,base:r.bottom-rr.top}})};
  const flip=z=>{z.b.querySelector('svg').style.transform=z.dir<0?'scaleX(-1)':''};
  const goCover=(z,c)=>{z.cover=c;z.tx=c.x+(c.w-z.bw)/2;z.dir=z.tx>z.x?1:-1;z.y=c.base-z.bh-7;/* pies un poco por encima del borde inferior de la cobertura */z.state='walk';z.peeks=0;z.maxPeeks=2+Math.floor(Math.random()*2);flip(z)};
  // Qué puede salir según los segundos que llevas: al principio solo normales.
  const pickType=el=>{const p=['normal','normal','normal'];if(el>=3)p.push('rapido','rapido');if(el>=6)p.push('tanque');if(el>=12)p.push('rapido','tanque');return p[Math.floor(Math.random()*p.length)]};
  const spawnZ=()=>{
    const el=DUR-left,mob=isMob(),t=TYPES[pickType(el)],w=R.clientWidth,h=R.clientHeight;
    // Algunos normales se esconden tras la valla o los bidones y asoman (a partir de los 3 s).
    const hide=t===TYPES.normal&&el>=3&&Math.random()<.5;
    // Todos pisan el suelo: carril delantero (por delante de las coberturas) o de fondo (por detrás).
    let k,base,zi;
    if(hide){k=.9;zi=1}
    else if(Math.random()<.35){k=1;base=h-10;zi=3}
    else{const d=Math.random();k=.72+.13*(1-d);base=h-48-d*18;zi=1}
    k*=t.sz*(mob?.85:1);
    const bw=64*k,bh=96*k,dir=Math.random()<.5?1:-1;
    const b=document.createElement('button');b.type='button';b.className='tgt walking';b.setAttribute('aria-label','Zombie '+t.n);
    b.innerHTML='<div class="zb">'+t.svg+'</div>'+(t.hp>1?'<div class="hp">'+'<i></i>'.repeat(t.hp)+'</div>':'');
    b.style.width=bw+'px';b.style.height=bh+'px';b.style.zIndex=zi;b.style.setProperty('--sw',t.sw+'s');
    const z={b,t,hide,hp:t.hp,bw,bh,dir,x:dir>0?-bw:w,y:base-bh,v:rnd(...t.v)*(mob?1.15:1)*Math.max(1,w/520), // en pantallas anchas cruzan más rápido
      state:'walk',stun:0,timer:0,peeks:0,dead:false,gone:false};
    if(hide){b.classList.add('hider');const cs=covers();goCover(z,cs[Math.floor(Math.random()*cs.length)])}else flip(z);
    b.style.left=z.x+'px';b.style.top=z.y+'px';
    b.addEventListener('pointerdown',e=>{e.preventDefault();hitZ(z,e)});
    R.appendChild(b);zs.push(z);
  };
  const hitZ=(z,e)=>{
    if(z.dead||!run)return;
    const rr=R.getBoundingClientRect(),x=e.clientX-rr.left,y=e.clientY-rr.top;
    fx('splat',x,y,SPLAT,600);
    z.hp--;
    if(z.hp>0){ // aguanta: retrocede un poco y pierde una marca de vida
      z.stun=.35;z.x-=z.dir*12;const pips=z.b.querySelectorAll('.hp i');if(pips[z.hp])pips[z.hp].classList.add('off');
      z.b.classList.add('hurt');setTimeout(()=>z.b.classList.remove('hurt'),260);return;
    }
    z.dead=true;score++;sc.textContent=score;fx('plus',x,y-24,'+1',800);
    z.b.classList.remove('walking','up','down');z.b.style.setProperty('--fall',(z.dir>0?-1:1)*85+'deg');z.b.classList.add('dead');
    setTimeout(()=>{z.b.remove();z.gone=true},800);
  };
  const loop=ts=>{
    if(!run)return;
    const dt=Math.min(.05,last?(ts-last)/1000:0);last=ts;
    const w=R.clientWidth,el=DUR-left,mob=isMob();
    // Siempre hay unos cuantos zombies en la calle, y cada vez más.
    nextSpawn-=dt;
    const alive=zs.filter(z=>!z.dead).length,cap=2+Math.floor(el/6)+(mob?1:0);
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
        z.x+=z.dir*z.v*dt;
        if(z.hide&&z.state==='walk'&&(z.dir>0?z.x>=z.tx:z.x<=z.tx)){z.x=z.tx;z.state='hide';z.timer=rnd(.5,1)}
      }
      const moving=z.stun<=0&&(z.state==='walk'||z.state==='leave');
      z.b.classList.toggle('walking',moving);z.b.classList.toggle('down',z.state==='hide');z.b.classList.toggle('up',z.state==='peek');
      z.b.style.left=z.x+'px';z.b.style.top=z.y+'px';
      if(z.x<-z.bw-20||z.x>w+20){z.dead=true;z.gone=true;z.b.remove()} // se ha escapado
    }
    zs=zs.filter(z=>!z.gone);
    raf=requestAnimationFrame(loop);
  };
  // Efecto de disparo en cada toque: fogonazo, sacudida y polvo si fallas.
  R.addEventListener('pointerdown',e=>{
    if(!run||e.target.closest('.over'))return;
    const rr=R.getBoundingClientRect(),x=e.clientX-rr.left,y=e.clientY-rr.top;
    fx('shot',x,y,'',320);
    if(!e.target.closest('.tgt'))fx('dust',x,y,'',450);
    R.classList.remove('kick');void R.offsetWidth;R.classList.add('kick');
  });
  const end=()=>{
    run=false;clearInterval(tick);cancelAnimationFrame(raf);R.querySelectorAll('.tgt').forEach(t=>t.remove());zs=[];
    const rec=score>best;if(rec){best=score;try{localStorage.setItem('zbest',best)}catch(e){}}
    ot.textContent=score+' zombies abatidos';
    om.textContent=(score>=45?'Nivel leyenda. El resto del escuadrón ya puede ir tranquilo.':score>=27?'Nada mal. Los zombies empiezan a preocuparse.':score>=12?'Aprobado justo. Toca seguir entrenando.':'Te han comido. Menos mal que esto era solo el entrenamiento.')+(rec?' ¡Tu mejor partida en este móvil!':'');
    go.textContent='Otra vez';ov.style.display='grid';
    saveRecord(score);
  };
  go.addEventListener('click',()=>{score=0;left=DUR;sc.textContent=0;tm.textContent=DUR;ov.style.display='none';run=true;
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
    const slot=(r,i)=>{const has=r&&r.record!==undefined;return `<div class="pd p${i+1}${has?'':' empty'}${has&&r.nombre===me?' me':''}"><span class="nm">${has?esc(r.nombre):'—'}</span><span class="z">${has?r.record+'<small>zombies</small>':'&nbsp;'}</span><span class="pt">${has?pt[r.nombre]+(pt[r.nombre]===1?' partida':' partidas'):'&nbsp;'}</span><div class="step">${i+1}</div></div>`};
    document.getElementById('pod').innerHTML=[1,0,2].map(i=>slot(all[i],i)).join('');
    const restR=all.slice(3);
    rk.innerHTML=restR.map((r,j)=>{const i=j+3;const has=r.record!==undefined;return `<li class="${r.nombre===me?'me ':''}${has?'':'zero'}"><span class="pos">${has?i+1+'.º':'–'}</span><span class="nm">${esc(r.nombre)}</span><span class="pts">${has?r.record+'<small>zombies · '+pt[r.nombre]+(pt[r.nombre]===1?' partida':' partidas')+'</small>':'<small>sin entrenar</small>'}</span></li>`}).join('');
  };
  const saveRecord=pts=>{
    if(!ready)return;
    fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({tipo:'record',nombre:yo.value||'Mirón',puntos:pts,dispositivo:matchMedia('(pointer:coarse)').matches?'Móvil':'PC'})})
      .then(r=>r.json()).then(d=>{if(!d.ok)return;ranking=d.ranking||[];renderRank();const who=yo.value||'Mirón',mine=ranking.find(r=>r.nombre===who);
        if(mine){const pos=ranking.findIndex(r=>r.nombre===who)+1;om.textContent+=yo.value?' Tu récord: '+mine.record+' · '+pos+'.º del escuadrón.':' Guardada a nombre de «Mirón» ('+pos+'.º). Entra con tu QR para que cuente a tu nombre.'}}).catch(()=>{});
  };
  const mine=()=>{const r=resp.find(x=>x.nombre===yo.value);if(!r)return;accepted();sel.clear();cal.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed','false'));
    r.fechas.forEach(k=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(k))return;sel.set(k,fk(k));const c=cal.querySelector(`[data-k="${k}"]`);if(c)c.setAttribute('aria-pressed','true')});upd();};
  const ready=API.startsWith('https://');
  if(!ready){avn.textContent='La disponibilidad aún no está conectada.';renderRank();}
  else fetch(API).then(r=>r.json()).then(d=>{resp=d.respuestas||[];ranking=d.ranking||[];render();renderRank();mine()}).catch(()=>{avn.textContent='No se han podido cargar las respuestas. Prueba a recargar la página.'});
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
