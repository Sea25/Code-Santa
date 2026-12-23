// ---------- Opening film: Santa flies in and jumps down ----------
if (window.gsap) {
  gsap.killTweensOf('#sleigh');
  gsap.set('#santa', { opacity: 0, scale: 0.15, x: -60, y: -335, svgOrigin: '830 700' });
  gsap.timeline()
    .from('.title, #hoho, #play', { opacity: 0, duration: 0.1 })
    .set('.title, #hoho, #play', { opacity: 0 })
    .fromTo('#sleigh', { x: -1500, y: 300 }, { x: -430, y: 150, duration: 3.5, ease: 'power2.out' })
    .set('#santa', { opacity: 1 })
    .to('#santa', { x: 0, y: 0, scale: 1, rotation: 360, duration: 1.4, ease: 'back.out(1.3)' })
    .to('#sleigh', { x: 700, y: -300, duration: 2.5, ease: 'power2.in' }, '<')
    .call(() => { hoho(); $('greeting').textContent = 'Merry Christmas!'; })
    .to('.title, #hoho, #play', { opacity: 1, duration: 1, stagger: 0.3 })
    .fromTo('#sleigh', { x: -1500, y: 180 }, { x: 500, y: -150, duration: 18, repeat: -1, ease: 'none', immediateRender: false });
}

// ---------- Game: fly the sleigh, drop gifts into chimneys ----------
const cv = $('game'), g = cv.getContext('2d'), keys = {};
let W, H, game, audio;

function beep(freq, time = 0.15) {
  audio = audio || new AudioContext();
  const o = audio.createOscillator(), v = audio.createGain();
  o.frequency.value = freq;
  v.gain.setValueAtTime(0.1, audio.currentTime);
  v.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + time);
  o.connect(v).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + time);
}

function fit() {
  const s = Math.min(1, innerWidth / 700, innerHeight / 500);
  cv.width = innerWidth;
  cv.height = innerHeight;
  W = innerWidth / s;
  H = innerHeight / s;
  g.setTransform(s, 0, 0, s, 0, 0);
}
addEventListener('resize', () => game && fit());

function start() {
  fit();
  cv.style.display = 'block';
  game = { t: 0, last: performance.now(), dist: 0, land: 0, lives: 3, score: 0, combo: 0, y: H / 3, target: H / 3,
           gifts: [], houses: [], clouds: [], bits: [], nextHouse: 0, nextCloud: 4, wait: 0, over: false };
  beep(660);
  requestAnimationFrame(loop);
}

function drop() {
  if (game.over) { if (game.wait <= 0) start_again(); return; }
  if (game.wait > 0) return;
  game.gifts.push({ x: W * 0.22 - 35, y: game.y - 10, vy: -220, spin: 0 });
  game.wait = 0.3;
  beep(440);
}
function start_again() { game.over = false; game.dead = true; setTimeout(start, 50); }

const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const say = (text, x, y, size) => {
  g.font = size + "px 'Mountains of Christmas', cursive";
  g.fillStyle = '#fff1cf'; g.textAlign = 'center'; g.fillText(text, x, y);
};

const cloudArt = document.createElement('canvas');
cloudArt.width = 320; cloudArt.height = 180;
(() => {
  const c = cloudArt.getContext('2d');
  const puff = (x, y, r, rgb, a) => {
    const fade = c.createRadialGradient(x, y, 0, x, y, r);
    fade.addColorStop(0, `rgba(${rgb},${a})`);
    fade.addColorStop(0.6, `rgba(${rgb},${a * 0.6})`);
    fade.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = fade; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  };
  for (let i = 0; i < 70; i++) {            // shadowy base, then moonlit top
    const x = 55 + Math.random() * 210, hump = Math.sin((x - 45) / 230 * Math.PI);
    puff(x, 115 - Math.random() * 20, 22 + Math.random() * 20, '105,112,160', 0.75);
    puff(x, 112 - Math.random() * hump * 55, 16 + hump * 22, '225,230,250', 0.4);
  }
})();

