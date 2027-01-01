// 쟤누구씨 이야기, cut A. The open slate shares LiT's 432 × 248 design grid.
// The original keyframes use source time 2.0 for the clap (0.6 s in this cut).
const lead = 1.2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ramp=(v,a,b)=>clamp((v-a)/(b-a));
const mix=(a,b,v)=>a+(b-a)*v;
const ease=(v,a,b)=>{let x=ramp(v,a,b);return x*x*x*(10-15*x+6*x*x)};
const soft=(v,a,b)=>{let x=ramp(v,a,b);return x*x*(3-2*x)};
const curve=(t,a,b,c)=>soft(t,a,b)-soft(t,b,c);
const arc=(v,a,b)=>{let x=ramp(v,a,b);return 4*x*(1-x)};
const num=v=>Math.round(v*1000)/1000;
const group=(tr,content)=>'<g transform="'+tr+'">'+content+'</g>';
const at=(x,y,k,content)=>group('translate('+[num(x),num(y)].join(' ')+') scale('+num(k)+')',content);
const rect=(x,y,w,h,attr='')=>w<=0||h<=0?'':'<rect x="'+num(x)+'" y="'+num(y)+'" width="'+num(w)+'" height="'+num(h)+'" '+attr+'/>';
const poly=arr=>'<path d="M'+arr.map(([x,y])=>num(x)+' '+num(y)).join('L')+'Z"/>';
const run=(p,s,e)=>soft(p,s,e);
const xy=(p,a,b)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)];
const sweep=(p,a,b,c,d)=>p>0?poly([a,b,xy(p,b,c),xy(p,a,d)]):'';
// Hangul brush primitives
const bar=(p,x,y,w,h)=>rect(x,y,p*w,h)
const stem=(p,x,y,w,h)=>rect(x,y,w,p*h)
function jyae(p){
  let u=run(p,.12,.35),l=run(p,.31,.56),r=run(p,.44,.625);
  return bar(run(p,0,.23),1,2,48,19)+
   sweep(u,[18,19],[37,19],[34,47],[15.5,47])+
   sweep(l,[15.8,43],[34.4,43],[14,96],[-2,86])+
   sweep(r,[18,51],[33,42],[52,85],[36,95])+
   stem(run(p,.53,.78),56,1,17,98)+
   bar(run(p,.65,.8),71,19,21,16)+bar(run(p,.73,.88),71,57,21,16)+
   stem(run(p,.8,1),89,0,18,100);
}
function nu(p){
  return stem(run(p,0,.3),5,0,21,49)+bar(run(p,.18,.5),5,30,82,19)+
   bar(run(p,.42,.77),0,59,93,19)+stem(run(p,.74,1),36,76,21,24);
}
function gu(p){
  return bar(run(p,0,.32),4,0,83,19)+
   sweep(run(p,.25,.53),[66,17],[87,17],[83,50],[62,50])+
   bar(run(p,.425,.775),0,59,93,19)+stem(run(p,.74,1),36,76,21,24)
}
function ss(x,p){
  const u=run(p,0,.48),l=run(p,.35,.78),r=run(p,.57,1)
  return at(x,0,1,stem(u,12,3,17,49)+
  sweep(l,[12,48],[29,48],[14,95],[-2,86])+
  sweep(r,[14,57],[29,48],[43,86],[27,95]))
}
function ssi(p){
  return ss(0,run(p,0,.44))+ss(39,run(p,.35,.79))+stem(run(p,.73,1),86,0,19,100)
}
function circle(p,x=0){
  if(p<=0)return '';
  // Sweeping counterclockwise, mitred octagonal counter, flat terminals
  const z=[[33,14],[21,14],[10,25],[10,73],[21,84],[44,84],[55,73],[55,25],[44,14],[32,14]];
  let len=0; for(let i=1;i<z.length;i++)len+=Math.hypot(z[i][0]-z[i-1][0],z[i][1]-z[i-1][1]);
  return '<path d="M'+z.map(pt=>pt.join(' ')).join('L')+(p>=1?'Z':'')+'" fill="none" stroke="currentColor" stroke-width="19.6" stroke-linejoin="miter" '+(p<1?'stroke-dasharray="'+num(len*p)+' 500"':'')+'/>';
}
function i(p){return circle(run(p,0,.77))+stem(run(p,.66,1),77,0,20,100)}
function ya(p){return circle(run(p,0,.66))+stem(run(p,.51,.81),75,0,19,100)+bar(run(p,.71,.87),92,19,20,18)+bar(run(p,.825,1),92,57,20,18)}
function gi(p){
  return bar(run(p,0,.27),3,4,60,19)+stem(run(p,.21,.49),42,4,21,53)+
  sweep(run(p,.47,.775),[42,48],[63,57],[13,97],[-1,82])+
  stem(run(p,.7,1),76,0,20,100)
}
const glyphs=[[0,jyae],[119,nu],[223,gu],[329,ssi],[475,i],[587,ya],[709,gi]];
function word(t){
 let html='';for(const [idx,[pos,fn]] of glyphs.entries()){
  const p=ramp(t,times[idx],times[idx]+lengths[idx]);
  if(p>0)html+=at(pos,0,1,fn(p))
 }
 return html;
}
const times=[.9,1.205,1.445,1.693,2.113,2.369,2.656].map(t=>t+lead);
const lengths=[.438,.34,.345,.43,.341,.386,.415]
// Interpolate position and velocity through the key poses.
function tween(t,points){
 if(t<=points[0][0])return points[0][1];
 for(let i=1;i<points.length;i++){
  const [a,x,u]=points[i-1], [b,y,v]=points[i];if(t>b)continue;
  const k=(t-a)/(b-a),j=1-k;
  return (1+2*k)*j*j*x + (1+2*j)*k*k*y+j*k*(b-a)*(j*u-k*v);
 }
 return points[points.length-1][1]
}
const unit=1.49, markScale=.391, xFinal=960-(842*unit+43+537*markScale)/2;
const wordFinal=xFinal+537*markScale+43, dotFinal=wordFinal+831*unit;
function slate(seconds) {
 const elapsed = Math.max(0, seconds - .08);
 const clock = 1.6 + (elapsed < .24 ? elapsed * elapsed / .48 : elapsed - .12);
 const t=clock-lead;
 const e=(a,b)=>ease(t,a,b), s=(a,b)=>soft(t,a,b),p=(a,b,c)=>curve(t,a,b,c);
 const gold='fill="#FFCA08"';
 const lit=1.135*1920/1440, k=lit*432/520, tilt=17.7;
 const pivotX=960-216*lit, pivotY=540+28*lit;
 const kick=13*p(.8,.835,.92)-3*p(.886,.966,1.065);
 const x=tween(t,[[.8,pivotX,0],[1.015,625,-245],[1.49,589,-122],[1.875,514,-227],[2.37,361,-315],[2.84,220,-182],[3.01,xFinal+25*markScale-3,0],[3.185,xFinal+25*markScale,0]]);
 const scale=tween(t,[[.80,k,0],[.933,1.04,-1.51],[1.182,.618,-1.31],[1.44,markScale,0]]);
 const pivotEnd=540+54*markScale;
 const y=pivotY-21*e(.617,.8)+kick-(pivotY-21-pivotEnd)*e(.823,1.423);

 // The original LiT mark is 432 × 248 in design space. Only the upper bar rotates.
 // Track each bar independently, keeping the yellow square on the same
 // baseline. The left end of the top bar drops into the hinge as it lifts.
 const intro=clock-.8;
 const overhead=ease(intro,.806,1.012);
 const shut=ramp(intro,1.026,1.2);
 const angle=(tilt+11.7*overhead)*(1-shut**2.67)+
  5.4*p(.8,.88,.993)+tilt*e(.983,1.393)+1.1*p(1.214,1.39,1.56);
 const hinge=clamp(angle/tilt);
 const left=x;
 const top=y;
 const w=520*scale, thick=w*96/432;
 // The tile leaves a gap. Both bars keep the original LiT proportions.
 const lower=rect(left,top,w*312/432,thick);
 const pivotLeft=left+thick*.12*hinge;
 const pivotDown=top-thick*.055*hinge;

 const seam=.68*clamp(1-angle/.33);
 const upper=group('translate('+num(pivotLeft)+' '+num(pivotDown)+') rotate('+num(-angle)+')',rect(0,-thick,w,thick+seam));
 const clapper=lower+upper;
 const wordX=x+520*scale+43*s(.783,1.23);
 const type=at(wordX,540-50*unit,unit,word(clock));
 // Impact frees the yellow tile, which follows the writing and lands as punctuation.
 const z=e(.8,1.255);
 const size=mix(96*lit,22*unit,z);
 const cx=tween(t,[[.8,pivotX+384*lit,1500],[.889,1328,650],[1.04,1370,133],[1.78,1466,220],[2.196,1554,205],[2.858,1683,132],[3.053,dotFinal,0]]);
 const cy0=pivotY-21*e(.617,.8)+48*lit+5*p(.8,.835,.872);
 const cy1=540+39*unit;
 const cy=mix(cy0,cy1,ramp(t,.842,1.364))-157*arc(t,.89,1.364)-33*arc(t,1.364,1.654)-7*arc(t,1.654,1.815)-29*arc(t,1.969,2.298)-10*arc(t,2.298,2.481)-4*arc(t,2.878,3.048);
 const rot=180*(1-(1-ramp(t,.887,1.37))**1.5)+11*p(1.31,1.38,1.633)+90*s(1.957,2.301)+5*p(2.246,2.319,2.474);
 const tile=at(cx,cy,1,group('rotate('+num(rot)+')',rect(-size/2,-size/2,size,size,gold)));
 return clapper + type + tile;
}

