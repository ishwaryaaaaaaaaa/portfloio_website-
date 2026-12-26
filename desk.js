// The desktop on the front page of index.html: windows, clock and terminal.

// ---- windows: drag by the title bar, minimise, close ----
const wins = $$('.desk .win');
let top_ = 1;
const lift = w => { w.style.zIndex = ++top_; };
wins.forEach(w => {
  $$('[data-shut]', w).forEach(b => b.addEventListener('click', () => w.classList.add('shut')));
  $$('[data-roll]', w).forEach(b => b.addEventListener('click', () => w.classList.toggle('rolled')));
  w.addEventListener('pointerdown', () => lift(w));

  const bar = $('.bar', w);
  if (!bar) return;
  let x = 0, y = 0, from = null;
  w.home = () => { x = y = 0; w.style.translate = ''; };
  bar.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('button') || innerWidth < 1101) return;
    const box = w.getBoundingClientRect(), desk = $('.desk').getBoundingClientRect();
    from = { px: e.clientX - x, py: e.clientY - y,
      // keep the title bar reachable
      minX: x + desk.left - box.left - box.width + 120, maxX: x + desk.right - box.left - 120,
      minY: y + desk.top - box.top + 8, maxY: y + desk.bottom - box.top - 130 };
    bar.setPointerCapture(e.pointerId);
    w.classList.add('held');
  });
  bar.addEventListener('pointermove', e => {
    if (!from) return;
    x = Math.min(from.maxX, Math.max(from.minX, e.clientX - from.px));
    y = Math.min(from.maxY, Math.max(from.minY, e.clientY - from.py));
    w.style.translate = x + 'px ' + y + 'px';
  });
  const drop = () => { from = null; w.classList.remove('held'); };
  bar.addEventListener('pointerup', drop);
  bar.addEventListener('pointercancel', drop);
});
// the Welcome icon puts everything back
$('#welcome').addEventListener('click', () => wins.forEach(w => {
  w.classList.remove('shut', 'rolled');
  if (w.home) w.home();
}));

// ---- clock ----
const tick = () => {
  $('#clock').textContent = new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
};
tick();
setInterval(tick, 15000);

// ---- a small working terminal ----
const findProject = name => PROJECTS.find(p => p.title.toLowerCase().includes(name));
$('#see-sahayak').addEventListener('click', () => showDetail(findProject('sahayak')));
const screen_ = $('#screen');
const say = (text, typed) => {
  screen_.append(Object.assign(document.createElement(typed ? 'b' : 'span'), { textContent: text + '\n' }));
  screen_.scrollTop = screen_.scrollHeight;
};
const go = id => { $(id).scrollIntoView(); return 'opening ' + id.slice(1) + '...'; };
const commands = {
  help: () => 'about  projects  experience\nhackathons  skills  contact\nls             list my projects\nopen sahayak   open one\nclear',
  whoami: () => 'Ishwarya Mohan. I build agentic AI and LLM systems.',
  ls: () => PROJECTS.map(p => p.title).join('\n'),
  open: name => {
    const p = name && findProject(name);
    if (!p) return 'which one? type ls to see them all';
    showDetail(p);
    return 'opening ' + p.title + '...';
  },
  clear: () => { screen_.replaceChildren(); },
};
['about', 'projects', 'experience', 'hackathons', 'skills', 'contact'].forEach(id => { commands[id] = () => go('#' + id); });
$('#prompt').addEventListener('submit', e => {
  e.preventDefault();
  const typed = $('#cmd').value.trim();
  $('#cmd').value = '';
  if (!typed) return;
  say('$ ' + typed, true);
  const [name, ...rest] = typed.toLowerCase().split(/\s+/);
  const answer = Object.hasOwn(commands, name) ? commands[name](rest.join(' ')) : name + ': not found. try help';
  if (answer) say(answer);
});
say('$ whoami', true);
say(commands.whoami());
say('Type help to look around.');
