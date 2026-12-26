// ---- turning pages ----
const book = $('#book'), leaves = $$('.leaf'), last = leaves.length;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 899px)');
const names = ['Cover', 'About me', 'Building now', 'My projects', 'More projects', 'Experience', 'Hackathons', 'Skills and beyond', 'Contact'];
// which opening each section sits on
const spots = { about: 1, now: 2, projects: 3, experience: 5, hackathons: 6, skills: 7, beyond: 7, contact: 8 };
const tabList = [['about', 'About', '#d9b36a'], ['now', 'Building now', '#b98078'], ['projects', 'Projects', '#8d9770'], ['experience', 'Experience', '#b98078'], ['hackathons', 'Hacka-\nthons', '#d9b36a'], ['skills', 'Skills', '#8d9770'], ['contact', 'Contact', '#b98078']];
let cur = 0;

$('#tabs').append(...tabList.map(([id, label, c]) => {
  const b = document.createElement('button');
  b.textContent = label.replace('-\n', '\u00AD'); b.dataset.go = id;
  b.style.setProperty('--c', c);
  b.addEventListener('click', () => go(spots[id]));
  return b;
}));

const rest = i => leaves[i].classList.contains('flipped') ? i + 1 : last - i;
let busy = 0;
// at rest, only the leaves you can see are drawn (the cover stays: it is the left board)
const tidy = () => leaves.forEach((l, i) => l.classList.toggle('away', !busy && i !== 0 && i !== cur && i !== cur - 1));
const settle = i => { leaves[i].style.zIndex = rest(i); leaves[i].classList.remove('turning'); };

function update() {
  book.classList.toggle('is-closed', cur === 0);
  $('#where').textContent = names[cur];
  $('#prev').disabled = cur === 0;
  $('#next').disabled = cur === last;
  const at = Object.keys(spots).filter(k => spots[k] <= cur && k !== 'beyond').pop();
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === at));
  $$('.top nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + at));
  // only the two open pages can be reached with the keyboard
  leaves.forEach((l, i) => {
    $('.front', l).inert = !small.matches && i !== cur;
    $('.back', l).inert = !small.matches && i !== cur - 1;
  });
  $('#last').inert = !small.matches && cur !== last;
}

function go(to) {
  to = Math.max(0, Math.min(last, to));
  if (to === cur) return;
  const fwd = to > cur, turning = [];
  for (let i = cur; i !== to; i += fwd ? 1 : -1) turning.push(fwd ? i : i - 1);
  busy++;
  leaves.forEach(l => l.classList.remove('away'));
  turning.forEach(i => leaves[i].classList.add('turning'));
  setTimeout(() => { busy--; tidy(); }, reduce ? 0 : turning.length * 110 + 1050);
  turning.forEach((i, k) => setTimeout(() => {
    leaves[i].style.zIndex = fwd ? 20 + k : 40 - k;
    leaves[i].classList.toggle('flipped', fwd);
    setTimeout(() => settle(i), reduce ? 0 : 1000);
  }, reduce ? 0 : k * 110));
  cur = to;
  update();
}

$('#open').addEventListener('click', () => go(1));
$('#prev').addEventListener('click', () => go(cur - 1));
$('#next').addEventListener('click', () => go(cur + 1));
addEventListener('keydown', e => {
  if (small.matches || detail.open) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') go(cur + 1);
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(cur - 1);
});
let lastWheel = 0;
addEventListener('wheel', e => {
  if (small.matches || detail.open || e.ctrlKey || Math.abs(e.deltaY) < 12) return;
  const now = Date.now();
  if (now - lastWheel < 1100) return;
  lastWheel = now;
  go(cur + Math.sign(e.deltaY));
}, { passive: true });

// menu links turn to the right page; on phones they scroll as normal
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || small.matches) return;
  e.preventDefault();
  go(spots[a.hash.slice(1)]);
});

// keep the whole book in view
function fit() {
  const s = Math.min((innerWidth - 30) / 1340, (innerHeight - 146) / 770, 1.5);
  $('#stage').style.setProperty('--s', s);
}
addEventListener('resize', fit);
small.addEventListener('change', update);
fit();
leaves.forEach((_, i) => settle(i));
update();
tidy();

const start = spots[location.hash.slice(1)] || 1;
if (small.matches) cur = 1;
else setTimeout(() => { if (cur === 0) go(start); }, reduce ? 0 : 1300);
