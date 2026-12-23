const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);

// Creates one SVG shape and adds it inside a parent
function add(parent, tag, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const key in attrs) el.setAttribute(key, attrs[key]);
  $(parent).appendChild(el);
  return el;
}
const circle = (parent, cx, cy, r, extra) => add(parent, 'circle', { cx, cy, r, ...extra });

// Stars
for (let i = 0; i < 130; i++) {
  const star = circle('stars', rand(-300, 1970), rand(-400, 560), rand(1, 3), { fill: '#fff', class: 'light' });
  star.style.animationDelay = -rand(0, 3) + 's';
}

// Distant pine trees
for (let x = -500; x < 2200; x += rand(35, 90)) {
  const h = rand(80, 170), y = 760;
  add('pines', 'path', { d: `M${x} ${y - h}l${h / 4} ${h}h${-h / 2}z`, fill: '#18245c' });
}

// Fairy lights (rows) and ornaments on the tree
const bulb = (parent, x, y, r, colour) => {
  const b = circle(parent, x, y, r, { fill: colour, class: 'light' });
  b.style.animationDelay = -rand(0, 2) + 's';
};
[[440, 60], [530, 90], [630, 120], [730, 160]].forEach(([y, half]) => {
  for (let i = -half; i <= half; i += 24) bulb('decor', 200 + i, y + 20 * (1 - (i / half) ** 2), 5, '#ffe28a');
});
[[190,400],[230,455],[160,500],[255,540],[130,590],[215,580],[285,660],[100,700],[190,690],[310,740]]
  .forEach(([x, y], i) => circle('decor', x, y, 15, { fill: i % 3 ? '#d7263d' : '#ffb627', stroke: '#fff6', 'stroke-width': 3 }));

// Gift boxes: x, y, width, height, colour
function gift(parent, x, y, w, h, colour) {
  add(parent, 'rect', { x, y, width: w, height: h, rx: 5, fill: colour });
  add(parent, 'path', { d: `M${x + w / 2} ${y}v${h}M${x} ${y + h / 3}h${w}`, stroke: '#ffd34d', 'stroke-width': 10 });
  add(parent, 'path', { d: `M${x + w / 2} ${y}q-40-35-22-2zq40-35 22-2z`, fill: '#e3262f', stroke: '#e3262f', 'stroke-width': 5 });
}
gift('gifts', 0, 810, 80, 100, '#b3202e');
gift('gifts', 70, 770, 105, 110, '#2f7a3d');
gift('gifts', 180, 845, 75, 70, '#d7263d');
gift('gifts', 265, 830, 90, 90, '#3b6b45');
gift('sackGifts', 545, 545, 110, 95, '#2f7a3d');
gift('sackGifts', 625, 565, 70, 80, '#b3202e');

// Santa's fluffy beard: many overlapping circles
[[718,490,28],[922,490,28],[725,535,45],[915,535,45],[755,580,55],[885,580,55],[820,575,70],[790,630,45],[855,630,45],[822,660,32]]
  .forEach(([x, y, r]) => circle('beard', x, y, r));

// Cottage lights along the roof edge
for (let i = 0; i <= 10; i++) {
  bulb('cottage', 1190 + i * 17.5, 658 - i * 20, 6, '#ffd36b');
  bulb('cottage', 1365 + i * 29, 458 + i * 20, 6, '#ffd36b');
}

// Reindeer silhouettes
[[1275,215],[1355,185],[1435,150]].forEach(([x, y]) => add('deer', 'path', {
  transform: `translate(${x} ${y})`,
  d: 'M-30 0q20-12 40-5l8-22 16 4-10 9-5 24-12 10 18 22-6 3-24-21-18 3-20 20-4-5 16-23zM14-26l-8-22m4 10l-12-4m18 16l6-24m-4 12l12-8',
  fill: '#b5733f', stroke: '#b5733f', 'stroke-width': 4, 'stroke-linejoin': 'round'
}));

