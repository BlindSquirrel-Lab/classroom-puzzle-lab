/* Shared helpers for the chemistry games: formatting, saved scores, level picker,
   a drag helper (real drags with mouse, touch or pen, plus tap), and the demo player.
   A demo plays the game by itself, slowly, with a caption for each step. Pause, Next step
   and Stop work at any time. While a demo runs, the student's own clicks and keys on the
   game are blocked, and a demo never counts toward scores. */
(function(){
const CK={};
CK.$=id=>document.getElementById(id);
CK.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
CK.ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
CK.pick=a=>a[Math.floor(Math.random()*a.length)];
CK.shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
CK.cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* "Fe2(SO4)3" -> HTML with subscripts */
CK.fh=f=>CK.esc(f).replace(/(\d+)/g,'<sub>$1</sub>');
/* ion as HTML: ionH('SO4',-2) -> SO<sub>4</sub><sup>2−</sup> */
CK.ionH=(sym,c)=>CK.fh(sym)+'<sup>'+(Math.abs(c)>1?Math.abs(c):'')+(c>0?'+':'−')+'</sup>';
/* ion as plain text with Unicode: ionT('SO4',-2) -> SO₄²⁻ */
const SUB='₀₁₂₃₄₅₆₇₈₉',SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
CK.fT=f=>String(f).replace(/\d/g,d=>SUB[+d]);
CK.ionT=(sym,c)=>CK.fT(sym)+(Math.abs(c)>1?SUP[Math.abs(c)]:'')+(c>0?'⁺':'⁻');
CK.plainDigits=s=>String(s).split('').map(ch=>{let k=SUP.indexOf(ch);if(k>=0)return String(k);k=SUB.indexOf(ch);if(k>=0)return String(k);if(ch==='⁻'||ch==='−'||ch==='–')return '-';if(ch==='⁺')return '+';return ch}).join('');

CK.store=key=>{let B;try{B=JSON.parse(localStorage.getItem(key))||{}}catch(e){B={}}
  return{get:k=>B[k],set:(k,v)=>{B[k]=v;try{localStorage.setItem(key,JSON.stringify(B))}catch(e){}}}};

CK.bar=(h,p)=>{CK.$('top').innerHTML=h;CK.$('prog').style.width=(p||0)+'%'};
CK.levels=(levels,cur,best)=>`<div class="lv">${levels.map(l=>`<button class="lvb" data-lvl="${l.id}" aria-pressed="${l.id===cur}"><b>${l.name}</b><span>${l.what}</span><small>${l.ex}${best(l.id)!=null?` · Best: ${best(l.id)}`:''}</small></button>`).join('')}</div>`;

/* remove any leftover drag copy */
CK.clearGhosts=()=>document.querySelectorAll('.ghost').forEach(x=>{if(!x.dataset.demo)x.remove()});
/* ---------- drag helper ----------
   CK.drag(el,{onTap(),onDrop(target,x,y),ghost:true}) : press and move to drag a copy;
   press and let go without moving = tap. Keyboard users press Enter/Space (a normal click). */
CK.drag=(el,o)=>{
  el.addEventListener('pointerdown',e=>{
    if(CK.demo.blocked(e))return;
    if(e.button!==undefined&&e.button!==0)return;
    CK.clearGhosts();
    e.preventDefault(); /* no text selection or browser drag that could steal the release */
    const sx=e.clientX,sy=e.clientY,pid=e.pointerId;let g=null,moved=false,done=false;
    try{el.setPointerCapture(pid)}catch(_){}
    const mv=ev=>{if(ev.pointerId!==pid)return;if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<8)return;moved=true;
      if(!g&&o.ghost!==false){g=el.cloneNode(true);g.classList.add('ghost');g.removeAttribute('id');g.style.width=el.offsetWidth+'px';document.body.appendChild(g)}
      if(g){g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px'}
      o.onMove&&o.onMove(ev.clientX,ev.clientY)};
    /* the release is watched on the whole window, so it is never missed */
    const finish=(ev,drop)=>{if(done||(ev&&ev.pointerId!==undefined&&ev.pointerId!==pid))return;done=true;
      removeEventListener('pointermove',mv,true);removeEventListener('pointerup',up,true);removeEventListener('pointercancel',cancel,true);removeEventListener('blur',cancel);
      if(g)g.remove();CK.clearGhosts();
      if(!drop)return;
      if(moved){const t=document.elementFromPoint(ev.clientX,ev.clientY);o.onDrop&&o.onDrop(t,ev.clientX,ev.clientY)}
      else{el._tapped=Date.now();o.onTap&&o.onTap()}};
    const up=ev=>finish(ev,true),cancel=ev=>finish(ev&&ev.type==='blur'?undefined:ev,false);
    addEventListener('pointermove',mv,true);addEventListener('pointerup',up,true);addEventListener('pointercancel',cancel,true);addEventListener('blur',cancel);
  });
  /* keyboard and demo clicks */
  el.addEventListener('click',e=>{if(el._tapped&&Date.now()-el._tapped<400)return;if(e.detail===0||!e.isTrusted)o.onTap&&o.onTap()});
};

/* ---------- demo player ---------- */
const STOP={stop:true};
let D=null;
function blockEv(e){if(!D||!e.isTrusted)return;if(D.bar.contains(e.target))return;
  if(e.type==='keydown'){if(e.key==='Escape'){CK.demo.stop();D_onStop&&D_onStop();return}if(e.key==='Tab')return}
  e.stopImmediatePropagation();e.preventDefault()}
let D_onStop=null;
['click','pointerdown','mousedown','touchstart','keydown'].forEach(t=>window.addEventListener(t,blockEv,{capture:true,passive:false}));
function gate(){if(!D||D.stopped)return Promise.reject(STOP);if(!D.paused)return Promise.resolve();
  return new Promise((res,rej)=>{(function t(){if(!D||D.stopped)rej(STOP);else if(!D.paused)res();else setTimeout(t,100)})()})}
function wait(ms){return gate().then(()=>new Promise((res,rej)=>{let left=ms;(function t(){if(!D||D.stopped)return rej(STOP);if(D.skip||left<=0)return res();if(!D.paused)left-=50;setTimeout(t,50)})()})).then(gate)}
function ringOn(el){if(!D)return;const r0=D.ring;if(!el||!el.getBoundingClientRect){r0.hidden=true;return}let r=el.getBoundingClientRect();
  if(r.top<70||r.bottom>innerHeight-D.bar.offsetHeight-10){el.scrollIntoView({block:'center'});r=el.getBoundingClientRect()}
  Object.assign(r0.style,{left:(r.left+scrollX-6)+'px',top:(r.top+scrollY-6)+'px',width:(r.width+12)+'px',height:(r.height+12)+'px'});r0.hidden=false}
CK.demo={
  running:()=>!!D,
  blocked:e=>!!D&&e.isTrusted&&!D.bar.contains(e.target),
  /* o: {total, script(d), onStop(), onPlay()} */
  start(o){
    if(D)CK.demo.stop();
    D={paused:false,stopped:false,skip:false,step:0,total:o.total};D_onStop=o.onStop;
    const bar=document.createElement('div');bar.className='demo-bar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Demo');
    bar.innerHTML=`<div class="demo-in"><span class="demo-tag">DEMO</span><p class="demo-cap" aria-live="polite">Starting the demo…</p><div class="demo-btns">
      <button class="btn" data-d="pause">Pause</button><button class="btn" data-d="next">Next step</button><button class="btn main" data-d="stop">Stop demo</button></div></div>`;
    document.body.appendChild(bar);D.bar=bar;D.cap=bar.querySelector('.demo-cap');D.btns=bar.querySelector('.demo-btns');
    const ring=document.createElement('div');ring.className='demo-ring';ring.hidden=true;document.body.appendChild(ring);D.ring=ring;
    document.body.classList.add('demo-on');
    bar.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;const k=b.dataset.d;
      if(k==='pause'){D.paused=!D.paused;b.textContent=D.paused?'Play':'Pause'}
      else if(k==='next'){D.skip=true;D.paused=false;bar.querySelector('[data-d=pause]').textContent='Pause'}
      else if(k==='stop'){CK.demo.stop();o.onStop&&o.onStop()}
      else if(k==='again'){CK.demo.stop();o.onAgain?o.onAgain():CK.demo.start(o)}
      else if(k==='play'){CK.demo.stop();o.onPlay&&o.onPlay()}});
    const d={wait,gate,
      say(text,el){return gate().then(()=>{D.skip=false;D.step++;D.cap.textContent=`Step ${D.step} of ${D.total}: ${text}`;ringOn(el||null);return wait(1500+text.length*45)})},
      point(el){return gate().then(()=>{ringOn(el);return wait(500)})},
      click(el,pause){return gate().then(()=>{ringOn(el);return wait(pause==null?600:pause)}).then(()=>{if(el){if(typeof el.click==='function')el.click();else el.dispatchEvent(new MouseEvent('click',{bubbles:true}))}return wait(350)})},
      /* animate a copy of el flying to target, then run act() */
      fly(el,target,act){return gate().then(()=>{ringOn(el);return wait(450)}).then(()=>{
        const a=el.getBoundingClientRect(),b=target.getBoundingClientRect();const g=el.cloneNode(true);g.classList.add('ghost');g.dataset.demo='1';g.style.width=a.width+'px';
        g.style.left=(a.left+a.width/2)+'px';g.style.top=(a.top+a.height/2)+'px';g.style.transition='left .7s ease-in-out, top .7s ease-in-out';document.body.appendChild(g);
        requestAnimationFrame(()=>{g.style.left=(b.left+b.width/2)+'px';g.style.top=(b.top+b.height/2)+'px'});
        return wait(800).then(()=>{g.remove();act&&act()},e=>{g.remove();throw e})}).then(()=>wait(350))},
      type(input,text){return gate().then(()=>{ringOn(input);input.value='';let p=wait(300);
        text.split('').forEach(ch=>{p=p.then(()=>{input.value+=ch;input.dispatchEvent(new Event('input',{bubbles:true}));return wait(170)})});return p})},
      ring:ringOn};
    setTimeout(()=>{Promise.resolve().then(()=>o.script(d)).then(t=>CK.demo.finish(t,o)).catch(err=>{if(err===STOP)return;console.error('Demo stopped:',err);CK.demo.finish('The demo could not finish. Press Play it myself to try the game.',o)})},300);
  },
  finish(text){if(!D||D.stopped)return;D.ring.hidden=true;D.cap.textContent=text||'That\'s how to play! A demo never counts toward your score.';
    D.btns.innerHTML='<button class="btn" data-d="again">Watch again</button><button class="btn main" data-d="play">Play it myself</button>'},
  stop(){if(!D)return;D.stopped=true;D.bar.remove();D.ring.remove();document.body.classList.remove('demo-on');D=null}
};
window.CK=CK;
})();
