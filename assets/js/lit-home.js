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
function slate(seconds, shake = true) {
 const elapsed = Math.max(0, seconds - .08);
 const clock = 1.6 + (elapsed < .24 ? elapsed * elapsed / .48 : elapsed - .12);
 const t=clock-lead;
 const e=(a,b)=>ease(t,a,b), s=(a,b)=>soft(t,a,b),p=(a,b,c)=>curve(t,a,b,c);
 const gold='fill="#FFCA08"';
 const lit=1.135*1920/1440, k=lit*432/520, tilt=17.7;
 const pivotX=960-216*lit, pivotY=540+28*lit;
 const kick=13*p(.8,.835,.92)-3*p(.886,.966,1.065);
 const x=tween(t,[[.8,pivotX,0],[1.015,625,-245],[1.49,589,-122],[1.875,514,-227],[2.37,361,-315],[2.84,220,-182],[3.067,xFinal+25*markScale,0]]);
 const scale=tween(t,[[.80,k,0],[.933,1.04,-1.51],[1.182,.675,-1.46],[1.44,markScale,0]]);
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
 // Let the top bar clear the ball before starting the first stroke.
 const type=at(wordX,540-50*unit,unit,word(clock-.10*(1-soft(seconds,.8,1.19))));
 // During the clap the square compresses in place, then becomes a ball.
 // Start at the tip of the slate and travel with the lettering.
 const frame=seconds*60;
 const hits=[76,106,132,154,172];
 const cx=tween(seconds,[[.6,pivotX+384*lit,0],[.8,1218,52],
   [1.07,1242,125],[1.31,1308,291],[1.92,1529,250],
   [2.22,1611,205],[2.6,1665,149],[172/60,dotFinal,0]]);
 const roundness=soft(frame,36,44)*(1-soft(frame,173,181));
 const size=mix(96*lit,60,soft(frame,36,62))-14*soft(frame,80,150)
   -(46-22*unit)*soft(frame,151,172);
 const floor=mix(top+thick,540+50*unit,soft(frame,41,61));
 let lift=0, squash=.146*curve(frame,36,39,44), stretch=0;
 let takeoff=44;
 for(let i=0;i<hits.length;i++) {
   const touch=hits[i];
   if(frame<touch){
     const u=ramp(frame,takeoff,touch);
     const dt=(touch-takeoff)/60;
     lift=340*dt*dt*4*u*(1-u);
     // Slight elongation at speed, circular at the apex.
     stretch=.09*dt/.533*(2*u-1)**2*soft(u,0,.10)*(1-soft(u,.91,1));
     break;
   }
   const contact=frame-touch;
   squash=(.19-.025*i)*curve(contact,0,1.4,3);
   takeoff=touch+3;
 }
 const sy=1-squash+stretch;
 const half=size/2;
 const cy=floor-lift-half*sy;
 const rx=roundness ? ' rx="'+num(half*roundness)+'"' : '';
 const shape=rect(-half,-half,size,size,gold+rx);
 const tile=at(cx,cy,1,sy===1 ? shape : group('scale('+num(1/sy)+' '+num(sy)+')',shape));
 const shade=roundness*soft(frame,44,57)*(.035+.096*Math.exp(-lift/30));
 const shadow=shade ? '<ellipse cx="'+num(cx)+'" cy="'+num(floor+1)+'" rx="'+
   num(half*(.86+lift/240))+'" ry="'+num(half*.092)+'" opacity="'+num(shade)+'"/>' : '';
 const dy=shake ? 1.2*curve(frame,hits[0],hits[0]+1,hits[0]+4) : 0;
 const ink=clapper+type;
 return (dy ? group('translate(0 '+num(dy)+')',ink) : ink)+shadow+tile;
}

// The two links stay usable even if scripts, audio or motion are disabled.
export function initHome(drawLit, fx) {
  const home = document.querySelector('.lit-split');
  const study = home.querySelector('[data-panel="study"]');
  const works = home.querySelector('[data-panel="works"]');
  const screen = works.querySelector('.split-art svg');
  const sound = home.querySelector('.split-sound');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active, frame, pending, resetTimer, last = study;

  function setSound(on) {
    fx.set(on);
    sound.setAttribute('aria-pressed', String(on));
    sound.lastElementChild.textContent = on ? 'Sound on' : 'Sound off';
  }

  function reset() {
    clearTimeout(pending);
    pending = null;
    clearTimeout(resetTimer);
    cancelAnimationFrame(frame);
    fx.stop();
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
    active = last = panel;
    panel.classList.add('is-active');
    const isSlate = panel === works;
    const duration = isSlate ? 4.4 : (5.4 - .575) / 1.42;
    fx.start(isSlate ? 'jyaenugu-weight' : 'lit-pen');
    function render(now) {
      const seconds = fx.seconds(now);
      if (isSlate) screen.innerHTML = slate(seconds, !reduced.matches);
      else drawLit(.575 + seconds * 1.42);
      panel.classList.toggle('is-expanded', seconds >= (isSlate ? .68 : 1.625));
      if (seconds < duration) frame = requestAnimationFrame(render);
      else if (replay) resetTimer = setTimeout(reset, 500);
    }
    render(performance.now());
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

  setSound(fx.enabled);
  sound.hidden = false;
  sound.addEventListener('click', () => {
    setSound(!fx.enabled);
    if (fx.enabled && !reduced.matches) play(last, true);
  });
  document.getElementById('search-trigger')?.addEventListener('click', reset);
  reduced.addEventListener?.('change', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  window.addEventListener('pagehide', reset);
}

// Both menu entry and hover use the home slate, including its last frame.
export function initWorksBanner(link, fx) {
  const svg = link.querySelector('.works-logo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const end = 3.2;
  const banner = slate(end);
  let frame = null;

  function finish() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    fx.stop();
    svg.innerHTML = banner;
  }

  function replay() {
    if (reduced.matches || frame !== null) return;
    fx.start('jyaenugu-weight');
    function render(now) {
      const t = fx.seconds(now);
      if (t >= end) return finish();
      // Keep the raised arm inside the header, then fill the full width.
      const scale = .68 + .32 * ease(t, .6, 2.9);
      svg.innerHTML = group('translate(960 540) scale(' + scale + ') translate(-960 -540)', slate(t));
      frame = requestAnimationFrame(render);
    }
    render(performance.now());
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
