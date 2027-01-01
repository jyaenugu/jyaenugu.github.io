/* Loss in Translation by Han | animated home link in the navigation bar.
   The theme anchor keeps its localized href. Sound is opt-in for the current tab. */
(() => {
  'use strict';
  const loadMotion = () => import('./lit-home.js?v=0b9be928c4');
  // Keep direct visits and subpages still. A separate URL for the menu
  // also avoids reusing an older cached copy of the Works index.
  const menu = document.querySelector('#sidebar nav a[href$="/works/"]');
  if (menu) menu.search = '?intro=slate';
  // Follow the home sound switch on both banners, including on subpaths.
  const audioBase = new URL('../audio/', document.currentScript.src);
  const soundKey = 'lit:logo-sound';
  let enabled = false, track, started, clock = 0;
  try { enabled = sessionStorage.getItem(soundKey) === 'on'; } catch {}
  const fx = {
    get enabled() { return enabled; },
    set(on) {
      enabled = on;
      try { sessionStorage.setItem(soundKey, on ? 'on' : 'off'); } catch {}
      if (!on) this.stop();
    },
    stop() {
      track?.pause();
      track = null;
    },
    start(name) {
      this.stop();
      clock = 0;
      started = performance.now();
      if (!enabled) return;
      const clip = track = new Audio(new URL(name + '.mp3?v=ink-steel-stereo-2', audioBase).href);
      clip.play().catch(() => { if (track === clip) this.stop(); });
    },
    seconds(now) {
      // Use the audio clock, but never stall or rewind a logo on a slow load.
      if (track && !track.paused && !track.ended && track.currentTime > clock) {
        clock = track.currentTime;
        started = now - clock * 1000;
      } else if (track && !track.ended && now - started - clock * 1000 < 250) {
        return clock;
      } else {
        this.stop();
        clock = Math.max(clock, (now - started) / 1000);
      }
      return clock;
    }
  };
  window.addEventListener('pagehide', () => fx.stop());
  document.addEventListener('visibilitychange', () => { if (document.hidden) fx.stop(); });
  const works = document.querySelector('#sidebar .works-brand');
  if (works) {
    loadMotion().then(({ initWorksBanner }) => initWorksBanner(works, fx));
    return;
  }
  const exhibit = document.querySelector('.lit-split [data-panel="study"] .split-art');
  const link = exhibit || document.querySelector('#sidebar .lit-brand');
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
    fill: '#ffca08', 'vector-effect': 'non-scaling-stroke',
    stroke: 'var(--lit-ring, transparent)', 'stroke-width': '1.1', 'paint-order': 'stroke fill'
  });
  // Glyph paths from the original Inter wordmark, in tenths of a design unit.
  const glyphs = {"a":"M296 17Q211 17 144 -12Q77 -42 39 -101Q0 -160 0 -249Q0 -323 27 -373Q55 -423 102 -453Q149 -483 209 -499Q269 -515 335 -521Q412 -529 460 -536Q507 -543 529 -557Q551 -572 551 -601L551 -605Q551 -643 535 -669Q519 -695 487 -709Q456 -723 411 -723Q365 -723 331 -709Q297 -695 276 -672Q254 -649 244 -620L25 -656Q48 -734 102 -788Q155 -842 234 -871Q313 -899 412 -899Q484 -899 551 -882Q619 -865 672 -829Q726 -794 757 -736Q789 -678 789 -598L789 0L563 0L563 -123L555 -123Q534 -82 498 -50Q462 -19 412 -1Q361 17 296 17ZM363 -150Q419 -150 462 -172Q504 -195 528 -233Q552 -271 552 -318L552 -414Q542 -406 520 -400Q499 -393 473 -388Q446 -384 421 -380Q396 -376 376 -373Q332 -367 299 -353Q265 -338 247 -315Q229 -292 229 -255Q229 -221 246 -197Q264 -174 294 -162Q324 -150 363 -150Z","l":"M238 -1184L238 0L0 0L0 -1184L238 -1184Z","n":"M238 -514L238 0L0 0L0 -888L225 -888L229 -666L214 -666Q249 -778 321 -838Q392 -899 504 -899Q597 -899 665 -859Q734 -819 772 -744Q809 -669 809 -565L809 0L571 0L571 -524Q571 -606 529 -653Q486 -700 411 -700Q361 -700 321 -678Q282 -656 260 -615Q238 -574 238 -514Z","o":"M435 17Q301 17 203 -40Q106 -98 53 -201Q0 -303 0 -440Q0 -578 53 -681Q106 -784 203 -842Q301 -899 435 -899Q569 -899 666 -842Q763 -784 816 -681Q869 -578 869 -440Q869 -303 816 -201Q763 -98 666 -40Q569 17 435 17ZM435 -170Q498 -170 541 -205Q584 -241 605 -302Q627 -364 627 -441Q627 -520 605 -581Q584 -642 541 -677Q498 -712 435 -712Q371 -712 328 -677Q286 -642 265 -581Q243 -520 243 -441Q243 -364 265 -302Q286 -241 328 -205Q371 -170 435 -170Z","r":"M0 0L0 -888L230 -888L230 -733L240 -733Q265 -816 322 -858Q380 -900 454 -900Q473 -900 494 -898Q516 -896 531 -892L531 -679Q516 -685 485 -688Q455 -691 428 -691Q374 -691 330 -668Q287 -644 263 -603Q238 -561 238 -505L238 0L0 0Z","s":"M392 17Q285 17 203 -13Q120 -44 68 -102Q15 -160 0 -243L222 -281Q239 -219 283 -188Q326 -157 400 -157Q468 -157 507 -183Q547 -209 547 -249Q547 -284 518 -306Q490 -328 432 -340L279 -372Q150 -398 87 -461Q23 -524 23 -624Q23 -709 70 -771Q117 -833 200 -866Q284 -899 396 -899Q501 -899 578 -870Q655 -841 703 -788Q751 -735 767 -663L555 -625Q542 -670 503 -699Q465 -728 400 -728Q341 -728 301 -704Q261 -679 261 -638Q261 -605 287 -581Q313 -558 376 -546L535 -514Q664 -488 727 -429Q790 -369 790 -274Q790 -187 739 -121Q688 -56 599 -19Q509 17 392 17Z","t":"M527 -888L527 -706L0 -706L0 -888L527 -888ZM122 -1099L361 -1099L361 -260Q361 -218 379 -197Q398 -177 442 -177Q455 -177 480 -181Q504 -184 517 -187L551 -9Q512 3 472 8Q433 13 397 13Q264 13 193 -52Q122 -118 122 -239L122 -1099Z"};
  const positions = [["L",-695.00,-619.69],["o",-611.69,-524.79],["s",-516.55,-437.58],["s",-429.82,-350.86],[" ",-349.30,-349.30],["i",-306.18,-279.97],["n",-265.30,-184.35],[" ",-178.57,-178.57],["T",-138.48,-41.80],["r",-39.28,13.86],["a",15.59,94.47],["n",110.41,191.36],["s",203.33,282.30],["l",294.03,317.86],["a",328.96,407.84],["t",415.21,470.34],["i",477.78,504.00],["o",514.93,601.84],["n",614.05,695.00]];
  const text = node('g', art, {stroke:'currentColor','stroke-width':12,'stroke-linejoin':'round'});
  const pieces = positions.map(([c], n) => {
    if (n === 16) return node('path', text, {d:'M0 -888.6H250.3V0H0Z M0 -1274H250.3V-1023.7H0Z',stroke:'none'});
    if (glyphs[c]) return node('path', text, {d:glyphs[c]});
  });
  // Register the pen drawing to the same coordinates as the Signature banner.
  const banner = node('g', logo, {transform:'scale(1.05) translate(-1280 -717)'});
  const equals = node('path', banner, {d:'M615 691H736.5V718H615ZM615 733.75H702.75V760.75H615Z'});
  const pen = node('g', banner, {fill:'none',stroke:'currentColor','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'});
  // Slightly heavier lettering keeps the signature legible at sidebar size.
  const hand = node('g', pen, {transform:'translate(1687 795) scale(.7)','stroke-width':9.8});
  function stroke(parent,d,length,from,to) {
    const line=node('path',parent,{d,'stroke-dasharray':length});
    return {line,length,from,to};
  }
  const strokes = [
    stroke(pen,'M716 751 C760 737.5 752 632 900 606 C1019 585 990 542 942 564 C886 589 886 642 941 632 C1015 619 1090 588 1123.5 655.5',708,3.83,4.52),
    stroke(hand,'M33 4 C27 19 16 39 7 64 C3 75 3 81 12 77 C25 72 42 45 33 43 C24 41 10 57 6 71',173,4.46,4.60),
    stroke(hand,'M49 45 C44 76 51 82 73 49 L37 113',133,4.60,4.71),
    stroke(hand,'M139 2 Q122 36 105 85',90,4.75,4.82),
    stroke(hand,'M178 1 Q161 39 148 81',86,4.82,4.89),
    stroke(hand,'M102 58 Q129 47 170 42',71,4.89,4.95),
    stroke(hand,'M202 36 C191 22 165 66 178 67 Q191 65 205 37 C201 48 190 76 216 53 L232 34 L220 63 Q266 9 251 48 C246 67 270 55 295 46 Q337 31 362 28',382,4.95,5.28)
  ];
  const norm = (t,a,b) => Math.min(1,Math.max(0,(t-a)/(b-a)));
  const ease = (t,a,b) => {const v=norm(t,a,b);return v*v*v*(10+v*(-15+6*v));};
  const soft = (t,a,b) => {const v=norm(t,a,b);return v*v*(3-2*v);};
  const mix = (a,b,t) => a+(b-a)*t;
  const curve = (v,a,b,c,d) => {
    const u=1-v;return a*u*u*u+3*b*v*u*u+3*c*u*v*v+d*v*v*v;
  };
  let launchScale=1.135;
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
    // Unfold LiT directly into the banner's wordmark without a crossfade.
    const fit=e(2.93,3.79);
    art.setAttribute('transform','translate('+(94.5*fit)+' '+(49.35*fit)+') scale('+mix(launchScale,1.05*.827,fit)+')');
    text.setAttribute('visibility',intro?'hidden':'visible');
    const reveal=s(3.53,3.88);
    equals.setAttribute('opacity',reveal);
    equals.setAttribute('transform','translate('+(32*(1-reveal))+' 0)');
    for(const {line,length,from,to} of strokes) {
      const progress=s(from,to);
      line.setAttribute('visibility',progress>0?'visible':'hidden');
      line.setAttribute('stroke-dashoffset',length*(1-progress));
    }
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

  // The home exhibit uses the same SVG and pen strokes as the navigation.
  if (exhibit) {
    draw(.575);
    exhibit.replaceChildren(logo);
    loadMotion().then(({ initHome }) => initHome(draw, fx));
    return;
  }

  // A new tab gets a single play when the title actually comes into view.
  // Keep the native home anchor and leave the site name usable without scripts.
  const finalTime=5.3;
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
    fx.stop();
    draw(finalTime);
  }
  function play() {
    if(frame!==null || motion.matches)return;
    if(observer){
      observer.disconnect();
      observer=null;
      try {sessionStorage.setItem(storageKey,'1');} catch {}
    }
    // Fit the highest point of the tile's arc inside the navigation row.
    launchScale=Math.min(1.135,1.71*link.clientHeight/Math.max(1,logo.getBoundingClientRect().width));
    draw(0);
    fx.start("lit-pen-header");
    function tick(now) {
      const t=fx.seconds(now);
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
