{
const $ = q => document.querySelector(q);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const WHITE = '#ffffff';
const DAY = { INK: '#414535', ASH: '#96bbbb', SHADE: '#6f9999', page: '#ffffff', sun: '#414535', stamp: '#ffffff', face: '#f2e3bc' };
const NIGHT = { INK: '#201522', ASH: '#7e6e87', SHADE: '#514565', page: '#201522', sun: '#d7a895', stamp: '#362b45', face: '#d7a895' };
const dark = () => document.documentElement.dataset.theme === 'dark';
let INK, ASH, SHADE;                                           // what the pictures are drawn with
const mix = () => { ({ INK, ASH, SHADE } = dark() ? NIGHT : DAY); };
mix();

/* ---------- Content: change the words and projects here ---------- */
const PROJECTS = [
  { name: 'RagebaitClock', line: 'An alarm that actually wakes you up.', slug: 'ragebaitclock', role: 'Solo iOS developer', when: 'September 2026 to present',
    rows: [
      ['Why I built it', 'I used to set at least ten alarms every day. I wanted one I could trust, so I could sleep in peace.'],
      ['What it does', 'Snoozing is muscle memory. Puzzles aren’t. In Crazy Mode, the alarm won’t stop until you win one of seven <span style="white-space:nowrap">mini-games.</span>'],
      ['My part', 'Everything: the idea, the design, the code and App Store review. First commit to approval happened within six weeks.'],
      ['The hard part', 'Beta testers found a loophole: force-quit the app. So I closed it. Now it saves your game and rings again every minute, for up to an hour, until you win.'],
      ['A small detail', 'One game is a maze you tilt your phone to escape. Every maze is random, so a breadth-first search checks that each one has a way out.'],
      ['What I’d do differently', 'Build the prototype first, then polish the UI. I did it the other way around.'],
    ], built: 'Swift, SwiftUI, AlarmKit, ActivityKit, WidgetKit and Core Motion. No third-party packages.', shots: [
      ['crazy', 'Crazy Mode', 'Force-quit it. Still ringing.'],
      ['stop', 'Spot the STOP', 'One real STOP. Fourteen fakes.'],
      ['color', 'Color Trap', 'Don’t read it. See it.'],
      ['maze', 'Tilt Maze', 'Tilt your way out to wake up.'],
      ['math', 'Math Rush', 'Do math before coffee.'],
      ['type', 'Type the Sentence', 'Every word. Every capital.'],
      ['memory', 'Memory Grid', 'Remember it. Then prove it.'],
      ['nine', '1 to 9, Three Times', 'Easy on 6 a.m. eyes.'],
      ['alarms', 'Your alarms', 'Crazy alarms wear a bolt.'],
      ['world', 'World Clock', 'A complete clock app.'],
    ], links: [['App Store', 'https://apps.apple.com/us/app/ragebaitclock-wake-up-alarm/id6815958242']] },
  { name: 'Dhandha', line: 'Dhandha means business. It tests ideas on real visitors.', slug: 'dhandha', role: 'Solo full-stack developer', when: 'June 2026 to present',
    rows: [
      ['Why I built it', 'So no idea stays stuck in my head and becomes a regret.'],
      ['What it does', 'I put a business idea on a landing page and let real visitors respond. The API checks and stores what they say.'],
      ['My part', 'All of it, front end to deployment.'],
      ['The hard part', 'The server saw every visitor as the same person, so they all shared one rate limit. I traced the forwarded IP headers through three proxy layers and fixed the trusted proxy setting.'],
      ['A small detail', 'A health check tests the database connection too, every five minutes.'],
      ['What I learned', 'Some ideas feel world-changing until you let them out.'],
    ], built: 'Node.js, Express, MongoDB Atlas, JavaScript and Render.', links: [['Visit site', 'https://daicikd.github.io/Dhandha/']] },
  { name: 'AlliTutor', line: 'Matches SFSU students with peer tutors.', slug: 'allitutor', role: 'Front-end lead, team of seven', when: 'August to December 2026',
    rows: [
      ['What it does', 'Students find a peer tutor by course and by instructor.'],
      ['Why I led the front end', 'I hate it when something isn’t visually pleasing. So I led the front end.'],
      ['My part', 'I redesigned the interface in Figma, then built it with EJS and Bootstrap.'],
      ['What changed', 'Our professor said it didn’t feel real. How can students trust a tutor they can’t see? So I put the tutors’ faces on the home page, reordered the sections and refined the buttons.'],
      ['Shipping it', 'I worked with the back-end lead to deploy it on AWS EC2, behind NGINX with HTTPS.'],
      ['What I learned', 'I already knew each part on its own. AlliTutor is where I connected them and saw what full stack really means.'],
    ], built: 'Node.js, Express, EJS, Bootstrap, MySQL, AWS EC2 and NGINX.', views: [
      ['at-before', 'Before', 'The first version explained the idea, but it didn’t show a single tutor.', 1438, 1451],
      ['at-after', 'After', 'The redesign puts tutors, prices, ratings and open times on the home page.', 1600, 2636],
    ], links: [] },
];


/* ---------- Canvas helper: sharp on every screen ---------- */
function fit(c) {
  const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d');
  c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
  return [g, w, h];
}

/* ---------- The ball: drawn in squares, like the lettering ---------- */
const hero = $('#top'), title = $('#name'), ball = $('#ball');
// The second i has no dot of its own (ı): the ball is the dot
title.innerHTML = [...'Daivık'].map(l => `<span aria-hidden="true">${l}</span>`).join('');
const letters = [...title.children].map(el => ({ el, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0 }));
let B = { x: 0, y: 0, vx: 0, vy: 0, a: -20 }, hold = null, frame = 0, pen;

function paintBall(g, ox, oy, s, angle) {                      // s is the size of one square
  const N = 21, r = angle * Math.PI / 180, cos = Math.cos(r), sin = Math.sin(r);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = i - 10, y = j - 10;
    if (x * x + y * y > 108) continue;
    const u = x * cos + y * sin, v = -x * sin + y * cos;      // position on the turning ball
    const seam = u - 2.5 + v * v * .035, line = Math.abs(Math.abs(seam) - .1) < .55;
    const stitch = Math.abs(Math.abs(seam) - 2.6) < .55 && Math.abs(Math.round(v)) % 2 === 0;
    g.fillStyle = line || stitch ? INK : x + y > 7 ? SHADE : ASH;
    g.fillRect(ox + i * s, oy + j * s, s * .84, s * .84);
  }
}
function drawBall() { const [g, w] = pen; g.clearRect(0, 0, w, w); paintBall(g, 0, 0, w / 21, B.a); }
function drawStamp() {                                         // the same ball on a stamp with notched edges
  const [g, w] = fit($('#stamp')), s = w / 25, R = 29;
  for (let y = 0; y < R; y++) for (let x = 0; x < 25; x++) {
    const edge = x === 0 || y === 0 || x === 24 || y === R - 1;
    if (edge && (x + y) % 2) continue;
    g.fillStyle = (dark() ? NIGHT : DAY).stamp; g.fillRect(x * s, y * s, s + .3, s + .3);
  }
  paintBall(g, 3.6 * s, 5.6 * s, s * .85, -20);
}
const put = () => { ball.style.transform = `translate(${B.x}px,${B.y}px)`; drawBall(); };
function rest() {                                             // sit on top of the name
  pen = fit(ball.firstChild);
  const i = letters[4].el, size = ball.offsetWidth;            // sit just above the second i
  const em = parseFloat(getComputedStyle(title).fontSize);
  B = { x: title.offsetLeft + i.offsetLeft + em * .25 - size / 2, y: Math.max(4, title.offsetTop + em * .215 - size), vx: 0, vy: 0, a: -20 };
  put();
}
function tick() {
  const w = hero.clientWidth - ball.offsetWidth, h = hero.clientHeight - ball.offsetHeight, R = ball.offsetWidth / 2;
  if (!hold) {
    B.x += B.vx; B.y += B.vy; B.a += B.vx * .9; B.vx *= .985; B.vy *= .985;
    if (B.x < 0 || B.x > w) { B.vx *= -.85; B.x = Math.max(0, Math.min(w, B.x)); }
    if (B.y < 0 || B.y > h) { B.vy *= -.85; B.y = Math.max(0, Math.min(h, B.y)); }
  }
  const speed = Math.hypot(B.vx, B.vy);
  let busy = hold || speed > .08;
  for (const l of letters) {
    const dx = Math.abs(B.x + R - title.offsetLeft - l.el.offsetLeft - l.el.offsetWidth / 2);
    const dy = Math.abs(B.y + R - title.offsetTop - l.el.offsetTop - l.el.offsetHeight / 2);
    if (!still.matches && speed > .6 && dx < l.el.offsetWidth / 2 + R * .5 && dy < l.el.offsetHeight * .4 + R * .5) { l.vx += B.vx * .12; l.vy += B.vy * .12; l.va += B.vx * .07; }
    l.vx = (l.vx - l.x * .06) * .86; l.vy = (l.vy - l.y * .06) * .86; l.va = (l.va - l.a * .06) * .88;  // spring home
    l.x += l.vx; l.y += l.vy; l.a += l.va;
    const moving = Math.abs(l.x) + Math.abs(l.y) + Math.abs(l.a) + Math.abs(l.vx) + Math.abs(l.vy) > .1;
    if (moving) busy = true;
    l.el.style.transform = moving ? `translate(${l.x}px,${l.y}px) rotate(${l.a}deg)` : '';
  }
  put();
  frame = busy ? requestAnimationFrame(tick) : 0;
}
const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
const kick = () => { if (still.matches) return; B.vx = (B.x > hero.clientWidth / 2 ? -1 : 1) * (16 + Math.random() * 8); B.vy = 7 + Math.random() * 7; wake(); };
ball.onpointerdown = e => { hold = { dx: e.clientX - B.x, dy: e.clientY - B.y, x: e.clientX, y: e.clientY, t: e.timeStamp, m: 0 }; B.vx = B.vy = 0; ball.setPointerCapture(e.pointerId); wake(); };
ball.onpointermove = e => {
  if (!hold) return;
  const dt = Math.max(8, e.timeStamp - hold.t), mx = e.clientX - hold.x, my = e.clientY - hold.y;
  B.vx = B.vx * .4 + mx / dt * 9.6; B.vy = B.vy * .4 + my / dt * 9.6; hold.m += Math.abs(mx) + Math.abs(my);
  hold.x = e.clientX; hold.y = e.clientY; hold.t = e.timeStamp;
  B.x = e.clientX - hold.dx; B.y = e.clientY - hold.dy;
};
ball.onpointerup = e => { if (!hold) return; const m = hold.m, late = e.timeStamp - hold.t > 90; hold = null; if (m < 6) kick(); else if (late) B.vx = B.vy = 0; };
ball.onpointercancel = () => { hold = null; };
ball.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kick(); } };

