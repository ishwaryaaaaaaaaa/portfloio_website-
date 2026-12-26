// projects.html: a file explorer. The list on the left picks which project is open.
const list = $('#files'), doc = $('#story');
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const starred = d => FEATURED.some(f => f.title === d.title);
const link = (cls, text, href) => { const a = make('a', cls, text); a.href = href; return a; };

[['Best projects', DETAILS.filter(starred)], ['More projects', DETAILS.filter(d => !starred(d))]].forEach(([name, items]) => {
  list.append(make('p', '', name));
  items.forEach(d => list.append(link('', d.title, '#' + d.id)));
});

function part(title, body) {
  const s = make('section', 'part');
  s.append(make('h3', '', title), body);
  doc.append(s);
}
const bullets = items => { const ul = make('ul', 'ticks'); ul.append(...items.map(t => make('li', '', t))); return ul; };
const pairs = (items, cls) => {
  const dl = make('dl', cls);
  items.forEach(([a, b]) => { const box = make('div'); box.append(make('dt', '', a), make('dd', '', b)); dl.append(box); });
  return dl;
};

function openStory(first) {
  const at = Math.max(0, DETAILS.findIndex(d => '#' + d.id === location.hash));
  const d = DETAILS[at], p = PROJECTS.find(x => x.title === d.title);
  $$('a', list).forEach(a => a.hash === '#' + d.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = d.title + ' | Ishwarya Mohan';
  $('#path').textContent = 'projects / ' + d.id;

  const head = make('header', 'story-head'), words = make('div');
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 64 64'); icon.setAttribute('class', 'ink'); icon.setAttribute('aria-hidden', 'true');
  drawIcon(icon, p.icon);
  const links = make('p', 'story-links');
  links.append(...p.links.map(([text, href], i) => Object.assign(link(i ? 'btn ghost' : 'btn', text, href), { target: '_blank', rel: 'noopener' })));
  const title = make('h2', '', d.title);
  title.tabIndex = -1;
  words.append(title, make('p', 'lead', d.lead));
  if (p.links.length) words.append(links);
  head.append(icon, words);
  doc.replaceChildren(head, pairs(d.facts, 'facts-row'));

  const why = make('div');
  why.append(...d.problem.map(t => make('p', '', t)));
  part('The problem', why);
  const flow = make('ol', 'flow');
  d.flow.forEach(([a, b]) => { const li = make('li'); li.append(make('b', '', a), make('span', '', b)); flow.append(li); });
  part('How it works', flow);
  if (d.choices) part('Choices I made', pairs(d.choices, 'choices-made'));
  if (d.broke) part('What broke, and what changed', pairs(d.broke, 'broke'));
  if (d.results) part('Results', bullets(d.results));
  if (d.limits) part('Honest limits', bullets(d.limits));
  if (d.next) part('What comes next', bullets(d.next));
  const stack = make('p', 'chips');
  stack.append(...d.stack.map(chip));
  part('Built with', stack);

  const before = DETAILS[at - 1], after = DETAILS[at + 1], turn = make('nav', 'turn');
  turn.setAttribute('aria-label', 'Other projects');
  if (before) turn.append(link('', '< ' + before.title, '#' + before.id));
  if (after) turn.append(link('after', after.title + ' >', '#' + after.id));
  doc.append(turn);

  if (first) return;
  $('.explorer').scrollIntoView({ behavior: 'instant' });
  title.focus({ preventScroll: true });
}
addEventListener('hashchange', () => openStory(false));
openStory(true);
$('#year').textContent = new Date().getFullYear();