function sleigh(x, y, t) {
  g.strokeStyle = '#ffd34d'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x, y + 5); g.lineTo(x + 100, y); g.stroke();
  const leg = Math.sin(t * 12) * 12;                       // galloping legs
  g.strokeStyle = '#a96b3c'; g.lineWidth = 6; g.beginPath();
  [85, 100, 125, 140].forEach((p, i) => { g.moveTo(x + p, y + 5); g.lineTo(x + p + (i % 2 ? leg : -leg), y + 35); });
  g.moveTo(x + 140, y); g.lineTo(x + 155, y - 25); g.lineTo(x + 148, y - 45); g.stroke();
  box(x + 80, y - 10, 65, 22, '#a96b3c');
  dot(x + 158, y - 26, 13, '#a96b3c'); dot(x + 172, y - 24, 5, '#ff3b3b');
  dot(x - 25, y - 2, 20, '#7a4326');                       // sack
  dot(x + 10, y - 5, 20, '#d7263d'); dot(x + 14, y - 28, 13, '#f6b99a'); dot(x + 18, y - 17, 12, '#fff');
  g.fillStyle = '#d7263d'; g.beginPath(); g.moveTo(x, y - 33); g.lineTo(x + 28, y - 36); g.lineTo(x - 8, y - 58); g.fill();
  dot(x - 8, y - 58, 6, '#fff');
  box(x - 45, y, 90, 30, '#b3202e'); box(x - 50, y + 36, 105, 5, '#ffd34d');
}