// Scroll away and the ball goes home, so the name is whole again when you come back
const home = new IntersectionObserver(([e]) => { if (!e.isIntersecting && !hold) { B.vx = B.vy = 0; rest(); } });
home.observe(hero);

/* ---------- The deck ---------- */
const deck = $('#deck');
deck.innerHTML = PROJECTS.map((p, k) => `<article class="card" data-k="${k}"><canvas aria-hidden="true"></canvas><button class="bar" data-m><span class="who"><b></b><span></span></span><b>Open</b></button></article>`).join('');
const cards = [...deck.children];
cards.forEach((c, k) => {
  const bar = c.querySelector('.bar'), who = bar.querySelector('.who');
  who.children[0].textContent = PROJECTS[k].name; who.children[1].textContent = PROJECTS[k].line;
  bar.onclick = e => { if (!e.detail) visit(PROJECTS[k].slug); };   // keyboard; the deck handles mouse and touch, so dragging works from here too
});
/* Pictures: each function says what one square is. x and y count squares from the middle. */
const near = (x, y, ax, ay, bx, by) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); };
const ART = [
  (x, y) => {                                                  // alarm clock, showing the visitor's own time
    const d = new Date(), m = d.getMinutes() / 60 * 2 * Math.PI, h = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * 2 * Math.PI, r = Math.hypot(x, y - 1);
    if (r <= 8.3) {
      if (r > 6.9) return INK;
      if (near(x, y - 1, 0, 0, Math.sin(h) * 3.4, -Math.cos(h) * 3.4) < .55) return ASH;   // hour hand, on top so it never hides
      return near(x, y - 1, 0, 0, Math.sin(m) * 5.4, -Math.cos(m) * 5.4) < .55 ? INK : WHITE;
    }
    if (Math.hypot(Math.abs(x) - 6, y + 7) < 2.7 || (x === 0 && y < -6 && y > -10) || (Math.abs(x) === 6 && y === 9) || (Math.abs(x) === 7 && y === 10)) return INK;
    return Math.abs(x) > 10 && Math.abs(x) < 16 && [-8, -4, 0].includes(y) && (Math.abs(x) + y) % 2 === 0 ? INK : null;
  },
  (x, y) => {                                                  // light bulb with a tick: an idea that passed
    const r = Math.hypot(x, y + 2);
    if (r <= 7.4) return r > 6.1 || near(x, y, -3, -2, -1, 0) < .6 || near(x, y, -1, 0, 3, -4) < .6 ? INK : WHITE;
    if (Math.abs(x) <= 3 && y >= 5 && y <= 9) return y % 2 ? INK : ASH;
    return null;
  },
  (x, y) => {                                                  // two people talking
    const a = x >= -12 && x <= 3 && y >= -9 && y <= -1, b = x >= -3 && x <= 12 && y >= 1 && y <= 8;
    if (a) return y === -5 && [-8, -4, 0].includes(x) ? WHITE : INK;
    if ((y === 0 && (x === -10 || x === -9)) || (y === 1 && x === -10)) return INK;
    if (b) return x === -3 || x === 12 || y === 1 || y === 8 || (y === 4 && x > 0 && x < 10) || (y === 6 && x > 0 && x < 7) ? INK : WHITE;
    return (y === 9 && (x === 9 || x === 10)) || (y === 10 && x === 10) ? INK : null;
  },
];
function paintArt(c, k) {
  const [g, w, h] = fit(c), n = Math.min(h / 24, w / 34), cx = Math.ceil(w / n / 2), cy = Math.ceil(h / n / 2);
  for (let j = 0; j <= 2 * cy; j++) for (let i = 0; i <= 2 * cx; i++) {
    const q = ART[k](i - cx, j - cy), s = n * (q ? .88 : .2);
    g.fillStyle = q || ASH; g.fillRect((w / 2) + (i - cx) * n - s / 2, h / 2 + (j - cy) * n - s / 2, s, s);
  }
}
let current = -1;                                              // the project page that is open
const drawPage = () => { if (current >= 0 && $('#art').clientWidth) { paintArt($('#art'), current); paintArt($('#nart'), (current + 1) % PROJECTS.length); } };
const drawCards = () => { cards.forEach((c, k) => paintArt(c.querySelector('canvas'), k)); drawPage(); };