// The two links stay usable even if scripts, audio or motion are disabled.
export function initHome(drawLit) {
  const home = document.querySelector('.lit-split');
  const study = home.querySelector('[data-panel="study"]');
  const works = home.querySelector('[data-panel="works"]');
  const screen = works.querySelector('.split-art svg');
  const sound = home.querySelector('.split-sound');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const track = new Audio();
  track.preload = 'none';
  track.src = sound.dataset.audio;
  let active, frame, pending, resetTimer, soundEnabled = false;

  function setSound(on) {
    soundEnabled = on;
    sound.setAttribute('aria-pressed', String(on));
    sound.lastElementChild.textContent = on ? 'Sound on' : 'Sound off';
    if (!on) track.pause();
  }

  function reset() {
    clearTimeout(pending);
    pending = null;
    clearTimeout(resetTimer);
    cancelAnimationFrame(frame);
    track.pause();
    if (active) {
      active.classList.remove('is-active', 'is-expanded');
      if (active === study) drawLit(.575);
      else screen.innerHTML = slate(0);
      active = null;
    }
  }

  function play(panel, replay = false) {
    if (!replay && (reduced.matches || active === panel)) return;
    reset();
    active = panel;
    panel.classList.add('is-active');
    const isSlate = panel === works;
    const duration = isSlate ? 4.4 : (5.4 - .575) / 1.42;
    let start = performance.now();
    if (isSlate && soundEnabled) {
      track.currentTime = 0;
      track.play().catch(error => {
        if (error.name !== 'AbortError') setSound(false);
      });
    }

    function render(now) {
      // Stay in sync even if the first sound takes time to buffer.
      if (isSlate && soundEnabled && !track.paused && !track.ended) {
        start = now - track.currentTime * 1000;
      }
      const seconds = Math.max(0, (now - start) / 1000);
      if (isSlate) screen.innerHTML = slate(seconds);
      else drawLit(.575 + seconds * 1.42);
      panel.classList.toggle('is-expanded', seconds >= (isSlate ? .68 : 1.625));
      if (seconds < duration) frame = requestAnimationFrame(render);
      else if (replay) resetTimer = setTimeout(reset, 500);
    }
    render(start);
  }

  for (const panel of [study, works]) {
    const link = panel.querySelector('a');
    const replay = panel.querySelector('.split-replay');
    replay.hidden = false;
    replay.addEventListener('click', () => play(panel, true));
    // A stationary pointer on page load should leave the two marks at rest.
    panel.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || active === panel || pending || reduced.matches) return;
      pending = setTimeout(() => {
        pending = null;
        if (panel.matches(':hover')) play(panel);
      }, 105);
    });
    panel.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(pending);
      pending = null;
      if (active === panel) reset();
    });
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) play(panel);
    });
    panel.addEventListener('focusout', event => {
      if (active === panel && !panel.contains(event.relatedTarget)) reset();
    });
  }

  sound.hidden = false;
  sound.addEventListener('click', () => {
    setSound(!soundEnabled);
    if (soundEnabled) play(works, true);
  });
  document.getElementById('search-trigger')?.addEventListener('click', reset);
  reduced.addEventListener?.('change', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  window.addEventListener('pagehide', reset);
}

// Both menu entry and hover use the home slate, including its last frame.
export function initWorksBanner(link) {
  const svg = link.querySelector('.works-logo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const end = 3.2;
  const banner = slate(end);
  let frame = null;

  function finish() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    svg.innerHTML = banner;
  }

  function replay() {
    if (reduced.matches || frame !== null) return;
    const start = performance.now();
    function render(now) {
      const t = Math.max(0, (now - start) / 1000);
      if (t >= end) return finish();
      // Keep the raised arm inside the header, then fill the full width.
      const scale = .68 + .32 * ease(t, .6, 2.9);
      svg.innerHTML = group('translate(960 540) scale(' + scale + ') translate(-960 -540)', slate(t));
      frame = requestAnimationFrame(render);
    }
    render(start);
  }

  if (svg.querySelector('[data-intro]') && !reduced.matches) replay();
  else finish();

  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') replay();
  });
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) replay();
  });
  reduced.addEventListener?.('change', finish);
  window.addEventListener('pagehide', finish);
}
