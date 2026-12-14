translatePage();
const toolsRow = document.createElement('div');
toolsRow.className = 'tools98';
toolsRow.innerHTML = `
  <button id="shell"><b aria-hidden="true">&gt;_</b> Terminal</button>
  <button id="settings"><i aria-hidden="true"></i> ${tr('Themes','Thèmes')}</button>
  <div role="group" aria-label="${tr('Language','Langue')}"><button lang="en" aria-pressed="${!french}">EN</button><button lang="fr" aria-pressed="${french}">FR</button></div>`;
document.querySelector('nav').append(toolsRow);
for (const button of toolsRow.querySelectorAll('[lang]')) {
  button.onclick = () => {
    if (button.lang === document.documentElement.lang) return;
    remember('lang',button.lang);
    const url = new URL(location.href);
    url.searchParams.set('lang', button.lang);
    location.replace(url);
  };
}
for (const link of document.querySelectorAll('a[href^="index.html"],a[href^="resume.html"]')) {
  if (french || params.has('lang')) {
    const url = new URL(link.href);
    url.searchParams.set('lang',document.documentElement.lang);
    link.href = url.href;
  }
}

const app = document.createElement('dialog');
app.id = 'app98';
app.setAttribute('aria-labelledby','appTitle');
app.innerHTML = `<div class="title"><span id="appTitle"></span><button aria-label="${tr('Close','Fermer')}">×</button></div><div class="content"></div>`;
document.body.append(app);
const content98 = app.querySelector('.content');
app.querySelector('button').onclick = () => app.close();
let teardown;
function openApp(title,markup) {
  teardown?.();
  teardown = null;
  app.querySelector('#appTitle').textContent = title;
  content98.innerHTML = markup;
  if (!app.open) app.showModal();
  app.scrollTop = 0;
}
app.onclose = () => {
  teardown?.();
  teardown = null;
  content98.replaceChildren();
  resetIdle();
};

const palettes = [
  ['classic','Classic 98','#087f80','#000083','#c4c4c4'],
  ['green',tr('Green terminal','Terminal vert'),'#00160d','#11643a','#72ffa6'],
  ['vapor',tr('Purple vaporwave','Vaporwave violet'),'#532182','#b03297','#70f9ff'],
  ['sunset',tr('Moroccan sunset','Crépuscule marocain'),'#a43928','#e98738','#ffde90'],
  ['midnight',tr('Midnight','Minuit'),'#0c1428','#315296','#9aceff']
];
function themes(){
  openApp(tr('Control Panel — Appearance','Panneau de configuration — Apparence'),
    '<div class="palettes">'+palettes.map(([id,name,...swatches]) =>
      `<button data-pick="${id}"><span>${swatches.map(c=>'<i style="background:'+c+'"></i>').join('')}</span>${name}</button>`
    ).join('')+'</div>');
  const buttons = content98.querySelectorAll('button');
  function highlight() {
    for (const el of buttons) el.setAttribute('aria-pressed',String(el.dataset.pick === document.documentElement.dataset.theme));
  }
  for (const el of buttons) el.onclick = () => {
    document.documentElement.dataset.theme = el.dataset.pick;
    remember('theme',el.dataset.pick);
    highlight();
  };
  highlight();
}
document.querySelector('#settings').onclick = themes;

function lab(which) {
  openApp(which === 'solar' ? tr('Solar tracker','Suivi solaire') : tr('Line follower','Suivi de ligne'),'');
  teardown = launchLab(content98,which);
}
if (home) {
  document.querySelectorAll('#projects article > p').forEach((paragraph,index) => {
    if (index>1) return;
    const run = document.createElement('button');
    run.className = 'run';
    run.textContent = tr('▶ Run simulation.exe','▶ Lancer la simulation.exe');
    run.onclick = () => lab(index ? 'car' : 'solar');
    paragraph.after(run);
  });
}

function terminal() {
  openApp('Terminal · Mohamed OS 98',`
    <div class="console"><div role="log" aria-live="polite"></div>
    <form><label for="command">C:&#92;MOHAMED&gt;</label>
    <input id="command" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="100" aria-label="${tr('Command','Commande')}">
    <button aria-label="${tr('Run','Exécuter')}">↵</button></form></div>
    <div class="shortcuts"></div>`);
  const log = content98.querySelector('[role=log]');
  const input = content98.querySelector('input');
  const history = [];
  let cursor = 0;
  function print(message) {
    const line = document.createElement('div');
    line.textContent = message;
    log.append(line);
    log.scrollTop = log.scrollHeight;
  }
  const replies = {
    help:tr('Commands','Commandes') + '  /  whoami, skills, projects, solar, car, resume [fr|en], contact, theme, coffee, clear, exit',
    whoami:tr('Mohamed Ghmouch · Computer engineering student at FST Tangier · Intern at Omnixys','Mohamed Ghmouch · Étudiant en génie informatique à la FST de Tanger · Stagiaire chez Omnixys'),
    skills:'Arduino · C · Python · JavaScript · HTML/CSS · SQL · Git',
    projects:tr('Solar tracker [solar] · Line-following car [car] · Personal portfolio','Panneau solaire [solar] · Voiture suiveuse [car] · Portfolio personnel'),
    contact:'ghmohe2005@gmail.com · +212 689 476 526 · github.com/itsmhmmmed',
    coffee:tr('    ( ( (\n    |___|)  Coffee ready!','    ( ( (\n    |___|)  Café prêt !')
  };
  function run(raw) {
    const cmd = raw.toLowerCase().trim();
    input.value = '';
    input.focus();
    if (!cmd) return;
    history.push(raw);
    cursor = history.length;
    print('> '+raw);
    if (cmd==='exit') return app.close();
    if (cmd==='clear') return log.replaceChildren();
    if (cmd==='theme') return themes();
    if (cmd==='car'||cmd==='solar') return lab(cmd);
    if (/^resume( fr| en)?$/.test(cmd)){
      const fr = cmd==='resume' ? french : cmd.endsWith('fr');
      const link = document.querySelector(fr ? '.download' : 'a[download][href$="EN.pdf"]');
      link.click();
      return print(tr('Downloading ','Téléchargement ')+(fr?'FR':'EN'));
    }
    print(Object.hasOwn(replies,cmd) ? replies[cmd] : tr('Unknown command. Type help.','Commande inconnue. Tapez help.'));
  }
  input.form.onsubmit = e => { e.preventDefault(); run(input.value); };
  input.onkeydown = e => {
    if (!['ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    cursor = Math.max(0,Math.min(history.length,cursor+(e.key==='ArrowUp'?-1:1)));
    input.value = history[cursor] || '';
  };
  for (const cmd of ['help','whoami','projects','solar','car','resume','theme','clear']) {
    const el=document.createElement('button');
    el.textContent=cmd;
    el.onclick=()=>run(cmd);
    content98.querySelector('.shortcuts').append(el);
  }
  print(replies.help);
  input.focus();
}
document.querySelector('#shell').onclick = terminal;