/* One deck, used for projects on the home page and for screens on the project pages */
const AWAY = 'translateX(-110vw) rotate(-14deg)', wait = ms => still.matches ? 0 : ms;
function makeDeck(box, prev, next, keys, tap) {
  const cards = [...box.children];
  let order = cards.map((_, k) => k), drag = null, flying = false, queued = 0;   // queued remembers one press made while a card is moving
  const lay = () => order.forEach((k, p) => { const d = Math.min(p, 2); cards[k].style.zIndex = 50 - p; cards[k].style.transform = `translateY(${d * 22}px) scale(${1 - d * .04})`; cards[k].inert = p > 0; });
  const landed = () => { flying = false; const d = queued; queued = 0; if (d) step(d); };
  const toBack = () => { order.push(order.shift()); lay(); landed(); };
  function step(d) {
    if (flying) { queued = d; return; }
    flying = true;
    if (d > 0) { cards[order[0]].style.transform = AWAY; setTimeout(toBack, wait(230)); return; }   // top card goes left, then slides in at the back
    const c = cards[order[order.length - 1]];                  // back card slides out left, then lands on top
    c.style.transition = 'transform 230ms cubic-bezier(.3, .15, .7, .6)'; c.style.transform = AWAY;
    setTimeout(() => { order.unshift(order.pop()); c.style.transition = ''; lay(); setTimeout(landed, wait(230)); }, wait(230));
  }
  next.onclick = () => step(1); prev.onclick = () => step(-1);
  keys.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } };
  box.onpointerdown = e => { const c = e.target.closest('.card'); if (!c || flying || e.target.closest('button:not(.bar)')) return; drag = { c, x: e.clientX, d: 0 }; c.setPointerCapture(e.pointerId); c.style.transition = 'none'; };
  box.onpointermove = e => { if (!drag) return; drag.d = e.clientX - drag.x; drag.c.style.transform = `translateX(${drag.d}px) rotate(${drag.d / 40}deg)`; };
  box.onpointerup = box.onpointercancel = e => {
    if (!drag) return; const { c } = drag, d = e.type === 'pointerup' ? drag.d : 7; drag = null; c.style.transition = '';
    if (tap && Math.abs(d) < 6) { lay(); return tap(order[0]); }
    if (Math.abs(d) < 80) return lay();
    flying = true; c.style.transform = `translateX(${Math.sign(d) * 110}vw) rotate(${Math.sign(d) * 14}deg)`; setTimeout(toBack, wait(230));
  };
  lay();
}
makeDeck(deck, $('#prev'), $('#next'), $('#work'), k => visit(PROJECTS[k].slug));   // a tap anywhere on a card opens it

