// Shared by page.html and book.html
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---- fill the pages from book-content.js ----
const drawIcon = (svg, name) => { svg.innerHTML = ICONS[name]; };
$$('svg[data-icon]').forEach(s => drawIcon(s, s.dataset.icon));

const chip = t => Object.assign(document.createElement('span'), { className: 'chip', textContent: t });
const labelColours = ['#c9472b', '#1f6f6b', '#a5670c', '#7b2342', '#59692c'];

// each project is a cassette: a paper label, and two reels in a window
function makeCard(item, n) {
  const b = document.createElement('button');
  b.className = 'card';
  b.style.setProperty('--c', labelColours[(n - 1) % labelColours.length]);
  b.innerHTML = '<span class="label"><span class="strip"><b></b><i></i></span><span class="inlay"><svg class="ink" viewBox="0 0 64 64" aria-hidden="true"></svg><span><span class="line"></span><span class="chips"></span></span></span></span><span class="reels" aria-hidden="true"><i></i><i></i></span>';
  $('.strip i', b).textContent = 'No. ' + n;
  drawIcon($('svg', b), item.icon);
  $('b', b).textContent = item.title;
  $('.line', b).textContent = item.line;
  $('.chips', b).append(...item.chips.map(chip));
  b.addEventListener('click', () => showDetail(item));
  return b;
}
const isBig = p => FEATURED.some(f => f.title === p.title);
const groups = {
  rest: [PROJECTS.filter(p => !isBig(p)), 0, 99], // everything that is not featured
  now: [NOW, 0, 2], desk: [NOW, 0, 99], research: [RESEARCH, 0, 2],
  p1: [PROJECTS, 0, 3], p2: [PROJECTS, 3, 7], p3: [PROJECTS, 7, 11],
  projects: [PROJECTS, 0, 11], hacks: [HACKS, 0, 7], // the scrolling page
  h1: [HACKS, 0, 4], h2: [HACKS, 4, 7],
};
$$('[data-cards]').forEach(box => {
  const [list, from, to] = groups[box.dataset.cards];
  const spelled = list === NOW || list === RESEARCH; // short lists get their full text on the page
  list.slice(from, to).forEach((it, i) => {
    box.append(makeCard(it, from + i + 1));
    if (spelled) box.append(Object.assign(document.createElement('p'), { className: 'under', textContent: it.more }));
  });
});

// on the dark site every project also has its own full page
const storyLink = item => {
  const d = typeof DETAILS === 'undefined' ? null : DETAILS.find(x => x.title === item.title);
  return d ? [Object.assign(document.createElement('a'), { className: 'full', textContent: 'Read the full story', href: 'projects.html#' + d.id })] : [];
};

// ---- the featured projects ----
$$('[data-featured]').forEach(box => FEATURED.forEach(f => {
  const p = PROJECTS.find(x => x.title === f.title);
  const el = document.createElement('article');
  el.className = 'feature';
  el.innerHTML = '<header><h3></h3></header><div class="f-body"><svg class="ink" viewBox="0 0 64 64" aria-hidden="true"></svg><dl><dt>Problem</dt><dd></dd><dt>What it does</dt><dd></dd><dt>Result</dt><dd class="won"></dd></dl><div class="f-end"><p class="chips"></p><p class="links"></p></div></div>';
  $('h3', el).textContent = p.title;
  drawIcon($('svg', el), p.icon);
  [f.problem, f.built, f.result].forEach((t, i) => { $$('dd', el)[i].textContent = t; });
  $('.chips', el).append(...p.chips.map(chip));
  $('.links', el).append(...storyLink(p), ...p.links.map(([text, href]) =>
    Object.assign(document.createElement('a'), { textContent: text, href, target: '_blank', rel: 'noopener' })));
  box.append(el);
}));

// ---- the card you pull out ----
const detail = $('#detail');
function showDetail(item) {
  drawIcon($('#d-icon'), item.icon);
  $('#d-title').textContent = item.title;
  $('#d-more').textContent = item.more;
  $('#d-chips').replaceChildren(...item.chips.map(chip));
  $('#d-links').replaceChildren(...storyLink(item), ...item.links.map(([text, href]) =>
    Object.assign(document.createElement('a'), { className: 'plain', textContent: text, href, target: '_blank', rel: 'noopener' })));
  detail.showModal();
}
if (detail) $('#close').addEventListener('click', () => detail.close());
if (detail) detail.addEventListener('click', e => { if (e.target === detail) detail.close(); });

// ---- the name, cut out of old newspapers ----
$$('.cutout').forEach(el => {
  const looks = ['a', 'b', 'c', 'd', 'e'], tilt = [-5, 3, -2, 6, -4, 2, 5, -3];
  let n = 0;
  el.replaceChildren(...el.textContent.split(' ').map(word => {
    const row = document.createElement('span');
    row.className = 'row';
    row.append(...[...word].map(ch => {
      const s = document.createElement('span');
      s.className = 'cut ' + looks[(n * 3) % 5];
      s.style.rotate = tilt[n % 8] + 'deg';
      s.textContent = n % 3 === 1 ? ch.toLowerCase() : ch.toUpperCase();
      n++;
      return s;
    }));
    return row;
  }));
});

