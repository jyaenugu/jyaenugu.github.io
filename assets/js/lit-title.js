/* Loss in Translation by Han | in-place enhancement for the Chirpy sidebar.
   The theme anchor keeps its localized href. No audio, video player, CDN or web font. */
(() => {
  'use strict';
  const link = document.querySelector('#sidebar .profile-wrapper a.site-title');
  if (!link || link.querySelector('.lit-logo')) return;
  const storageKey = 'lit:sidebar:intro:1';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  function node(type, parent, attrs = {}) {
    const el = document.createElementNS(ns, type);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  }
  const logo = node('svg', null, {
    viewBox: '-720 -290 1440 580', class: 'lit-logo', fill: 'currentColor',
    'aria-hidden': 'true', focusable: 'false', style: 'overflow:visible;pointer-events:none'
  });
  const art = node('g', logo);
  const ink = node('path', art);
  const tile = node('rect', art, {
    fill: '#ffcb05', 'vector-effect': 'non-scaling-stroke',
    stroke: 'var(--lit-ring, transparent)', 'stroke-width': '1.1', 'paint-order': 'stroke fill'
  });
  // Glyph paths from the original Inter wordmark, in tenths of a design unit.
  const glyphs = {"a":"M296 17Q211 17 144 -12Q77 -42 39 -101Q0 -160 0 -249Q0 -323 27 -373Q55 -423 102 -453Q149 -483 209 -499Q269 -515 335 -521Q412 -529 460 -536Q507 -543 529 -557Q551 -572 551 -601L551 -605Q551 -643 535 -669Q519 -695 487 -709Q456 -723 411 -723Q365 -723 331 -709Q297 -695 276 -672Q254 -649 244 -620L25 -656Q48 -734 102 -788Q155 -842 234 -871Q313 -899 412 -899Q484 -899 551 -882Q619 -865 672 -829Q726 -794 757 -736Q789 -678 789 -598L789 0L563 0L563 -123L555 -123Q534 -82 498 -50Q462 -19 412 -1Q361 17 296 17ZM363 -150Q419 -150 462 -172Q504 -195 528 -233Q552 -271 552 -318L552 -414Q542 -406 520 -400Q499 -393 473 -388Q446 -384 421 -380Q396 -376 376 -373Q332 -367 299 -353Q265 -338 247 -315Q229 -292 229 -255Q229 -221 246 -197Q264 -174 294 -162Q324 -150 363 -150Z","l":"M238 -1184L238 0L0 0L0 -1184L238 -1184Z","n":"M238 -514L238 0L0 0L0 -888L225 -888L229 -666L214 -666Q249 -778 321 -838Q392 -899 504 -899Q597 -899 665 -859Q734 -819 772 -744Q809 -669 809 -565L809 0L571 0L571 -524Q571 -606 529 -653Q486 -700 411 -700Q361 -700 321 -678Q282 -656 260 -615Q238 -574 238 -514Z","o":"M435 17Q301 17 203 -40Q106 -98 53 -201Q0 -303 0 -440Q0 -578 53 -681Q106 -784 203 -842Q301 -899 435 -899Q569 -899 666 -842Q763 -784 816 -681Q869 -578 869 -440Q869 -303 816 -201Q763 -98 666 -40Q569 17 435 17ZM435 -170Q498 -170 541 -205Q584 -241 605 -302Q627 -364 627 -441Q627 -520 605 -581Q584 -642 541 -677Q498 -712 435 -712Q371 -712 328 -677Q286 -642 265 -581Q243 -520 243 -441Q243 -364 265 -302Q286 -241 328 -205Q371 -170 435 -170Z","r":"M0 0L0 -888L230 -888L230 -733L240 -733Q265 -816 322 -858Q380 -900 454 -900Q473 -900 494 -898Q516 -896 531 -892L531 -679Q516 -685 485 -688Q455 -691 428 -691Q374 -691 330 -668Q287 -644 263 -603Q238 -561 238 -505L238 0L0 0Z","s":"M392 17Q285 17 203 -13Q120 -44 68 -102Q15 -160 0 -243L222 -281Q239 -219 283 -188Q326 -157 400 -157Q468 -157 507 -183Q547 -209 547 -249Q547 -284 518 -306Q490 -328 432 -340L279 -372Q150 -398 87 -461Q23 -524 23 -624Q23 -709 70 -771Q117 -833 200 -866Q284 -899 396 -899Q501 -899 578 -870Q655 -841 703 -788Q751 -735 767 -663L555 -625Q542 -670 503 -699Q465 -728 400 -728Q341 -728 301 -704Q261 -679 261 -638Q261 -605 287 -581Q313 -558 376 -546L535 -514Q664 -488 727 -429Q790 -369 790 -274Q790 -187 739 -121Q688 -56 599 -19Q509 17 392 17Z","t":"M527 -888L527 -706L0 -706L0 -888L527 -888ZM122 -1099L361 -1099L361 -260Q361 -218 379 -197Q398 -177 442 -177Q455 -177 480 -181Q504 -184 517 -187L551 -9Q512 3 472 8Q433 13 397 13Q264 13 193 -52Q122 -118 122 -239L122 -1099Z"};
  const positions = [["L",-695.00,-619.69],["o",-611.69,-524.79],["s",-516.55,-437.58],["s",-429.82,-350.86],[" ",-349.30,-349.30],["i",-306.18,-279.97],["n",-265.30,-184.35],[" ",-178.57,-178.57],["T",-138.48,-41.80],["r",-39.28,13.86],["a",15.59,94.47],["n",110.41,191.36],["s",203.33,282.30],["l",294.03,317.86],["a",328.96,407.84],["t",415.21,470.34],["i",477.78,504.00],["o",514.93,601.84],["n",614.05,695.00]];
  const byPaths = {"H":"M0 0L0 -669L85 -669L85 -380L437 -380L437 -669L522 -669L522 0L437 0L437 -305L85 -305L85 0L0 0Z","a":"M171 12Q124 12 85 -6Q46 -24 23 -59Q0 -93 0 -143Q0 -186 17 -213Q34 -240 63 -255Q91 -271 126 -279Q160 -286 195 -291Q240 -296 269 -300Q297 -303 311 -310Q324 -318 324 -336L324 -339Q324 -371 313 -392Q301 -414 278 -426Q254 -438 219 -438Q183 -438 158 -426Q132 -415 116 -398Q100 -381 92 -364L14 -389Q34 -435 66 -461Q99 -487 139 -498Q178 -509 217 -509Q242 -509 274 -502Q306 -496 336 -478Q366 -460 386 -425Q405 -390 405 -331L405 0L326 0L326 -68L320 -68Q312 -51 293 -32Q274 -13 244 -1Q214 12 171 12ZM185 -60Q230 -60 261 -77Q292 -95 308 -123Q324 -151 324 -181L324 -251Q319 -245 303 -241Q286 -236 265 -232Q243 -229 223 -226Q203 -224 192 -222Q163 -219 137 -210Q112 -201 97 -184Q81 -168 81 -139Q81 -113 95 -95Q108 -78 132 -69Q155 -60 185 -60Z","b":"M233 11Q186 11 156 -6Q127 -22 111 -43Q96 -64 87 -78L78 -78L78 0L0 0L0 -669L81 -669L81 -422L87 -422Q96 -435 111 -456Q126 -476 155 -492Q184 -509 233 -509Q296 -509 343 -477Q391 -446 418 -387Q446 -329 446 -250Q446 -170 419 -111Q392 -53 344 -21Q296 11 233 11ZM221 -62Q268 -62 300 -87Q332 -112 347 -155Q363 -198 363 -251Q363 -303 348 -345Q332 -387 300 -411Q269 -436 221 -436Q175 -436 143 -413Q112 -389 96 -348Q80 -306 80 -251Q80 -195 96 -152Q112 -110 144 -86Q176 -62 221 -62Z","n":"M81 -301L81 0L0 0L0 -502L78 -502L78 -380L67 -380Q90 -450 132 -479Q175 -509 232 -509Q283 -509 321 -488Q359 -467 380 -425Q402 -383 402 -319L402 0L321 0L321 -312Q321 -370 290 -403Q260 -436 208 -436Q172 -436 143 -420Q114 -404 97 -374Q81 -344 81 -301Z","y":"M39 182L59 112L68 114Q93 120 113 117Q133 115 149 97Q165 80 177 44L192 3L0 -502L88 -502L195 -204Q212 -158 224 -112Q236 -66 249 -23L219 -23Q232 -66 244 -112Q256 -158 273 -204L380 -502L469 -502L248 75Q233 115 211 141Q190 167 162 179Q133 191 98 191Q76 191 61 188Q45 185 39 182Z"};
  const byPositions = [["b",-148.91,-104.35],["y",-97.95,-51.09],[" ",-47.56,-47.56],["H",-12.50,39.70],["a",52.93,93.45],["n",108.75,148.91]];
  const text = node('g', art, {stroke:'currentColor','stroke-width':12,'stroke-linejoin':'round'});
  const signature = node('g', art, {stroke:'currentColor','stroke-width':19,'stroke-linejoin':'round'});
  const pieces = positions.map(([c], n) => {
    if (n === 16) return node('path', text, {d:'M0 -888.6H250.3V0H0Z M0 -1274H250.3V-1023.7H0Z',stroke:'none'});
    if (glyphs[c]) return node('path', text, {d:glyphs[c]});
  });
  const by = byPositions.map(([c]) => byPaths[c] && node('path', signature, {d:byPaths[c]}));
  const norm = (t,a,b) => Math.min(1,Math.max(0,(t-a)/(b-a)));
  const ease = (t,a,b) => {const v=norm(t,a,b);return v*v*v*(10+v*(-15+6*v));};
  const soft = (t,a,b) => {const v=norm(t,a,b);return v*v*(3-2*v);};
  const mix = (a,b,t) => a+(b-a)*t;
  const curve = (v,a,b,c,d) => {
    const u=1-v;return a*u*u*u+3*b*v*u*u+3*c*u*v*v+d*v*v*v;
  };
  function draw(t) {
    const e=(a,b)=>ease(t,a,b);
    const s=(a,b)=>soft(t,a,b);
    const pulse=(a,b,c)=>s(a,b)-s(b,c);
    const hop=(a,b)=>{const u=norm(t,a,b);return 4*u*(1-u);};
    let bottom, foot, left, footRight, topL, stem, iLeft, iHeight, topT, right, capLeft, capHeight, endT, centerT;
    let x,y,side=96,angle=0,stretch=1,lit=1;
    if(t<2.93) {
      const cut=e(.295,.575), recoil=pulse(.755,1.095,1.465), spread=e(1.203,1.748);
      const press=pulse(2.17,2.235,2.34), echo=pulse(2.419,2.454,2.525);
      bottom=124+46*spread+4*pulse(1.42,1.672,1.868);
      left=-204-12*cut-80*e(1.12,1.68)-6*pulse(1.35,1.61,1.823);
      footRight=left+216-24*e(1.12,1.68);
      foot=96-10*spread;
      stem=96;
      topL=mix(bottom-foot,-150,e(1.355,1.805))-6*pulse(1.606,1.8,1.992);
      topT=-124-26*spread-3*pulse(1.45,1.69,1.883);
      capHeight=96-5*spread;
      capLeft=mix(-204-12*cut,48,e(1.167,1.776))-12*recoil;
      right=204+12*cut+80*e(1.48,1.957)-18*recoil+4*pulse(1.688,1.9,2.082);
      centerT=right-124;
      endT=mix(topT+capHeight,170,e(1.604,1.995))+5*pulse(1.81,1.985,2.148);
      iLeft=12-12*cut-74*e(1.245,1.76)-3*pulse(1.51,1.72,1.897);
      iHeight=bottom-mix(bottom-foot,-54,e(1.71,2.101))+5*pulse(1.923,2.077,2.177)-10*press+2*pulse(2.26,2.336,2.42)-2*echo;
      lit=s(.255,.445);
      x=156+12*cut; y=76;
      if(t>=2.19){
        x=-26; y=-132+10*pulse(2.19,2.212,2.26)-32*hop(2.235,2.432)+2*echo-6*hop(2.453,2.556);
        stretch=1-.066*pulse(2.167,2.218,2.28)-.02*echo;
      } else if(t>.805) {
        const [a,b,x0,x1,x2,x3,y0,y1,y2,y3]=
          t<1.16?[.805,1.16,168,168,194,266,76,76,149,149]:
          t<1.45?[1.16,1.45,266,325,350,350,149,149,69,-36]:
          t<1.85?[1.45,1.85,350,350,231,107,-36,-181,-343,-343]:
          [1.85,2.19,107,1.6,-26,-26,-343,-343,-266,-132];
        x=curve(norm(t,a,b),x0,x1,x2,x3);y=curve(norm(t,a,b),y0,y1,y2,y3);
      }
      angle=15*s(.83,1.103)-195*s(1.101,2.185)-2.6*hop(2.209,2.443)+.7*hop(2.45,2.55);
    } else {
      const z=e(2.93,3.691);
      bottom=mix(170,18,z);
      const cap=mix(320,118.364,z);
      stem=mix(96,25.032,z); foot=mix(86,21.352,z);
      iHeight=mix(224,88.86,z);
      left=mix(-296,-695,e(2.93,3.795));
      footRight=left+mix(192,75.31,z);
      topL=topT=bottom-cap;
      iLeft=mix(-74,-305.591,e(3.025,3.886));
      capLeft=mix(48,-138.48,e(3.109,3.98));
      right=capLeft+mix(248,96.68,z);
      centerT=(capLeft+right)*.5;
      capHeight=mix(91,20.78,z);endT=bottom;
      side=mix(96,32,z);
      x=iLeft+stem/2; y=bottom-iHeight-mix(30,12.6,z)-side/2;
      const k=cap/118.364;
      function unfold(from,to,at,begin,finish,duration) {
        let prev=positions[from][2];
        for(let j=from+1;j<=to;++j){
          const [,a,b]=positions[j];
          const lag=from+1===to?0:(a-positions[from+1][1])/(positions[to][1]-positions[from+1][1]);
          const start=begin+lag*(finish-begin-duration);
          const q=norm(t,start,start+duration);
          const scale=k*soft(q,0,1);
          const opacity=soft(q,0,.49);
          const leading=at+(a-prev)*k;
          const el=pieces[j];
          el.setAttribute('opacity',opacity);
          el.setAttribute('transform','translate('+leading+' '+bottom+') scale('+scale/10+' '+k/10+')');
          prev=b; at=leading+(b-a)*scale;
        }
      }
      unfold(0,3,footRight,3.26,3.822,.302);
      unfold(5,6,iLeft+stem,3.437,3.76,.289);
      unfold(8,18,right,3.515,4.313,.315);
    }
    const intro=t<2.93;
    art.setAttribute('transform','scale('+(1+.135*(1-e(2.93,3.69)))+')');
    text.setAttribute('visibility',intro?'hidden':'visible');
    signature.setAttribute('opacity',s(4.11,4.496));
    const back=1-s(4.097,4.602);
    by.forEach((el,j)=>{
      if(el) el.setAttribute('transform','translate('+(byPositions[j][1]+(j-2.5)*4*back)+' '+(130+34*back*back)+') scale(.1)');
    });
    const low=bottom-foot;
    const shelf=topT+capHeight;
    const path=[
      'M',left,topL,'h',stem,'V',low,'H',footRight,'V',bottom,'H',left,'Z',
      'M',iLeft,bottom,'v',-iHeight,'h',stem,'V',bottom,'Z',
      'M',capLeft,topT,'H',right,'V',shelf,'H',centerT+stem/2,'V',endT,'h',-stem,'V',shelf,'H',capLeft,'Z'
    ];
    if(lit<1)path.push('M',x-48,28,'h',96*(1-lit),'v96','H',x-48,'Z');
    ink.setAttribute('d',path.join(' '));
    tile.setAttribute('visibility',lit>0?'visible':'hidden');
    const width=side/stretch, height=side*stretch;
    tile.setAttribute('x',width*(.5-lit));tile.setAttribute('y',-height/2);
    tile.setAttribute('width',width*lit);tile.setAttribute('height',height);
    tile.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')');
  }

  // A new tab gets a single play when the title actually comes into view.
  // Keep the native home anchor and leave the site name usable without scripts.
  const finalTime=4.63;
  let seen=false;
  try { seen=sessionStorage.getItem(storageKey)==='1'; } catch {}
  const animate=!seen && !motion.matches && 'IntersectionObserver' in window;
  draw(animate?0:finalTime);
  link.setAttribute('aria-label','Loss in Translation by Han');
  link.replaceChildren(logo);
  let frame=null, observer=null;
  function finish() {
    observer?.disconnect();
    observer=null;
    if(frame!==null)cancelAnimationFrame(frame);
    frame=null;
    draw(finalTime);
  }
  function play() {
    if(frame!==null || motion.matches)return;
    if(observer){
      observer.disconnect();
      observer=null;
      try {sessionStorage.setItem(storageKey,'1');} catch {}
    }
    draw(0);
    let start;
    function tick(now) {
      if(start===undefined)start=now;
      const t=(now-start)/1000;
      if(t>=finalTime || motion.matches){finish();return;}
      draw(t);
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  if(animate){
    observer=new IntersectionObserver(([entry])=>{
      if(observer && entry.intersectionRatio>=.8)play();
    },{threshold:[.8]});
    observer.observe(link);
  }
  // Listen on the fixed home link so the moving shapes cannot trigger a replay.
  link.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse')play();
  });
  motion.addEventListener?.('change',()=>{
    if(motion.matches)finish();
  });
})();