/* ---------- The portrait: squares that open onto the real photo when pressed ---------- */
const FACE = [   // one digit per square: 9 is the brightest, a space is empty
  '                  33533                              ',
  '                2211211001                           ',
  '             3211113321000001                        ',
  '            2223222000010110102                      ',
  '           322245622322221221211                     ',
  '           212221134332322200021                     ',
  '          122231224310023210110003                   ',
  '        31211221233100000211000000                   ',
  '        1233320221111120000000000003                 ',
  '       112012222343221221100000000003                ',
  '       110004513335556666432100000000                ',
  '      11111571346888888777654211100000               ',
  '     211015853589999888888776322200000               ',
  '     1111388758998988988888765332100001              ',
  '     11126888899999999888887764432011012             ',
  '    221248889999999999999887766643100101             ',
  '    011578989999999899999877766664211101             ',
  '    112689999999999779999987777654321100             ',
  '    0026899999999998999999987777543212002            ',
  '    1037898668889999999999977777543112003            ',
  '    014896122112599999653111223654421100             ',
  '    017930254300468987531001110034430000             ',
  '    027734444444578988664467774103441000             ',
  '    059723455421114632100121100001352000             ',
  '    069077654312758800023455456410032001             ',
  '     46298664206571860232620114575001002             ',
  '     14499986543652990453652311455330002             ',
  '     0539999876774499239666654456465310              ',
  '    82629999888880999309866666777354111              ',
  '   898509999889933999506778777876342004              ',
  '   9995429998995089994103899877643320257             ',
  '   99968634432118999855102777630233213356            ',
  '   89968999999999899857605543334533322236            ',
  '   69957899999987899513439999865433222426            ',
  '    995789999887646861013589976544322044             ',
  '    995788987655566664322146985543332056             ',
  '    797789976567899877654225785543225465             ',
  '     9878987665666774544445357554323544              ',
  '     996888764546776662224666645422365               ',
  '       687987888889976543578744542146                ',
  '       5878878997667654457777455422                  ',
  '        88887889995245776556655432                   ',
  '        79896789998767885445565422                   ',
  '        47887778778876654443544322                   ',
  '         67776678998754333334433323                  ',
  '          66756798898532112434433226                 ',
  '          466446776764321234542233039                ',
  '          5655512322421013433223430397               ',
  '           945545223111333343344430399               ',
  '           9866655554433433334554309999              ',
  '           99776666555455444566542499999             ',
  '          799867887666665555676542999999             ',
  '          9998788998877766677765469999999            ',
  '         8948977999988876788876549999999995          ',
  '         992798789988887789987657999999999996        ',
  '       7998138888997888789988765999999999999996      ',
  '     8999970188888889888899887689999999999999999     ',
  '   99999996028888999998889998779999999999999999998   ',
  ' 79999999950488889999999899888999999999999999999999  ',
  '99999999994069887999999988998899999999999999999999999',
];
const me = $('#me'), mePic = new Image(), COLS = FACE[0].length;
let open = 0, goal = 0, opening = 0;                          // open: 0 is squares, 1 is the photo
// Squares open from the shoulders up, a little out of step with each other
const turnAt = (x, y) => { const r = Math.sin((x + y * COLS) * 127.1) * 43758.5; return (1 - y / FACE.length) * .48 + (r - Math.floor(r)) * .22; };
function drawMe() {
  const [g, w, h] = fit(me.firstChild), q = w / COLS, ready = mePic.complete && mePic.naturalWidth, hole = new Path2D();
  g.imageSmoothingQuality = 'high';
  if (open === 1 && ready) return g.drawImage(mePic, 0, 0, w, h);
  g.fillStyle = (dark() ? NIGHT : DAY).face;
  FACE.forEach((row, y) => [...row].forEach((v, x) => {
    const cx = (x + .5) * q, cy = (y + .5) * q, p = ready ? Math.max(0, Math.min(1, (open - turnAt(x, y)) / .3)) : 0;
    if (p < 1 && v !== ' ') { const s = q * (.24 + .62 * v / 9) * (1 - p); g.fillRect(cx - s / 2, cy - s / 2, s, s); }   // brighter means bigger
    if (p) { const s = q * p + (p === 1 ? .5 : 0); hole.rect(cx - s / 2, cy - s / 2, s, s); }
  }));
  if (open && ready) { g.save(); g.clip(hole); g.drawImage(mePic, 0, 0, w, h); g.restore(); }
}
mePic.onload = drawMe;
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { mePic.src = 'img/me.webp'; o.disconnect(); } }, { rootMargin: '600px' }).observe(me);   // fetched only when someone gets close
me.onclick = () => {
  goal = goal ? 0 : 1; me.setAttribute('aria-pressed', !!goal); queueRule(); cancelAnimationFrame(opening);
  if (still.matches) { open = goal; return drawMe(); }
  const from = open, t0 = performance.now();
  const step = t => { const p = Math.max(0, Math.min(1, (t - t0) / 538)); open = p === 1 ? goal : from + (goal - from) * p; drawMe(); if (p < 1) opening = requestAnimationFrame(step); };
  opening = requestAnimationFrame(step);
};

