document.getElementById('year').textContent = new Date().getFullYear();

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// fade sections in as they scroll into view (the story section animates itself)
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll('section:not(.hero):not(.story)').forEach(el => { el.classList.add('reveal'); io.observe(el); });

// count up the service numbers
document.querySelectorAll('.num').forEach(n => {
  const target = +n.dataset.count;
  const o = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    let i = 0;
    const t = setInterval(() => { n.textContent = ++i; if (i >= target) clearInterval(t); }, 250);
    o.disconnect();
  });
  o.observe(n);
});

// ---- scroll-driven animation ----
const hero = document.getElementById('home');
const heroTop = hero.querySelector('.hero-top');
const photo = hero.querySelector('.photo');
const story = document.getElementById('story');
const plane = document.getElementById('plane');
const path = document.getElementById('trailPath');
const mask = document.getElementById('maskPath');
const tl = document.querySelector('.tl');
const tlItems = [...document.querySelectorAll('.tl-item')];
const len = path.getTotalLength();
mask.style.strokeDasharray = len;

function frame() {
  const vh = innerHeight, y = scrollY;

  // hero text drifts up and fades, photo lags behind
  const hp = clamp(y / (vh * 0.9));
  heroTop.style.transform = `translateY(${-hp * 70}px)`;
  heroTop.style.opacity = 1 - hp * 0.85;
  photo.style.transform = `translateY(${hp * 40}px)`;

  // paper plane follows the dashed trail while the trail draws itself
  const tp = clamp(y / (vh * 1.6));
  mask.style.strokeDashoffset = len * (1 - tp);
  const p = path.getPointAtLength(len * tp);
  const q = path.getPointAtLength(Math.min(len, len * tp + 2));
  const box = hero.getBoundingClientRect();
  plane.style.left = (p.x / 1000 * box.width) + 'px';
  plane.style.top = (p.y / 400 * box.height) + 'px';
  const ang = Math.atan2((q.y - p.y) * box.height / 400, (q.x - p.x) * box.width / 1000);
  plane.style.transform = `translate(-50%,-50%) rotate(${ang}rad)`;

  // experience timeline: line fills as you scroll, entries light up in turn
  const tr = tl.getBoundingClientRect();
  tl.style.setProperty('--tlp', clamp((vh * 0.6 - tr.top) / tr.height).toFixed(3));
  tlItems.forEach(it => it.classList.toggle('active', it.getBoundingClientRect().top < vh * 0.65));

  // story: sun rises, paper note appears, the old claim is struck out
  const r = story.getBoundingClientRect();
  const sp = clamp(-r.top / (r.height - vh));
  story.style.setProperty('--sun', (0.3 + sp * 1.1).toFixed(3));
  story.style.setProperty('--paper', clamp((sp - 0.08) / 0.2).toFixed(3));
  story.style.setProperty('--strike', clamp((sp - 0.38) / 0.18).toFixed(3));
  story.style.setProperty('--after', clamp((sp - 0.58) / 0.2).toFixed(3));
}

if (reduce) {
  story.style.cssText = '--sun:1;--paper:1;--strike:1;--after:1';
  mask.style.strokeDashoffset = 0;
  plane.style.display = 'none';
  tl.style.setProperty('--tlp', 1);
  tlItems.forEach(it => it.classList.add('active'));
} else {
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();
}

// the form is not connected to anything yet, so say so honestly
document.getElementById('form').addEventListener('submit', e => {
  e.preventDefault();
  document.getElementById('status').textContent =
    'This form is not connected yet. Please email me directly using the address above.';
});
