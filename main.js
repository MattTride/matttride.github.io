const root = document.documentElement;
const language = document.querySelector('#lang');
const motion = document.querySelector('#motion');
const theme = document.querySelector('#theme');
const nav = document.querySelector('nav');
const labels = [...document.querySelectorAll('[data-en]')];
const title = document.title;
for (const label of labels) label.dataset.zh = label.textContent;
const navLabel = nav.getAttribute('aria-label');

function store(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Works without storage. */ }
}

function updateThemeLabel() {
  const night = root.classList.contains('night');
  const text = root.lang === 'en'
    ? (night ? 'Switch to daylight' : 'Switch to night')
    : (night ? '切换日景' : '切换夜景');
  theme.title = text;
  theme.setAttribute('aria-label', text);
}

function translate(en) {
  root.lang = en ? 'en' : 'zh-CN';
  document.title = en ? 'Matt Tride · Cybersecurity' : title;
  language.lang = en ? 'zh-CN' : 'en';
  language.textContent = en ? '中' : 'EN';
  language.setAttribute('aria-label', en ? '切换到中文' : 'Switch to English');
  nav.setAttribute('aria-label', en ? nav.dataset.label : navLabel);
  for (const label of labels) label.textContent = en ? label.dataset.en : label.dataset.zh;
  updateThemeLabel();
  updateMotionLabel();
}

function updateMotionLabel() {
  motion.toggleAttribute('data-paused',paused);
  motion.textContent = root.lang==='en'
    ? (paused ? 'Resume scenery' : 'Pause scenery')
    : (paused ? '继续播放' : '暂停背景');
}

// Seconds per half-cycle. In both directions the button follows the
// currently visible half of the sky, even while an automatic fade runs.
const hold = 27, fade = 18, manual = .85;

const draw = createLandscape();
let english = false, darkness = 0, paused = false;
try {
  darkness = localStorage.getItem('matt-theme') === 'night' ? 1 : 0;
  paused = localStorage.getItem('matt-paused') === 'yes';
  english = localStorage.getItem('matt-lang') === 'en';
} catch { /* Default to daylight. */ }
let start = darkness, target = 1 - start;
let elapsed = 0, seconds = 0, switching = false;
let frame, previous, painted = -1;
translate(english);

function render() {
  const night = darkness >= .5;
  if (root.classList.contains('night') !== night) {
    root.classList.toggle('night', night);
    updateThemeLabel();
  }
  if (darkness !== painted) {
    const k = darkness;
    root.classList.toggle('twilight', k>.21 && k<.79);
    // Interpolate the sky and paper together. Text switches contrast at
    // twilight instead of fading through the same grey as the background.
    root.style.setProperty('--paper',skyColor(k));
    if (k===0 || k===1) root.style.removeProperty('--card');
    else root.style.setProperty('--card', k<.5 ?
      'color-mix(in srgb,var(--paper) 48%,#fffcf6)' :
      'color-mix(in srgb,var(--paper) 40%,#212d40)');
    root.style.setProperty('--shade', 'rgba(20,29,44,'+(k<.5?0:1.6*(1-k))+')');
    painted=k;
  }
  draw(seconds,darkness);
}

function advance(dt) {
  seconds+=dt;
  elapsed+=dt;
  const wait = switching ? 0 : hold;
  const duration = switching ? manual : fade;
  const t = Math.max(0, Math.min(1, (elapsed-wait)/duration));
  darkness = start + (target-start)*t*t*(3-2*t);
  if (t>=1) {
    elapsed-=wait+duration;
    start=target;
    target=1-start;
    switching=false;
  }
  render();
}

function tick(now) {
  const dt = (now-previous)/1000;
  if (dt >= (switching ? 1/45 : 1/14)) {
    previous=now;
    advance(Math.min(dt,1));
  }
  frame=requestAnimationFrame(tick);
}

function run() {
  cancelAnimationFrame(frame);
  render();
  if (!document.hidden && !paused) {
    previous=performance.now();
    frame=requestAnimationFrame(tick);
  }
}

language.addEventListener('click', () => {
  translate(root.lang !== 'en');
  store('matt-lang', root.lang);
});
theme.addEventListener('click', () => {
  start=darkness;
  target=darkness>=.5 ? 0 : 1;
  elapsed=0;
  switching=true;
  store('matt-theme',target ? 'night' : 'day');
  if (paused) {
    start=darkness=target;
    target=1-start;
    switching=false;
  }
  run();
});
motion.addEventListener('click', () => {
  paused=!paused;
  store('matt-paused',paused?'yes':'no');
  updateMotionLabel();
  run();
});
document.addEventListener('visibilitychange', run);

run();