/* ---------- Project and resume pages ---------- */
const page = $('#case'), cv = $('#cv');
const rows = r => r.map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('');
function fill(k) {
  const p = PROJECTS[k], n = (k + 1) % PROJECTS.length; current = k;
  $('#ct').textContent = p.name; $('#cs').textContent = p.line; $('#nt').textContent = PROJECTS[n].name; $('#nl').textContent = PROJECTS[n].line; $('#no').onclick = () => visit(PROJECTS[n].slug);
  $('#cl').innerHTML = p.links.map(l => `<a class="btn" href="${l[1]}" target="_blank" rel="noopener" data-m>${l[0]}</a>`).join(''); $('#cl').hidden = !p.links.length;
  $('#facts').innerHTML = rows([['My role', p.role], ['When', p.when], ['Built with', p.built]]); $('#qs').innerHTML = rows(p.rows);
  $('#look').hidden = !p.shots && !p.views; $('#arrows').hidden = !p.shots; $('#look').onkeydown = null;
  $('#lt').textContent = p.shots ? 'Screens' : 'Before and after';
  const box = $('#sheets'); box.className = p.shots ? 'deck' : 'pair'; box.innerHTML = '';
  if (p.shots) {
    box.innerHTML = p.shots.map((s, i) => `<article class="card sheet"><div class="say"><h3>${s[1]}</h3><p>${s[2]}</p><small>${i + 1} of ${p.shots.length}</small></div><div class="pic phone"><img src="img/rc-${s[0]}.webp" width="560" height="1043" draggable="false" alt="${p.name} screen: ${s[1]}"></div></article>`).join('');
    makeDeck(box, $('#back'), $('#on'), $('#look'));
  } else if (p.views) {
    box.innerHTML = p.views.map(v => `<figure><div class="shot"><img src="img/${v[0]}.webp" width="${v[3]}" height="${v[4]}" alt="${p.name} home page, ${v[1].toLowerCase()} the redesign"></div><figcaption><h3>${v[1]}</h3><p>${v[2]}</p><button class="btn" aria-expanded="false" aria-label="Enlarge ${v[1]}" data-m>Enlarge</button></figcaption></figure>`).join('');
    [...box.children].forEach((f, i) => { const b = f.querySelector('button'); b.onclick = () => {
      const on = f.classList.toggle('big'); b.textContent = on ? 'Side by side' : 'Enlarge'; b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Back to side by side' : `Enlarge ${p.views[i][1]}`);
      f.scrollIntoView({ block: 'start', behavior: 'instant' });
    }; });
  }
}
/* Every page has its own address, so Back works and a project can be sent as a link */
const tools = [$('#rule'), $('#size')];
const isOpen = () => document.querySelector('dialog[open]');
function openPage(d) {
  const from = isOpen();
  d.classList.remove('leaving');
  if (from === d) { d.style.animation = 'none'; d.offsetWidth; d.style.animation = ''; }   // same page, new project: arrive again
  else { if (from) from.close(); d.showModal(); }
  d.append(...tools); drawSwitch(); d.scrollTop = 0; d.focus(); document.documentElement.classList.add('paged');
}
function closePage() {
  const d = isOpen(); if (!d) return;
  d.classList.add('leaving'); document.documentElement.classList.remove('paged');
  setTimeout(() => { if (!d.classList.contains('leaving')) return; d.classList.remove('leaving'); d.close(); document.body.append(...tools); drawSwitch(); current = -1; }, wait(220));
}
function show(slug) {
  const k = PROJECTS.findIndex(p => p.slug === slug);
  if (k >= 0) { fill(k); openPage(page); drawPage(); }
  else if (slug === 'resume') { openPage(cv); }
  else closePage();
}
const address = (slug, how) => { try { history[how](null, '', '#' + slug); } catch { /* the page still works without an address */ } };
const visit = slug => { address(slug, 'pushState'); show(slug); };
addEventListener('popstate', () => show(location.hash.slice(1)));
document.querySelectorAll('dialog').forEach(d => {
  const leave = to => { address(to, 'pushState'); closePage(); $('#' + to)?.scrollIntoView({ behavior: 'instant' }); };
  d.querySelector('.shut').onclick = () => leave(d === cv ? 'top' : 'work');
  d.addEventListener('cancel', e => { e.preventDefault(); leave(d === cv ? 'top' : 'work'); });
  d.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); leave(a.getAttribute('href').slice(1)); } });
  d.addEventListener('scroll', () => queueRule(), { passive: true });
});
$('#cvb').onclick = () => visit('resume');