// ---------- Snow and sparkles on canvas ----------
const layers = [$('snowBack'), $('snowFront')].map((canvas, i) => ({
  canvas, ctx: canvas.getContext('2d'),
  flakes: Array.from({ length: i ? 60 : 140 }, () => ({ x: Math.random(), y: Math.random(), r: rand(1, i ? 4 : 2.5) }))
}));
let sparks = [], storm = 1;
function resize() {
  layers.forEach(l => { l.canvas.width = innerWidth; l.canvas.height = innerHeight; });
}
addEventListener('resize', resize);
resize();

function draw() {
  layers.forEach(({ canvas, ctx, flakes }) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    flakes.forEach(f => {
      f.y = (f.y + f.r * 0.0006 * storm) % 1;
      const x = f.x * canvas.width + Math.sin(f.y * 20 + f.r * 9) * 15;
      ctx.beginPath();
      ctx.arc(x, f.y * canvas.height, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
  });
  const ctx = layers[1].ctx;
  sparks = sparks.filter(s => s.life > 0);
  sparks.forEach(s => {
    s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life -= 0.015;
    ctx.globalAlpha = Math.max(s.life, 0);
    ctx.fillStyle = '#ffd34d';
    ctx.fillRect(s.x, s.y, 5, 5);
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
}
draw();

function burst(count) {
  const box = $('head').getBoundingClientRect();
  for (let i = 0; i < count; i++) sparks.push({
    x: box.x + box.width / 2, y: box.y + box.height / 2,
    vx: rand(-7, 7), vy: rand(-8, 4), life: rand(0.6, 1.2)
  });
}
setInterval(() => burst(4), 900); // magic floating around Santa

// ---------- GSAP animations ----------
if (window.gsap) {
  gsap.to('#arm', { rotation: 12, svgOrigin: '960 660', duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('#head', { y: 5, duration: 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.fromTo('#sleigh', { x: -1500, y: 180 }, { x: 500, y: -150, duration: 18, repeat: -1, ease: 'none' })
    .progress(0.75); // start in front of the moon
  for (let i = 0; i < 5; i++) {
    const puff = circle('smoke', 1528, 425, 14);
    gsap.fromTo(puff, { opacity: 0.8 }, { attr: { cx: 1590, cy: 270, r: 34 }, opacity: 0, duration: 5, delay: i, repeat: -1 });
  }
}

// ---------- Interactions ----------
const greetings = ['Ho ho ho!', 'You found me!', 'Merry Christmas!', 'You made the nice list!'];
let calm;
function hoho() {
  burst(120);
  storm = 4;
  $('greeting').textContent = greetings[Math.floor(rand(0, greetings.length))];
  if (window.gsap) gsap.fromTo('#santa', { y: 0 }, { y: -30, duration: 0.2, yoyo: true, repeat: 3 });
  clearTimeout(calm);
  calm = setTimeout(() => { storm = 1; $('greeting').textContent = ''; }, 3000);
}
$('hoho').addEventListener('click', hoho);
$('hoho').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hoho(); }
});


// ---------- Separate layout for upright screens ----------
function layout() {
  const tall = innerHeight > innerWidth;
  const set = (id, name, value) => $(id).setAttribute(name, value);
  set('scene', 'viewBox', tall ? '430 -500 780 1580' : '0 0 1672 941');
  set('titles', 'transform', (tall ? 'translate(400 -380) ' : '') + 'rotate(-6 420 180)');
  set('moon', 'transform', tall ? 'translate(-280 -560)' : '');
  set('tree', 'transform', tall ? 'translate(440 290) scale(.55)' : '');
  set('cottage', 'transform', tall ? 'translate(80 230) scale(.65)' : '');
  set('sign', 'display', tall ? 'none' : 'inline');
  set('mound', 'display', tall ? 'inline' : 'none');
  set('greeting', 'x', tall ? 820 : 1110);
  set('greeting', 'y', tall ? 60 : 360);
}
addEventListener('resize', layout);
layout();