function loop(now) {
  if (game.dead) return;
  const G = game, dt = Math.min((now - G.last) / 1000, 0.05);
  G.last = now; G.t += dt; G.wait -= dt;
  const speed = 220 + G.t * 4, sx = W * 0.22;

  // sky, aurora, moon, snow
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#060b2e'); sky.addColorStop(1, '#4b3f8f');
  box(0, 0, W, H, sky);
  g.lineWidth = 45;
  ['#2ec4b633', '#7dffb022', '#b57bff22'].forEach((c, i) => {
    g.strokeStyle = c; g.beginPath();
    for (let x = 0; x <= W + 40; x += 40) g.lineTo(x, 110 + i * 50 + Math.sin(x / 180 + G.t + i) * 45);
    g.stroke();
  });
  dot(W - 140, 110, 85, '#ffedc022'); dot(W - 140, 110, 55, '#ffedc0');
  for (let i = 0; i < 90; i++) dot((i * 137 + W * 9 - G.t * (30 + i % 40)) % W, (i * 89 + G.t * (30 + i % 30)) % H, 1 + i % 3, '#fff9');

  if (!G.over) {
    G.dist = Math.min(G.dist + dt / 45, 1);
    if (keys.ArrowUp) G.target -= 400 * dt;
    if (keys.ArrowDown) G.target += 400 * dt;
    G.target = Math.max(100, Math.min(H - 230, G.target));
    G.y += (G.target - G.y) * 8 * dt;
    if (G.dist < 0.92 && (G.nextHouse -= dt) <= 0) { G.houses.push({ x: W + 50, h: 90 + Math.random() * 90, lit: false }); G.nextHouse = 1.4 + Math.random(); }
    if (G.dist < 0.9 && (G.nextCloud -= dt) <= 0) { G.clouds.push({ x: W + 80, y: 80 + Math.random() * (H - 360) }); G.nextCloud = 2.5 + Math.random() * 2; }
  }

  G.houses.forEach(h => {
    h.x -= speed * dt;
    const top = H - h.h;
    box(h.x, top, 140, h.h, '#6b3a24');
    g.fillStyle = '#f1ecff'; g.beginPath(); g.moveTo(h.x - 15, top); g.lineTo(h.x + 70, top - 65); g.lineTo(h.x + 155, top); g.fill();
    box(h.x + 95, top - 80, 32, 55, '#8a3b32');
    box(h.x + 90, top - 86, 42, 9, h.lit ? '#7dffb0' : '#fff');
    [20, 85].forEach(d => box(h.x + d, top + 20, 35, 35, h.lit ? '#ffd36b' : '#2a2150'));
  });

  if (G.dist >= 1) {                       // arrive, then land
    G.land = Math.min(G.land + dt / 3, 1);
    G.target = G.y = G.y + (H - 120 - G.y) * 2 * dt;
    const x = W - 250 * Math.min(G.land * 2, 1), y = H - 70;
    box(0, y, W, 70, '#e8e4ff');
    g.fillStyle = '#1f7a4d'; g.beginPath(); g.moveTo(x, y - 260); g.lineTo(x + 100, y); g.lineTo(x - 100, y); g.fill();
    for (let i = 0; i < 18; i++) dot(x + Math.sin(i * 2.4) * i * 4.5, y - 240 + i * 12.5, 7, ['#ff4d5e', '#ffd34d', '#6fd8ff'][(i + Math.floor(G.t * 3)) % 3]);
    dot(x, y - 265, 16, '#ffd34d');
    say('North Pole', x, y + 45, 30);
  }

  G.gifts.forEach(p => {
    p.vy += 900 * dt; p.y += p.vy * dt; p.x += 30 * dt; p.spin += 6 * dt;
    g.save(); g.translate(p.x, p.y); g.rotate(p.spin);
    box(-15, -15, 30, 30, '#2f9a55'); box(-4, -15, 8, 30, '#ffd34d'); box(-15, -4, 30, 8, '#ffd34d');
    g.restore();
    // a little Christmas magic pulls close gifts into the chimney
    G.houses.forEach(h => { if (!h.lit && Math.abs(p.x - h.x - 111) < 90 && p.y < H - h.h - 60 && p.vy > 0) p.x += (h.x + 111 - p.x) * 5 * dt; });
    G.houses.forEach(h => {
      if (!p.done && !h.lit && p.y > H - h.h - 85 && p.y < H - h.h - 45 && p.x > h.x + 80 && p.x < h.x + 142) {
        h.lit = p.done = true;
        G.score += ++G.combo;
        beep(880); setTimeout(() => beep(1320, 0.3), 90);
        for (let i = 0; i < 40; i++) G.bits.push({ x: p.x, y: p.y, vx: Math.random() * 400 - 200, vy: -Math.random() * 350, life: 1 });
      }
    });
    if (!p.done && p.y > H) { p.done = true; G.combo = 0; }
  });

  G.clouds.forEach(c => {
    c.x -= speed * 0.9 * dt;
    g.drawImage(cloudArt, c.x - 120, c.y - 70, 240, 135);
    if (!G.over && Math.abs(c.x - sx - 80) < 140 && Math.abs(c.y - G.y) < 60) { c.x = -999; G.lives--; G.combo = 0; beep(120, 0.4); }
  });

  G.bits.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 500 * dt; b.life -= dt; dot(b.x, b.y, 3, '#ffd34d'); });
  G.gifts = G.gifts.filter(p => !p.done);
  G.houses = G.houses.filter(h => h.x > -200);
  G.clouds = G.clouds.filter(c => c.x > -100);
  G.bits = G.bits.filter(b => b.life > 0);
  g.save();
  g.translate(sx, G.y + Math.sin(G.t * 3) * 5);
  g.scale(1.5, 1.5);
  g.shadowColor = '#ffd34d'; g.shadowBlur = 18;
  sleigh(0, 0, G.t);
  g.restore();

  say(`Score ${G.score}    ${'♥'.repeat(Math.max(G.lives, 0))}`, W / 2, 40, 32);
  box(W * 0.25, 58, W * 0.5, 10, '#fff3');
  box(W * 0.25, 58, W * 0.5 * G.dist, 10, '#ffd34d');
  dot(W * 0.25 + W * 0.5 * G.dist, 63, 10, '#e3262f');
  say('North Pole ★', W * 0.75 + 80, 72, 22);
  say('✕', W - 30, 45, 36);
  if (G.t < 5) {
    say('Fly with ↑ ↓ or swipe', W / 2, H / 2 - 20, 36);
    say('Tap or press Space to drop gifts', W / 2, H / 2 + 25, 32);
  }
  if (!G.over && (G.land >= 1 || G.lives <= 0)) { G.over = true; G.wait = 1; }
  if (G.over) {
    if (G.lives > 0 && Math.random() < 0.06) {          // fireworks
      const x = Math.random() * W, y = Math.random() * H / 2;
      for (let i = 0; i < 40; i++) G.bits.push({ x, y, vx: Math.cos(i) * (80 + i * 4), vy: Math.sin(i) * (80 + i * 4), life: 1.2 });
    }
    box(0, H / 2 - 110, W, 210, '#060b2ebb');
    say(G.lives > 0 ? 'Santa made it home!' : 'Santa got lost in the clouds!', W / 2, H / 2 - 50, 52);
    say(`Your score: ${G.score}`, W / 2, H / 2 + 10, 40);
    say('Tap to play again, or press Esc to go back', W / 2, H / 2 + 70, 30);
  }
  requestAnimationFrame(loop);
}

$('play').addEventListener('click', e => { e.target.blur(); start(); });
let finger = null;
cv.addEventListener('pointerdown', e => {
  const s = innerWidth / W;
  if (e.clientX / s > W - 70 && e.clientY / s < 70) { game.dead = true; cv.style.display = 'none'; return; }
  if (e.pointerType === 'mouse') { drop(); return; }
  finger = { y: e.clientY, moved: 0 };
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  if (!finger) return;
  const step = e.clientY - finger.y;
  finger.y = e.clientY;
  finger.moved += Math.abs(step);
  game.target += step * 1.3 * W / innerWidth;
});
cv.addEventListener('pointerup', () => { if (finger && finger.moved < 12) drop(); finger = null; });
cv.addEventListener('pointercancel', () => finger = null);
addEventListener('keydown', e => {
  if (cv.style.display !== 'block') return;
  e.preventDefault();
  keys[e.key] = true;
  if (e.key === ' ' && !e.repeat) drop();
  if (e.key === 'Escape') { game.dead = true; cv.style.display = 'none'; }
});
addEventListener('keyup', e => keys[e.key] = false);