$('#top-stamp').onclick = () => scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' });

/* ---------- Day and night ---------- */
const modes = [...document.querySelectorAll('.mode')];
let sky = dark() ? 1 : 0, turning = 0, change = null, keyDark = dark(), flip;           // sky: 0 is noon, 1 is midnight
const drawSwitch = () => modes.forEach(m => { if (m.offsetWidth) drawSky(m.firstChild); });
function drawSky(c) {                                           // 11 by 11 squares, each growing or shrinking on its own
  const [g] = fit(c), s = 2.5, clamp = v => Math.max(0, Math.min(1, v)), go = (from, to) => from + (to - from) * sky;
  g.clearRect(0, 0, 28, 28); g.fillStyle = (keyDark ? NIGHT : DAY).sun;
  const dot = (x, y, k) => { if (k > .08) { const w = 2.1 * k; g.fillRect(.25 + x * s + (s - w) / 2, .25 + y * s + (s - w) / 2, w, w); } };
  for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) {
    const x = i - 5, y = j - 5, d = Math.hypot(x, y), ray = (d === 5 && !(x * y)) || (Math.abs(x) === 4 && Math.abs(y) === 4) || 0;
    const body = clamp((go(2.6, 5) - d) * 2 + .5), bite = clamp((go(0, 3.9) - Math.hypot(x - go(9, 2.4), y + go(9, 1.9))) * 2 + .5);
    dot(i, j, Math.max(body * (1 - bite), ray * clamp(1 - sky * 2.4)));
  }
}
function turn() {                                                // slide the sun across at the cards' pace
  const from = sky, to = dark() ? 1 : 0, t0 = performance.now(); cancelAnimationFrame(turning);
  if (still.matches) { sky = to; return drawSwitch(); }
  const step = t => { const p = Math.max(0, Math.min(1, (t - t0) / 700)); sky = from + (to - from) * (p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2); drawSwitch(); if (p < 1) turning = requestAnimationFrame(step); };
  turning = requestAnimationFrame(step);
}
const setKey = () => { keyDark = dark(); modes.forEach(m => { m.dataset.key = keyDark ? 'dark' : 'light'; }); drawSwitch(); };
setKey();
function paint(theme) {
  document.documentElement.dataset.theme = theme; mix(); drawBall(); drawCards(); drawStamp(); drawMe();
  modes.forEach(m => m.setAttribute('aria-checked', theme === 'dark'));
  $('meta[name="theme-color"]').content = (dark() ? NIGHT : DAY).page;
}
function setTheme(theme) {
  const root = document.documentElement, button = (isOpen() || document).querySelector('.mode');
  change?.skipTransition(); clearTimeout(flip);
  if (!document.startViewTransition || still.matches) { paint(theme); setKey(); return turn(); }
  root.classList.remove('to-dark', 'to-light'); root.classList.add('to-' + theme);
  if (button) button.style.viewTransitionName = 'mode';
  const mine = change = document.startViewTransition(() => { paint(theme); turn(); flip = setTimeout(setKey, theme === 'dark' ? 250 : 660); });
  mine.ready.catch(() => {});
  mine.finished.finally(() => { if (change !== mine) return; change = null; queueRule(); root.classList.remove('to-dark', 'to-light'); modes.forEach(m => { m.style.viewTransitionName = ''; }); });
}
modes.forEach(m => { m.onclick = () => { const t = dark() ? 'light' : 'dark'; try { localStorage.setItem('theme', t); } catch { /* it just won't be remembered */ } setTheme(t); }; });
// Until someone chooses, follow their device
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { let chosen; try { chosen = localStorage.getItem('theme'); } catch {} if (!chosen) setTheme(e.matches ? 'dark' : 'light'); });

