const root = document.documentElement;
const language = document.querySelector('#lang');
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
}

let english = false;
try {
  root.classList.toggle('night', localStorage.getItem('matt-theme') === 'night');
  english = localStorage.getItem('matt-lang') === 'en';
} catch { /* Keep the default scene and language. */ }
translate(english);
language.addEventListener('click', () => {
  translate(root.lang !== 'en');
  store('matt-lang', root.lang);
});
theme.addEventListener('click', () => {
  const night = root.classList.toggle('night');
  updateThemeLabel();
  store('matt-theme', night ? 'night' : 'day');
});
