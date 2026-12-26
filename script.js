document.getElementById('year').textContent = new Date().getFullYear();

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ---- everything pops ----
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  io.unobserve(e.target);
  // drop the stagger delay afterwards so hover effects stay snappy
  setTimeout(() => e.target.style.setProperty('--d', '0s'), 1600);
}), { threshold: 0.15 });

if (!reduce) {
  // cards, panels, photos, info boxes: spring in with a little random tilt, staggered
  const seen = new Set();
  document.querySelectorAll('.cols3 > *, .cols2 > *, .chips li').forEach(el => {
    const i = [...el.parentElement.children].indexOf(el);
    el.style.setProperty('--d', (i * 0.12) + 's');
    seen.add(el);
  });
  document.querySelectorAll('.photo.small, .info, .form, .big, .intro, blockquote:not(.paper *), .ncc, .tag').forEach(el => seen.add(el));
  seen.forEach(el => {
    el.style.setProperty('--r', (Math.random() * 10 - 5).toFixed(1) + 'deg');
    el.classList.add('pop');
    io.observe(el);
  });

  // headings: each word bounces up in turn
  const splitWords = h => {
    let n = 0;
    const walk = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => {
          if (!t.trim()) { frag.append(t); return; }
          const s = document.createElement('span');
          s.className = 'w'; s.textContent = t;
          s.style.transitionDelay = (n++ * 0.09) + 's';
          frag.append(s);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
    walk(h);
  };
  document.querySelectorAll('section:not(.story) h2, .hero h1').forEach(h => {
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    splitWords(h);
    h.classList.add('words');
    if (h.closest('.hero')) setTimeout(() => h.classList.add('in'), 150); else io.observe(h);
  });

  // little burst of shapes wherever you click
  addEventListener('click', e => {
    const bits = ['♥', '★', '✦', '●'], cols = ['#d98496', '#c2d34a', '#3d1d16', '#b34d66'];
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('span');
      s.className = 'burst';
      s.textContent = bits[i % bits.length];
      s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;color:${cols[i % cols.length]}`;
      document.body.append(s);
      const a = (Math.PI * 2 * i) / 10 + Math.random() * 0.5, d = 50 + Math.random() * 60;
      s.animate([
        { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.3) rotate(${Math.random() * 180}deg)`, opacity: 0 }
      ], { duration: 750, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove();
    }
  });

  // cards and panels tilt toward the cursor
  document.querySelectorAll('.card, .panel').forEach(el => {
    el.addEventListener('mousemove', e => {
      const b = el.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      el.style.transform = `perspective(800px) rotateX(${(-y * 10).toFixed(1)}deg) rotateY(${(x * 10).toFixed(1)}deg) translateY(-6px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
}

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