/* ---------- Messages ---------- */
let timer;
const say = m => { $('#say').textContent = m; $('#say').classList.add('show'); clearTimeout(timer); timer = setTimeout(() => $('#say').classList.remove('show'), 2200); };
$('#copy').onclick = async () => {
  try { await navigator.clipboard.writeText('daivikdomadiya04@gmail.com'); $('#copy').textContent = 'Copied'; setTimeout(() => { $('#copy').textContent = 'Copy email'; }, 2000); }
  catch { say('Couldn’t copy. Select the address instead.'); }
};

/* ---------- Rulers: follow the cursor, then snap and measure ---------- */
const root = document.documentElement, [v1, v2, h1, h2] = $('#rule').children;
let mouse = null;
// A pressed key moves a few pixels. Measure where it rests, so the lines sit exactly on its edges.
const restingBox = t => { const q = t.getBoundingClientRect(), m = new DOMMatrixReadOnly(getComputedStyle(t).transform), y = t.id === 'top-stamp' ? 0 : m.m42, edge = t.classList.contains('btn') ? 7 : 0; return { left: q.left, right: q.right, top: q.top - y, bottom: q.bottom - y + edge, width: q.width, height: q.height + edge }; };   // a button includes its blue edge
// While day turns to night the page can't be asked what is under the mouse, so check the switch by hand
const onSwitch = (x, y) => { const m = (isOpen() || document).querySelector('.mode'), q = m.getBoundingClientRect(); return x > q.left - 8 && x < q.right + 8 && y > q.top - 8 && y < q.bottom + 8 ? m : null; };
function rule() {
  if (!mouse) return;
  const { x, y } = mouse, t = change ? onSwitch(x, y) : document.elementFromPoint(x, y)?.closest('[data-m]'), r = t && restingBox(t);
  $('#rule').classList.toggle('snap', !!r); root.classList.toggle('measuring', !!r);
  const [l, rr, tp, b] = (r ? [r.left - 1, r.right, r.top - 1, r.bottom] : [x, x, y, y]).map(n => Math.round(n * devicePixelRatio) / devicePixelRatio);   // whole pixels, just outside the shape
  v1.style.transform = `translateX(${l}px)`; v2.style.transform = `translateX(${rr}px)`; h1.style.transform = `translateY(${tp}px)`; h2.style.transform = `translateY(${b}px)`;
  if (!r) return;
  const s = $('#size'), sun = t.classList.contains('mode');
  s.textContent = sun ? (dark() ? 'Light' : 'Dark') : t === me ? (goal ? 'Back to squares' : 'Press me') : `${Math.round(r.width)} × ${Math.round(r.height)}`;   // the switch and the portrait say what they do; everything else shows its size
  s.style.transform = t === me ? `translate(${r.right - s.offsetWidth}px,${r.top + 1}px)` : sun ? `translate(${r.right - s.offsetWidth}px,${r.bottom + 9}px)` : `translate(${Math.min(innerWidth - s.offsetWidth, r.right + 1)}px,${Math.max(0, r.top - s.offsetHeight)}px)`;
}
document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse = { x: e.clientX, y: e.clientY }; root.classList.add('ruling'); queueRule(); });
let ruling = false;
const queueRule = () => { if (!ruling) { ruling = true; requestAnimationFrame(() => { ruling = false; rule(); }); } };
document.addEventListener('scroll', queueRule, { passive: true });
const away = () => { mouse = null; root.classList.remove('ruling', 'measuring'); };
root.addEventListener('mouseleave', away); document.addEventListener('mouseleave', away); addEventListener('blur', away);
document.addEventListener('mouseout', e => { if (!e.relatedTarget) away(); });   // Safari needs this one

/* ---------- Keep the alarm clock on time ---------- */
const everyMinute = () => setTimeout(() => { drawCards(); everyMinute(); }, 60000 - Date.now() % 60000 + 50);
everyMinute();
document.addEventListener('visibilitychange', () => { if (!document.hidden) drawCards(); });   // catch up after a sleeping tab

/* ---------- Start ---------- */
const start = () => { if (!hold) rest(); drawCards(); drawStamp(); drawMe(); drawSwitch(); };
modes.forEach(m => m.setAttribute('aria-checked', dark())); $('meta[name="theme-color"]').content = (dark() ? NIGHT : DAY).page;
let width = 0; const sizes = new ResizeObserver(() => { if (hero.clientWidth !== width) { width = hero.clientWidth; start(); } }); sizes.observe(hero);
document.fonts?.ready.then(start);
show(location.hash.slice(1));
}
