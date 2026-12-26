$('#year').textContent = new Date().getFullYear();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// things settle into place as you reach them
if (!calm) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    io.unobserve(el);
    el.classList.add('in');
    // then hand the element back to its normal hover styles
    setTimeout(() => el.classList.remove('settle', 'in'), 1300);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.grid .card, .feature, .sheet, .about-grid > *, .skills dt, .skills dd, .letter, .radio, section > .wrap > h2').forEach(el => {
    if (el.matches('.grid .card')) el.style.setProperty('--d', [...el.parentElement.children].indexOf(el) % 3 * 0.09 + 's');
    el.classList.add('settle');
    io.observe(el);
  });
}

// scrolling plays the tape: reels turn and the experience line winds on
const line = $('#line'), links = $$('.top nav a');
const spots = links.map(a => $(a.hash));
let queued = false;
function play() {
  queued = false;
  if (!calm) {
    document.documentElement.style.setProperty('--turn', (scrollY * 0.35).toFixed(1) + 'deg');
    const r = line.getBoundingClientRect();
    line.style.setProperty('--wound', Math.max(0, Math.min(1, (innerHeight * 0.65 - r.top) / r.height)).toFixed(3));
  }
  let here = -1;
  spots.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) here = i; });
  links.forEach((a, i) => a.classList.toggle('on', i === here));
}
const cue = () => { if (!queued) { queued = true; requestAnimationFrame(play); } };
addEventListener('scroll', cue, { passive: true });
addEventListener('resize', cue);
play();
