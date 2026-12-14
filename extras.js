// Desktop extras work on both pages, even when browser storage is unavailable.
const home = document.querySelector('.hero');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const taskbar = document.querySelector('.bar');
const toggle = document.createElement('button');
toggle.textContent = '♫ Radio';
toggle.setAttribute('aria-controls', 'radio');
toggle.setAttribute('aria-expanded', 'false');
taskbar.insertBefore(toggle, clock);

document.body.insertAdjacentHTML('beforeend', `
  <section id="radio" hidden aria-label="Music player">
    <div class="title">♫ Wave 98 <button aria-label="Close player">×</button></div>
    <div class="lcd">
      <div><b id="track" aria-live="polite"></b><div id="elapsed">STOPPED</div></div>
      <div class="eq" aria-hidden="true"></div>
    </div>
    <div class="controls">
      <button id="prev" aria-label="Previous track">|◀</button>
      <button id="play">${tr("▶ Play","▶ Lire")}</button>
      <button id="next" aria-label="Next track">▶|</button>
      <label>Vol <input aria-label="Music volume" type="range" min="0" max="100" value="35"></label>
    </div>
    <label class="sounds"><input type="checkbox"> Computer sounds</label>
  </section>
  <dialog id="boot" aria-label="Starting Mohamed OS 98">
    <div class="terminal"><img src="assets/buddy.svg" alt="">
      <h2>Mohamed OS 98</h2>
      <div>Checking creativity .... OK</div>
      <div>Loading projects ....... OK</div>
      <div>Connecting to Tangier .. OK</div>
      <div>Starting desktop ....... OK</div>
      <div class="progress"></div>
      <button>Skip intro [Esc]</button>
    </div>
  </dialog>
  <dialog id="idle" aria-label="Screensaver">
    <div><img src="assets/buddy.svg" alt="">Mohamed OS 98</div>
    <button>Resume browsing</button>
  </dialog>`);

const radio = document.querySelector('#radio');
const get = selector => radio.querySelector(selector);
const songs = [['Tangier Tide','tangier'], ['Moonlight Café','moonlight']];
let current = 0;
const audio = new Audio();
audio.loop = true;
audio.preload = 'none';
audio.volume = .35;
const play = get('#play');
const display = get('#elapsed');
const eq = get('.eq');
for (let i=0; i<14; i++) eq.append(document.createElement('i'));
function showRadio(open) {
  radio.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  if (open) play.focus();
  else toggle.focus();
}
toggle.onclick = () => showRadio(radio.hidden);
get('.title button').onclick = () => showRadio(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !radio.hidden && !document.querySelector('dialog[open]')) showRadio(false);
});
function selectTrack(index) {
  const playing = !audio.paused;
  current = (index + songs.length) % songs.length;
  get('#track').textContent = '0' + (current+1) + '  ' + songs[current][0];
  audio.src = 'assets/' + songs[current][1] + '.mp3';
  display.textContent = tr('STOPPED','ARRÊT');
  if (playing) startMusic();
}
function startMusic() {
  audio.play().catch(error => {
    if (error.name !== 'AbortError') display.textContent = tr('Playback unavailable','Lecture impossible');
  });
}
play.onclick = () => audio.paused ? startMusic() : audio.pause();
get('#next').onclick = () => selectTrack(current+1);
get('#prev').onclick = () => selectTrack(current-1);
get('input[type=range]').oninput = e => audio.volume = e.target.value / 100;
function updatePlayer() {
  play.textContent = audio.paused ? tr('▶ Play','▶ Lire') : 'Ⅱ Pause';
  toggle.textContent = audio.paused ? '♫ Radio' : tr('♫ Playing','♫ Lecture');
  const seconds = Math.floor(audio.currentTime);
  display.textContent = (audio.paused ? 'PAUSE ' : tr('LOOP ','BOUCLE ')) + '0:' + String(seconds).padStart(2,'0');
  for (const [i,bar] of [...eq.children].entries()) {
    const height = audio.paused ? 1 : reduced.matches ? 4 : 1+Math.floor(8*Math.abs(Math.sin(audio.currentTime*5+i*.71)));
    bar.style.height = height*4+'px';
  }
}
audio.onplaying = audio.onpause = audio.ontimeupdate = updatePlayer;
selectTrack(0);

// A separate opt-in for short synthesized UI tones.
let effects;
const sounds = get('.sounds input');
sounds.disabled = !window.AudioContext;
document.addEventListener('click', e => {
  if (!sounds.checked || !e.target.closest('a,button,summary,input[type=checkbox]')) return;
  effects ||= new AudioContext();
  effects.resume();
  const tone = effects.createOscillator(), level = effects.createGain();
  const t = effects.currentTime;
  tone.frequency.value = e.target.closest('a') ? 880 : 587;
  level.gain.setValueAtTime(.045,t);
  level.gain.exponentialRampToValueAtTime(.0001,t+.11);
  tone.connect(level).connect(effects.destination);
  tone.start(t);
  tone.stop(t+.12);
});

const boot = document.querySelector('#boot');
const idle = document.querySelector('#idle');
help.insertAdjacentHTML('beforeend','<button id="again">Replay intro</button> <button id="demo">Preview screensaver</button> <label><input id="auto" type="checkbox"> Screensaver after 60 seconds</label>');
const auto = document.querySelector('#auto');
auto.checked = !reduced.matches;
if (!home) auto.parentElement.hidden = true;
try { auto.checked = auto.checked && localStorage.getItem('mg.saver') !== 'off'; } catch {}
let introTimer, idleTimer;
function intro() {
  boot.showModal();
  introTimer = setTimeout(() => boot.close(), 2700);
}
boot.querySelector('button').onclick = () => boot.close();
boot.onclose = () => clearTimeout(introTimer);
document.querySelector('#again').onclick = intro;
document.querySelector('#demo').onclick = () => idle.showModal();
function resetIdle() {
  clearTimeout(idleTimer);
  if (auto.checked && !document.hidden && home) {
    idleTimer = setTimeout(() => {
      if (!document.querySelector('dialog[open]')) idle.showModal();
    },60000);
  }
}
auto.onchange = () => {
  try { localStorage.setItem('mg.saver',auto.checked?'on':'off'); } catch {}
  resetIdle();
};
idle.onclose = resetIdle;
idle.onclick = () => idle.close();
for (const type of ['pointermove','keydown','pointerdown','wheel','scroll','focusin']) {
  document.addEventListener(type, e => {
    if (idle.open && ['pointermove','keydown','wheel'].includes(type)) {
      if (type === 'keydown') e.preventDefault();
      idle.close();
    }
    resetIdle();
  }, {passive:type!=='keydown'});
}
document.addEventListener('visibilitychange',resetIdle);
resetIdle();

if (home) {
  let first = false;
  try {
    first = !sessionStorage.getItem('mg.boot');
    sessionStorage.setItem('mg.boot','1');
  } catch {}
  if (first && !location.hash && !reduced.matches && typeof boot.showModal === 'function') intro();
  try {
    const count = Number(localStorage.getItem('mg.visits')) + 1;
    localStorage.setItem('mg.visits', String(count));
    const counter = document.createElement('div');
    counter.className = 'counter';
    counter.innerHTML = 'Visits on this browser <b>' + String(count).padStart(6,'0') + '</b>';
    document.querySelector('aside').before(counter);
  } catch {}
}