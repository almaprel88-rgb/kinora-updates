'use strict';

/* ================= константы ================= */
const CRIT = ['Сюжет', 'Актёрская игра', 'Визуал', 'Напряжение', 'Смысл', 'Впечатление', 'Пересмотр'];
// подсказки к критериям (значок «?» рядом с названием)
const CRIT_INFO = {
  'Сюжет': 'Насколько интересна и логична история: завязка, повороты, нет ли дыр и натяжек, убедителен ли финал. <b>10</b> — захватывает, и всё сходится.',
  'Актёрская игра': 'Веришь ли героям: живые ли эмоции, нет ли фальши, подходят ли актёры на свои роли. <b>10</b> — забываешь, что это актёры.',
  'Визуал': 'Как фильм снят: операторская работа, свет, цвет, монтаж, декорации и спецэффекты. <b>10</b> — хочется ставить на паузу и разглядывать кадры.',
  'Напряжение': 'Держит ли фильм внимание: темп, драматургия, нет ли затянутых мест. <b>10</b> — невозможно оторваться до самых титров.',
  'Смысл': 'Есть ли за историей идея или мораль, о которой думаешь после просмотра. Лёгкое кино оценивайте по задачам жанра. <b>10</b> — фильм что-то в тебе поменял.',
  'Впечатление': 'Общее чувство после просмотра: понравилось ли, какие эмоции остались. Ставится сердцем, а не по пунктам.',
  'Пересмотр': 'Захочется ли посмотреть ещё раз.<br><b>10</b> — определённо да · <b>8</b> — скорее да · <b>6</b> — может быть · <b>4</b> — наверное нет · <b>2</b> — твёрдо нет.',
  manual: 'Итоговый балл, если среднее по критериям не отражает ваше отношение к фильму. Когда переключатель выключен, общая оценка — это среднее по критериям.',
};
// категории: мята → лайм → янтарь → оранжевый → розово-красный
const TIERS = [
  { name: 'Отлично',   min: 9, lo: 9, hi: 10, range: '9 – 10',  c1: '#4ee6b8' },
  { name: 'Хорошо',    min: 7, lo: 7, hi: 9,  range: '7 – 8.9', c1: '#b4e85a' },
  { name: 'Нормально', min: 5, lo: 5, hi: 7,  range: '5 – 6.9', c1: '#fbcf4a' },
  { name: 'Странно',   min: 3, lo: 3, hi: 5,  range: '3 – 4.9', c1: '#fb9450' },
  { name: 'Провал',    min: 0, lo: 1, hi: 3,  range: '1 – 2.9', c1: '#f4506e' },
];
TIERS.forEach(t => t.c2 = t.c1);
const SORTS = [
  ['title', 'По названию'], ['new', 'Сначала новые'], ['old', 'Сначала старые'],
  ['score', 'По моей оценке'], ['imdb', 'По рейтингу IMDb'], ['recent', 'Недавно оценённые'], ['foryou', 'Подходит мне'], ['mood', 'Лучшее под настроение'],
];
// пороги фильтра IMDb: 0 — любой рейтинг
const IMDB_MIN = [[0, 'Любой рейтинг'], [8, '8 и выше'], [7.5, '7.5 и выше'], [7, '7 и выше'], [6.5, '6.5 и выше'], [6, '6 и выше']];
// подборки по настроению: у фильмов из базы список m.mood готов заранее (жанры IMDb, сюжет, рейтинг),
// у своих фильмов настроение угадывается по жанрам — moodsOf
const MOODS = [
  { id: 'cozy', e: '🛋️', name: 'Уютный вечер', sub: 'Тёплое и доброе кино под плед и чай', c1: '#ffb36b', c2: '#ff6f91' },
  { id: 'laugh', e: '😂', name: 'Посмеяться от души', sub: 'Комедии, после которых болят щёки', c1: '#ffd44f', c2: '#ff8f3f' },
  { id: 'love', e: '💞', name: 'Про любовь', sub: 'Романтика, бабочки и разбитые сердца', c1: '#ff7eb3', c2: '#c86bff' },
  { id: 'tears', e: '🥲', name: 'Поплакать', sub: 'Истории, которые трогают до слёз', c1: '#7fb2ff', c2: '#9a8cff' },
  { id: 'inspire', e: '✨', name: 'Вдохновиться', sub: 'О том, как люди добиваются своего', c1: '#ffcf5c', c2: '#3fd6a0' },
  { id: 'adrenaline', e: '⚡', name: 'Адреналин', sub: 'Погони, схватки и пульс под 150', c1: '#ff5f4f', c2: '#ffa24f' },
  { id: 'chill', e: '🍿', name: 'Мозг на паузу', sub: 'Лёгкие блокбастеры — просто отдохнуть', c1: '#ffa24f', c2: '#e85dff' },
  { id: 'mind', e: '🌀', name: 'Взрыв мозга', sub: 'Петли времени, сны и сюжеты-головоломки', c1: '#6f8cff', c2: '#4fd8ff' },
  { id: 'puzzle', e: '🔎', name: 'Распутать загадку', sub: 'Детективы, где хочется угадать разгадку', c1: '#4fc9b0', c2: '#5f7bff' },
  { id: 'dark', e: '🌑', name: 'Мрачно и атмосферно', sub: 'Нуар, криминал и тяжёлый воздух', c1: '#8a7bd8', c2: '#2f3466' },
  { id: 'fear', e: '👻', name: 'Страшно до мурашек', sub: 'Ужасы, после которых не выключишь свет', c1: '#a35cff', c2: '#3a1f66' },
  { id: 'epic', e: '🏔️', name: 'Эпичный размах', sub: 'Огромные миры, битвы и масштаб', c1: '#4fd8ff', c2: '#2f6bff' },
  { id: 'journey', e: '🧭', name: 'Отправиться в путь', sub: 'Приключения, дороги и далёкие земли', c1: '#52d6a0', c2: '#2f9fd0' },
  { id: 'family', e: '🧸', name: 'Всей семьёй', sub: 'Можно смотреть с детьми и родителями', c1: '#86e08a', c2: '#3fc9c0' },
  { id: 'think', e: '🎭', name: 'Кино на подумать', sub: 'Глубокие драмы, которые не отпускают', c1: '#b79cff', c2: '#5f5fd0' },
  { id: 'war', e: '🎖️', name: 'Тяжело, но важно', sub: 'Война и история без прикрас', c1: '#d0a070', c2: '#6f5040' },
  { id: 'music', e: '🎵', name: 'Музыка и ритм', sub: 'Мюзиклы и истории о музыкантах', c1: '#ff6fd8', c2: '#6f8cff' },
  { id: 'binge', e: '📺', name: 'Залипнуть на выходные', sub: 'Сериалы, от которых не оторваться', c1: '#4fd8ff', c2: '#9d7bff' },
  { id: 'short', e: '🌙', name: 'Коротко, перед сном', sub: 'До полутора часов — и успеете выспаться', c1: '#8fb3ff', c2: '#5a5ad8' },
  { id: 'gems', e: '💎', name: 'Скрытые жемчужины', sub: 'Высокий рейтинг, но знают о них немногие', c1: '#4fe0d0', c2: '#9d7bff' },
  { id: 'ours', e: '🪆', name: 'Душевно по-нашему', sub: 'Отечественное кино с теплом и смыслом', c1: '#ff6f6f', c2: '#ffb36b' },
  { id: 'newyear', e: '🎄', name: 'Новогоднее настроение', sub: 'Ёлка, снег, подарки и чудеса', c1: '#4fd88a', c2: '#ff5f6f' },
  { id: 'classic', e: '📼', name: 'Проверено временем', sub: 'Классика XX века с высоким рейтингом', c1: '#e0c080', c2: '#a0705f' },
];
const MOOD = Object.fromEntries(MOODS.map(x => [x.id, x]));
const RING_C = 2 * Math.PI * 86;
const ICON = {
  bookmark: '<svg viewBox="0 0 24 24"><path d="M6 4h12v17l-6-4-6 4z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>',
  coll: '<svg viewBox="0 0 24 24"><rect x="3.5" y="7.5" width="17" height="12.5" rx="2.5"/><path d="M6.5 4.5h11"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
};

// страна производства — для достижений «Знаток советского кино» и «Наше кино»
const madeIn = (m, c) => (m.country || []).includes(c);
const isSoviet = m => madeIn(m, 'СССР');
const isRussian = m => madeIn(m, 'Россия') && !(m.year && m.year < 1992);
const isSeries = m => m.genres.includes('Сериал');
// режиссёров в базе пишут через запятую: «Сарик Андреасян, Давид Дадунашвили»
const people = s => String(s || '').split(/\s*,\s*/).filter(Boolean);
const hasPerson = (m, p) => people(m.director).includes(p) || m.actors.includes(p);
// продолжительность: «2 ч 49 мин»; у сериалов — длина серии
const minTxt = n => n >= 60 ? `${Math.floor(n / 60)} ч${n % 60 ? ' ' + (n % 60) + ' мин' : ''}` : `${n} мин`;
const runTxt = m => isSeries(m) ? `${minTxt(m.min)} серия` : minTxt(m.min);

/* ================= состояние ================= */
// y1/y2 — выбранный диапазон годов, yMin/yMax — границы по всей базе
// country — фильтр по стране, person — фильмография режиссёра или актёра
// colls — свои коллекции [{ id, name, desc, ids }], coll — открытая коллекция (null — список коллекций)
// mood — выбранная подборка по настроению (id из MOODS)
const S = { movies: [], ratings: {}, colls: [], coll: null, view: 'all', tier: 'any', genre: null, imdbMin: 0, country: null, person: null, mood: null, q: '', sort: 'title', list: [], cur: null, y1: 0, y2: 9999, yMin: 0, yMax: 9999 };
const cards = new Map();
// версия кэша цветов: при замене постеров старые цвета сбрасываются
const COLORS_VER = 3;
if (load('kc_colors_ver', 0) !== COLORS_VER) { try { localStorage.removeItem('kc_colors'); } catch { } keep('kc_colors_ver', COLORS_VER); }
const colors = load('kc_colors', {});
const pver = load('kc_pv', {});
// в браузерной версии (телефон) свои постеры хранятся в IndexedDB как data:-картинки
const localPosters = {};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Подробное описание (m.about) — в программе, APK и на сайте; в Telegram остаётся короткое m.desc
const IN_TG = /tgWebAppData=/.test(location.hash + location.search);
function aboutHTML(m) {
  const long = !IN_TG && m.about && m.about.length > (m.desc || '').length ? m.about : '';
  if (!long) return m.desc ? `<p class="d-desc">${esc(m.desc)}</p>` : '';
  return `<div class="d-about">${long.split(/\n{2,}/).map(p => `<p class="d-desc">${esc(p)}</p>`).join('')}</div>`;
}
const hue = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
const tierIdx = s => TIERS.findIndex(t => s >= t.min);
const fmt = s => (s >= 10 ? '10' : s.toFixed(1));
// для поиска: регистр, «ё», диакритика и знаки препинания не мешают находить фильмы
const norm = s => String(s ?? '').toLowerCase().replace(/ё/g, 'е').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zа-я0-9\s]+/g, ' ').replace(/\s+/g, ' ').trim();
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } }
// оценки, свои фильмы и коллекции на телефоне живут только здесь — если запись не прошла (память переполнена),
// об этом надо сказать, а не молча потерять изменения
const KEEP_VITAL = new Set(['kc_ratings', 'kc_custom', 'kc_colls']);
let keepWarned = false;
function keep(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); if (window.KinoraTG) KinoraTG.changed(k); return true; }
  catch {
    if (KEEP_VITAL.has(k) && !keepWarned) {
      keepWarned = true;
      setTimeout(() => toast('⚠ Не удалось сохранить изменения на устройстве — память переполнена. Сохраните резервную копию в «Статистике»', 'warn'), 0);
    }
    return false;
  }
}

/* ---------- проверка данных из файлов: чужая или испорченная копия не должна ломать приложение ---------- */
const MOVIE_STR = ['id', 'title', 'orig', 'director', 'desc', 'about', 'kp', 'imdbId', 'wiki', 'ivi', 'ruwiki', 'okko', 'tr'];
const MOVIE_NUM = ['year', 'imdb', 'imdbVotes', 'min', 'frame'];
const MOVIE_ARR = ['genres', 'actors', 'country', 'mood'];
function cleanSeasons(arr) {
  if (!Array.isArray(arr)) return [];
  const out = [];
  for (const s of arr) {
    if (!s || typeof s !== 'object') continue;
    const n = Number(s.n), ep = Number(s.ep);
    if (!Number.isFinite(n) || n < 1 || n > 999 || !Number.isFinite(ep) || ep < 1) continue;
    const item = { n: Math.floor(n), ep: Math.floor(ep) };
    if (s.year && Number.isFinite(Number(s.year))) item.year = Math.floor(Number(s.year));
    if (typeof s.name === 'string' && s.name.trim()) item.name = s.name.trim().slice(0, 120);
    if (s.img) item.img = 1;
    if (typeof s.url === 'string' && /^https:\/\//.test(s.url)) item.url = s.url.slice(0, 400);
    out.push(item);
  }
  return out.sort((a, b) => a.n - b.n);
}
function cleanMovie(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m) || m.id == null || !String(m.id).trim()) return null;
  const o = {};
  // неизвестные простые поля не теряем (иначе они пропали бы при следующем сохранении); известные ниже приводятся к типу
  for (const [k, v] of Object.entries(m)) if (['string', 'number', 'boolean'].includes(typeof v)) o[k] = v;
  MOVIE_NUM.forEach(k => delete o[k]);
  MOVIE_STR.forEach(k => { if (m[k] != null && typeof m[k] !== 'object') o[k] = String(m[k]).slice(0, 5000); });
  MOVIE_NUM.forEach(k => { const v = Number(m[k]); if (m[k] != null && m[k] !== '' && Number.isFinite(v)) o[k] = v; });
  MOVIE_ARR.forEach(k => { o[k] = Array.isArray(m[k]) ? m[k].filter(x => typeof x === 'string' || typeof x === 'number').map(String) : []; });
  const ss = cleanSeasons(m.seasons);
  if (ss.length) o.seasons = ss;
  return o;
}
// свои фильмы с этого же устройства (загрузка, автокопия): ничего не выбрасываем — иначе пропало бы при
// следующем сохранении; только числа приводим к числам и списки к спискам
function fixOwnMovie(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m) || m.id == null) return null;
  const o = { ...m };
  MOVIE_NUM.forEach(k => { if (k in o) { const v = Number(o[k]); if (Number.isFinite(v)) o[k] = v; else delete o[k]; } });
  MOVIE_ARR.forEach(k => { if (!Array.isArray(o[k])) o[k] = o[k] == null ? [] : [String(o[k])]; });
  if ('seasons' in o) {
    const ss = cleanSeasons(o.seasons);
    if (ss.length) o.seasons = ss; else delete o.seasons;
  }
  return o;
}
function cleanRating(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
  const o = { scores: {}, manual: 0, comment: '', favorite: false };
  // неизвестные простые поля (на будущее) сохраняем как есть — они нигде не выводятся
  for (const [k, v] of Object.entries(r)) if (['string', 'number', 'boolean'].includes(typeof v)) o[k] = v;
  const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
  o.scores = {};
  if (r.scores && typeof r.scores === 'object') for (const [k, v] of Object.entries(r.scores)) { const n = num(v, 0, 10); if (n != null) o.scores[String(k)] = n; }
  o.manual = num(r.manual, 0, 10) || 0;
  o.comment = typeof r.comment === 'string' ? r.comment.slice(0, 20000) : '';
  ['favorite', 'watch', 'done'].forEach(k => { if (k in o) o[k] = !!r[k]; });
  if (Array.isArray(r.views)) o.views = r.views.filter(v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v));
  if ('seasons' in o) { const s = num(r.seasons, 0, 1000); if (s) o.seasons = Math.floor(s); else delete o.seasons; }
  if ('ep' in o) { const e = num(r.ep, 0, 10000); if (e) o.ep = Math.floor(e); else delete o.ep; }
  if (r.seasonRatings && typeof r.seasonRatings === 'object' && !Array.isArray(r.seasonRatings)) {
    const sr = {};
    for (const [sk, sv] of Object.entries(r.seasonRatings)) {
      const sn = num(sk, 1, 999);
      if (sn == null || !sv || typeof sv !== 'object' || Array.isArray(sv)) continue;
      const item = { scores: {}, manual: 0, comment: '' };
      if (sv.scores && typeof sv.scores === 'object') for (const [ck, cv] of Object.entries(sv.scores)) { const n = num(cv, 0, 10); if (n != null) item.scores[String(ck)] = n; }
      item.manual = num(sv.manual, 0, 10) || 0;
      item.comment = typeof sv.comment === 'string' ? sv.comment.slice(0, 20000) : '';
      if (seasonOverall(item) >= 0 || item.comment.trim()) sr[String(Math.floor(sn))] = item;
    }
    if (Object.keys(sr).length) o.seasonRatings = sr;
  }
  ['updated', 'ratedAt'].forEach(k => { if (k in o && (typeof o[k] !== 'string' || isNaN(Date.parse(o[k])))) delete o[k]; });
  return o;
}

/* ================= связь с приложением ================= */
const host = window.chrome && window.chrome.webview;
// Android-приложение (APK): страница внутри WebView, файлы сохраняет и отправляет Java-часть
const droid = window.KinoraAndroid;
const pending = new Map();
let reqN = 0;
if (host) host.addEventListener('message', e => {
  const m = e.data, r = pending.get(m.id);
  if (r) { pending.delete(m.id); r(m); }
});
function call(type, data = {}) {
  if (!host) return Promise.resolve({ ok: false, error: 'Нет связи с приложением' });
  return new Promise(res => { const id = ++reqN; pending.set(id, res); host.postMessage({ id, type, ...data }); });
}

// приложение скачало обновление в фоне — плашка с кнопкой «Перезапустить» (иначе применится при следующем запуске)
// приложение для Android сообщает, сколько файлов обновления уже скачано
window.kinoraUpdProgress = (done, total) => {
  let bar = document.getElementById('updBar');
  if (bar && !bar.classList.contains('loading')) return;
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'updBar'; bar.className = 'upd-bar loading';
    document.body.append(bar);
  }
  bar.innerHTML = `<span class="upd-ico">⬇</span><span class="upd-t"><b>Загружается обновление</b>${done} из ${total} файлов — можно пользоваться приложением</span>`;
  if (done >= total) setTimeout(() => bar.classList.contains('loading') && bar.remove(), 1500);
};
window.kinoraUpdate = (ver) => {
  const chk = document.getElementById('updCheckBtn');
  if (chk) { chk.disabled = false; chk.textContent = '🔄 Проверить обновления'; }
  const old = document.getElementById('updBar');
  if (old && old.classList.contains('loading')) old.remove();
  if (document.getElementById('updBar')) return;
  const bar = document.createElement('div');
  bar.id = 'updBar'; bar.className = 'upd-bar';
  bar.innerHTML = `<span class="upd-ico">⬆</span><span class="upd-t"><b>Обновление Kinora${ver ? ' v' + ver : ''} готово</b>Новые фильмы и улучшения</span>` +
    '<button class="btn sm accent" data-u="go">Обновить</button><button class="upd-x" data-u="no" title="Позже">✕</button>';
  bar.onclick = e => {
    const b = e.target.closest('[data-u]');
    if (!b) return;
    if (b.dataset.u === 'no') { bar.remove(); toast('Обновление применится при следующем запуске'); return; }
    if (droid && droid.applyUpdate) droid.applyUpdate();
    else if (host) host.postMessage({ type: 'applyUpdate' });
    else location.reload();
  };
  document.body.append(bar);
};

/* ================= постеры в браузерной версии ================= */
// на телефоне нет Windows-части, поэтому поиск и выбор постера делаются прямо на странице
const posterDB = (() => {
  let db;
  const open = () => db || (db = new Promise((res, rej) => {
    const r = indexedDB.open('kinora', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('posters');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const run = async (mode, fn) => {
    const store = (await open()).transaction('posters', mode).objectStore('posters');
    return new Promise((res, rej) => { const q = fn(store); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  };
  return {
    async all() { const keys = await run('readonly', s => s.getAllKeys()), vals = await run('readonly', s => s.getAll()); return keys.map((k, i) => [k, vals[i]]); },
    put: (k, v) => run('readwrite', s => s.put(v, k)),
    del: k => run('readwrite', s => s.delete(k)),
  };
})();

const loadAnyImg = (src, cors) => new Promise(res => {
  const i = new Image();
  if (cors) i.crossOrigin = 'anonymous';
  i.onload = () => res(i); i.onerror = () => res(null); i.src = src;
});
function pickFile(accept) {
  return new Promise(res => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = accept;
    i.onchange = () => res(i.files[0] || null);
    i.oncancel = () => res(null);
    i.click();
  });
}

// JPEG не шире 400 px, как постеры из каталога (Posters.SaveFrom в Windows-версии ограничивает 600 px)
async function storePoster(m, img) {
  const w = Math.min(400, img.naturalWidth), h = Math.round(img.naturalHeight * w / img.naturalWidth);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
  const url = c.toDataURL('image/jpeg', .86);
  await posterDB.put(m.id, url);
  localPosters[m.id] = url;
}

async function webPickPoster(m) {
  const f = await pickFile('image/*');
  if (!f) return { ok: false };
  const u = URL.createObjectURL(f), img = await loadAnyImg(u);
  URL.revokeObjectURL(u);
  if (!img) return { ok: false, error: 'Не удалось открыть картинку' };
  await storePoster(m, img);
  return { ok: true };
}

// тот же порядок поиска в Википедии, что и в Windows-версии (Posters.cs)
async function wikiThumb(host, params) {
  const u = `https://${host}/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail&pithumbsize=500&pilicense=any&redirects=1&` + params;
  try {
    const d = await (await fetch(u)).json();
    return Object.values((d.query || {}).pages || {}).map(p => p.thumbnail && p.thumbnail.source).find(Boolean) || null;
  } catch { return null; }
}
async function webFetchPoster(m) {
  const t = s => 'titles=' + encodeURIComponent(s), q = s => 'generator=search&gsrlimit=1&gsrsearch=' + encodeURIComponent(s);
  const tries = [];
  if (m.orig) {
    const en = 'en.wikipedia.org';
    if (m.wiki) tries.push([en, t(m.wiki)]);
    tries.push([en, t(`${m.orig} (${m.year} film)`)], [en, t(`${m.orig} (film)`)], [en, q(`${m.orig} ${m.year} film`)]);
  }
  if (m.title) {
    const ru = 'ru.wikipedia.org';
    tries.push([ru, t(`${m.title} (фильм, ${m.year})`)], [ru, t(`${m.title} (фильм)`)], [ru, q(`${m.title} ${m.year} фильм`)]);
  }
  for (const [h, p] of tries) {
    const src = await wikiThumb(h, p);
    const img = src && await loadAnyImg(src, true);
    if (!img) continue;
    try { await storePoster(m, img); return { ok: true }; } catch { }
  }
  return { ok: false };
}

const fetchPoster = m => host
  ? call('fetchPoster', { movieId: m.id, title: m.title, orig: m.orig || '', wiki: m.wiki || '', year: m.year || 0 })
  : webFetchPoster(m);
const pickPoster = m => host ? call('pickPoster', { movieId: m.id }) : webPickPoster(m);
function deletePoster(m) {
  if (host) { call('deletePoster', { movieId: m.id }); return; }
  delete localPosters[m.id];
  posterDB.del(m.id).catch(() => { });
}

/* ================= оценки ================= */
const R = id => S.ratings[id];
function getR(id) { return S.ratings[id] || (S.ratings[id] = { scores: {}, manual: 0, comment: '', favorite: false }); }
function autoAvg(r) {
  if (!r) return -1;
  const v = Object.values(r.scores || {}).filter(x => x > 0);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : -1;
}
function ratingOwnScore(r) { return !r ? -1 : (r.manual > 0 ? r.manual : autoAvg(r)); }
function seasonOverall(sr) { return ratingOwnScore(sr); }
function seasonAvg(r) {
  if (!r || !r.seasonRatings) return -1;
  const v = Object.values(r.seasonRatings).map(seasonOverall).filter(x => x >= 0);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : -1;
}
// если оценка уже выставлена на весь сериал (manual или критерии всего сериала) — сохраняем её без изменений;
// иначе при наличии оценок по отдельным сезонам вычисляем общую оценку как среднее по сезонам
function overall(r) {
  if (!r) return -1;
  const own = ratingOwnScore(r);
  return own >= 0 ? own : seasonAvg(r);
}
const ov = m => overall(R(m.id));
const hasSeasonData = r => !!(r && r.seasonRatings && Object.values(r.seasonRatings).some(sr => seasonOverall(sr) >= 0 || (sr.comment || '').trim()));
const isEmpty = r => overall(r) < 0 && !(r.comment || '').trim() && !r.favorite && !r.watch && !(r.views || []).length && !r.seasons && !r.ep && !r.done && !hasSeasonData(r);
function effectiveScores(r) {
  if (!r) return {};
  if (Object.values(r.scores || {}).some(v => v > 0)) return r.scores;
  if (!r.seasonRatings) return {};
  const out = {};
  for (const k of CRIT) {
    const vals = Object.values(r.seasonRatings).map(sr => (sr.scores || {})[k]).filter(v => v > 0);
    if (vals.length) out[k] = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10;
  }
  return out;
}

async function persistRatings() {
  for (const [k, r] of Object.entries(S.ratings)) {
    if (r.seasonRatings) {
      for (const [sk, sv] of Object.entries(r.seasonRatings)) {
        if (seasonOverall(sv) < 0 && !(sv.comment || '').trim()) delete r.seasonRatings[sk];
      }
      if (!Object.keys(r.seasonRatings).length) delete r.seasonRatings;
    }
    if (isEmpty(r)) delete S.ratings[k];
  }
  if (window.KinoraSync) KinoraSync.dirty();
  if (!host) { keep('kc_ratings', S.ratings); return; }
  const res = await call('save', { file: 'ratings', data: JSON.stringify(S.ratings, null, 1) });
  if (!res.ok) toast('⚠ Не удалось сохранить: ' + (res.error || ''));
}
const saveRatings = debounce(persistRatings, 200);

// ratedAt — момент, когда у фильма впервые появилась оценка (для «Марафонца»)
function touch(r) {
  r.updated = new Date().toISOString();
  if (overall(r) >= 0) r.ratedAt = r.ratedAt || r.updated; else delete r.ratedAt;
  tasteCache = null; recsDirty = true;
  saveRatings(); checkAch();
}

function saveCustom() {
  const data = S.movies.filter(m => m.custom).map(({ custom, _hay, ...m }) => m);
  if (window.KinoraSync) KinoraSync.dirty();
  if (!host) { keep('kc_custom', data); return; }
  call('save', { file: 'my_movies', data: JSON.stringify(data, null, 1) });
}

/* ================= коллекции ================= */
const curColl = () => (S.coll && S.colls.find(c => c.id === S.coll)) || null;
const collsOf = m => S.colls.filter(c => c.ids.includes(m.id));
// копия в localStorage есть всегда: если файл не записался (старый Kinora.exe), коллекции не пропадут
async function persistColls() {
  keep('kc_colls', S.colls);
  if (window.KinoraSync) KinoraSync.dirty();
  if (!host) return;
  const res = await call('save', { file: 'collections', data: JSON.stringify(S.colls, null, 1) });
  if (!res.ok) toast('⚠ Не удалось сохранить коллекции: ' + (res.error || ''));
}
const saveColls = debounce(persistColls, 200);
function collsChanged() { saveColls(); checkAch(); }
function newColl(name, desc = '', ids = []) {
  const c = { id: 'c_' + Date.now(), name, desc, ids, created: new Date().toISOString() };
  S.colls.push(c);
  collsChanged();
  return c;
}

/* ================= цвета постеров ================= */
// пути относительные: страница лежит в web/, рядом папки data/ и posters/ — так работает и в приложении, и на любом хостинге
// новые постеры в обновление не входят (иначе оно слишком большое) — если на устройстве постера нет,
// он берётся с сервера обновлений, и дальше этот фильм сразу грузится оттуда
let remoteBase = null, mirrorBase = null;
const remoteIds = new Set(load('kc_remote', []));
const remoteUrl = id => remoteBase + 'posters/' + encodeURIComponent(id) + '.jpg';
const mirrorUrl = id => mirrorBase + 'posters/' + encodeURIComponent(id) + '.jpg';
const keepRemote = debounce(() => keep('kc_remote', [...remoteIds]), 1500);
// свои фильмы на сервере обновлений не лежат — их постер всегда только на устройстве
const isRemote = m => !!remoteBase && !m.custom && remoteIds.has(m.id) && !localPosters[m.id];
const purl = m => isRemote(m) ? remoteUrl(m.id) : localPosters[m.id] || '../posters/' + encodeURIComponent(m.id) + '.jpg' + (pver[m.id] ? '?v=' + pver[m.id] : '');
const hsl = (c, dh = 0, dl = 0) => `hsl(${(c[0] + dh + 360) % 360} ${c[1]}% ${Math.min(80, c[2] + dl)}%)`;
const keepColors = debounce(() => keep('kc_colors', colors), 800);

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [Math.round(h), s, l];
}

function extractColor(img) {
  if (touchUI) return;
  const id = img.dataset.id;
  if (!id || id.includes('__s')) return;
  if (!colors[id]) {
    try {
      const c = document.createElement('canvas');
      c.width = 24; c.height = 36;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0, 24, 36);
      const d = x.getImageData(0, 0, 24, 36).data;
      let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < d.length; i += 4) {
        const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]);
        const sat = mx ? (mx - mn) / mx : 0;
        const wt = sat * sat * (mx / 255) + .015;
        r += d[i] * wt; g += d[i + 1] * wt; b += d[i + 2] * wt; w += wt;
      }
      const [h, s, l] = rgbToHsl(r / w, g / w, b / w);
      colors[id] = [h, Math.round(Math.max(s, .62) * 100), Math.round(Math.min(Math.max(l, .55), .66) * 100)];
      keepColors();
    } catch { return; }
  }
  const card = cards.get(id);
  if (card) card.style.setProperty('--glow', hsl(colors[id]));
  if (S.cur && S.cur.id === id) setAccent(colors[id]);
}

function setAccent() { /* акцент фиксированный — спокойная палитра */ }

document.addEventListener('load', e => {
  const img = e.target;
  if (img.tagName !== 'IMG' || !img.closest('.poster')) return;
  img.classList.add('ok');
  extractColor(img);
}, true);
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName !== 'IMG' || !img.closest('.poster')) return;
  const id = img.dataset.id;
  // своего файла нет — пробуем сервер обновлений, а при сбое — зеркало
  if (id && remoteBase && !img.dataset.remote && !localPosters[id] && !id.startsWith('my_')) {
    img.dataset.remote = '1';
    remoteIds.add(id); keepRemote();
    img.crossOrigin = 'anonymous';
    img.src = remoteUrl(id);
    return;
  }
  if (id && img.dataset.remote === '1' && mirrorBase && mirrorBase !== remoteBase && !location.href.startsWith(mirrorBase)) {
    img.dataset.remote = '2';
    img.crossOrigin = 'anonymous';
    img.src = mirrorUrl(id);
    return;
  }
  // запасной постер (например, основной постер сериала, если у сезона нет отдельного)
  if (img.dataset.fallbackSrc && !img.dataset.fbUsed) {
    img.dataset.fbUsed = '1';
    delete img.dataset.id;
    delete img.dataset.remote;
    img.removeAttribute('crossorigin');
    img.src = img.dataset.fallbackSrc;
    return;
  }
  // и на сервере нет — забываем, чтобы постер, поставленный позже, снова брался с устройства
  if (id && remoteIds.delete(id)) keepRemote();
  img.remove();
}, true);

/* ================= карточки ================= */
function posterHTML(m, withInfo) {
  return `<div class="poster" style="--h:${hue(m.title)}">
    <img data-id="${esc(m.id)}" src="${purl(m)}"${isRemote(m) ? ' crossorigin="anonymous" data-remote="1"' : ''} loading="lazy" decoding="async" alt="">
    <div class="ph">${esc(m.title)}</div>
    ${withInfo ? `<div class="shade"></div><div class="hover-info"><b>Режиссёр</b>${esc(m.director || '—')}</div>` : ''}
  </div>`;
}

function makeCard(m) {
  const el = document.createElement('div');
  el.className = 'card';
  el.dataset.id = m.id;
  el.innerHTML = `<div class="pz">${posterHTML(m, true)}</div>
    <div class="ct">${esc(m.title)}</div>
    <div class="cm"><span class="cm-l">${m.year || ''}${m.genres[0] ? '<i>•</i>' + esc(m.genres[0]) : ''}</span>${m.imdb ? `<span class="cm-r" title="Рейтинг IMDb">${m.imdb.toFixed(1)}</span>` : ''}</div>`;
  if (colors[m.id]) el.style.setProperty('--glow', hsl(colors[m.id]));
  if (!calm) { el.addEventListener('pointermove', tilt); el.addEventListener('pointerleave', untilt); }
  badges(el, m);
  return el;
}

function badges(el, m) {
  el.querySelectorAll('.score, .flags').forEach(x => x.remove());
  const p = el.querySelector('.poster'), r = R(m.id), s = overall(r);
  if (s >= 0) {
    const t = TIERS[tierIdx(s)];
    p.insertAdjacentHTML('beforeend', `<div class="score" style="--t1:${t.c1};--t2:${t.c2}" title="${t.name}">${fmt(s)}</div>`);
  }
  const views = (r && r.views || []).length;
  const ssLbl = r && isSeries(m) && (r.done || r.seasons)
    ? (r.done ? '✓' : 'S' + r.seasons + (r.ep ? '·E' + r.ep : ''))
    : '';
  const ssTitle = r && isSeries(m) && (r.done || r.seasons)
    ? (r.done ? 'Досмотрен' : `Сезон ${r.seasons}${r.ep ? ', серия ' + r.ep : ' (посмотрено)'}`)
    : '';
  const flags = (r && r.favorite ? '<i class="fav" title="В избранном">♥</i>' : '') +
    (r && r.watch ? `<i class="wl" title="Смотреть позже">${ICON.bookmark}</i>` : '') +
    // прогресс сериала: «✓» — досмотрен, «S2·E5» — текущий сезон и серия
    (ssLbl ? `<i class="ss" title="${ssTitle}">${ssLbl}</i>` : '') +
    (views > 1 ? `<i class="rw" title="Смотрели ${views} ${plural(views, 'раз', 'раза', 'раз')}">↻${views}</i>` : '');
  if (flags) p.insertAdjacentHTML('beforeend', `<div class="flags">${flags}</div>`);
}

// рейтинг IMDb: спокойная плашка рядом с годом в окне фильма
const votesFmt = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' млн' : n >= 1e3 ? Math.round(n / 1e3) + ' тыс.' : String(n);
function imdbTag(m) {
  if (!m.imdb) return '';
  return `<span class="imdb-tag" title="Рейтинг IMDb${m.imdbVotes ? ' · ' + m.imdbVotes.toLocaleString('ru-RU') + ' оценок' : ''}">` +
    `<b>IMDb</b><span class="iv">${m.imdb.toFixed(1)}</span>${m.imdbVotes ? `<small>${votesFmt(m.imdbVotes)}</small>` : ''}</span>`;
}

// карточки создаются по требованию — только те, что реально попадают в сетку
function cardOf(m) {
  let el = cards.get(m.id);
  if (!el) { el = makeCard(m); cards.set(m.id, el); }
  return el;
}

function replaceCard(m) {
  delete m._hay; delete m._hayC; delete m._t; delete m._o;
  featMemo.delete(m);
  const old = cards.get(m.id), el = makeCard(m);
  el.classList.add('in');
  cards.set(m.id, el);
  if (old && old.parentNode) old.replaceWith(el);
}

/* ================= плавные анимации ================= */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touchUI = matchMedia('(hover: none)').matches;
const EASE = 'cubic-bezier(.22, 1, .36, 1)';

// карточки проявляются по мере прокрутки — пачкой, с небольшим шагом
const reveal = new IntersectionObserver(entries => {
  let k = 0;
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.style.setProperty('--d', Math.min(k++, 12) * 45 + 'ms');
    e.target.classList.add('in');
    reveal.unobserve(e.target);
  });
}, { rootMargin: '120px 0px 120px 0px' });

// постер наклоняется за курсором, по нему скользит блик
function tilt(e) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget, r = el.querySelector('.pz').getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  el.style.setProperty('--ry', (x - .5) * 14 + 'deg');
  el.style.setProperty('--rx', (.5 - y) * 10 + 'deg');
  el.style.setProperty('--mx', x * 100 + '%');
  el.style.setProperty('--my', y * 100 + '%');
}
function untilt(e) {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
}

// FLIP: карточки, что были на экране, переезжают на новые места; остальные проявятся при прокрутке
function visibleRects() {
  const map = new Map();
  if (grid.classList.contains('hidden')) return map;
  for (const el of grid.children) {
    const b = el.getBoundingClientRect();
    if (b.bottom > 0 && b.top < innerHeight) map.set(el, b);
  }
  return map;
}
function playGrid(before) {
  const instant = !!S.q && touchUI;
  for (const el of grid.children) {
    if (instant) { el.classList.add('in'); el.style.removeProperty('--d'); continue; }
    const a = before.get(el);
    if (!a) { el.classList.remove('in'); el.style.removeProperty('--d'); reveal.observe(el); continue; }
    if (calm) continue;
    const b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dy) > innerHeight) { el.animate([{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE }); continue; }
    if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 650, easing: EASE });
  }
}

// окно фильма «вырастает» из постера и при закрытии возвращается в него
function flyFrom(sheet, el) {
  if (!el || calm) return null;
  const a = el.getBoundingClientRect(), b = sheet.getBoundingClientRect();
  if (!a.width || a.bottom < 0 || a.top > innerHeight) return null;
  return `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width})`;
}

// цифры на плитках статистики отсчитываются от нуля
function countUp(root) {
  if (calm) return;
  $$('.tile .v', root).forEach(el => {
    const to = parseFloat(el.textContent);
    if (isNaN(to)) return;
    const dec = el.textContent.includes('.') ? 1 : 0, t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / 1100)), e = 1 - Math.pow(1 - p, 4);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* ================= фильтры и сетка ================= */
const grid = $('#grid');

function prepSearch(m) {
  if (m._hay != null) return;
  m._t = norm(m.title);
  m._o = norm(m.orig || '');
  m._hay = norm([m.title, m.orig, m.director, ...(m.actors || []), ...(m.country || []), m.year].join(' '));
  m._hayC = m._hay.replace(/ /g, '');
}

function searchScore(m, q, words) {
  const t = m._t, o = m._o;
  let s = 20;
  if (t === q || (o && o === q)) s = 100;
  else if (t.startsWith(q) || (o && o.startsWith(q))) s = 85;
  else if ((' ' + t).includes(' ' + q) || (o && (' ' + o).includes(' ' + q))) s = 70;
  else if (t.includes(q) || (o && o.includes(q))) s = 60;
  else if (words.every(w => t.includes(w) || (o && o.includes(w)))) s = 50;
  else if (norm(m.director || '').includes(q)) s = 35;
  return s + Math.log10((m.imdbVotes || 0) + 10) * 0.5;
}

function matches(m, ignoreTier) {
  const r = R(m.id), s = overall(r);
  if (S.view === 'fav' && !(r && r.favorite)) return false;
  if (S.view === 'watch' && !(r && r.watch)) return false;
  if (S.view === 'mine' && !m.custom) return false;
  if (S.view === 'coll') { const c = curColl(); if (!c || !c.ids.includes(m.id)) return false; }
  if (!inYears(m)) return false;
  if (!imdbOk(m)) return false;
  if (S.country && !madeIn(m, S.country)) return false;
  if (S.person && !hasPerson(m, S.person)) return false;
  if (S.mood && S.view === 'all' && !moodsOf(m).includes(S.mood)) return false;
  if (!ignoreTier) {
    if (S.tier === 'none' && s >= 0) return false;
    if (typeof S.tier === 'number' && (s < 0 || tierIdx(s) !== S.tier)) return false;
  }
  if (S.genre && !m.genres.includes(S.genre)) return false;
  if (S.q) {
    prepSearch(m);
    const words = S.qWords || S.q.split(' ');
    if (!words.every(w => m._hay.includes(w)) && !(S.qCompact && S.qCompact.length >= 3 && m._hayC.includes(S.qCompact))) return false;
  }
  return true;
}

const COLL = new Intl.Collator('ru');
function sorted(list) {
  if (S.q && S.sort === 'title') {
    const q = S.q, words = S.qWords || q.split(' ');
    const sc = new Map();
    for (const m of list) sc.set(m, searchScore(m, q, words));
    return list.sort((a, b) => sc.get(b) - sc.get(a) || (b.imdbVotes || 0) - (a.imdbVotes || 0));
  }
  const byTitle = (a, b) => COLL.compare(a.title, b.title);
  const fy = S.sort === 'foryou' && forYouMap();
  const f = {
    title: byTitle,
    new: (a, b) => b.year - a.year || byTitle(a, b),
    old: (a, b) => a.year - b.year || byTitle(a, b),
    score: (a, b) => ov(b) - ov(a) || byTitle(a, b),
    imdb: (a, b) => (b.imdb || 0) - (a.imdb || 0) || (b.imdbVotes || 0) - (a.imdbVotes || 0) || byTitle(a, b),
    recent: (a, b) => ((R(b.id) || {}).updated || '').localeCompare((R(a.id) || {}).updated || '') || byTitle(a, b),
    mood: (a, b) => moodFit(b) - moodFit(a) || byTitle(a, b),
    foryou: (a, b) => fy.get(b) - fy.get(a) || byTitle(a, b),
  }[S.sort];
  return list.sort(f);
}

/* ================= подборки по настроению ================= */
// свой фильм без готового списка: настроение по русским жанрам
function guessMoods(m) {
  const g = new Set(m.genres), has = (...a) => a.some(x => g.has(x)), r = m.imdb || 0, out = [];
  const grim = has('Ужасы', 'Триллер', 'Криминал', 'Военный');
  if (has('Комедия') && !has('Ужасы')) out.push('laugh');
  if (has('Комедия', 'Мелодрама', 'Мультфильм') && !grim) out.push('cozy');
  if (has('Мелодрама')) out.push('love');
  if (has('Боевик')) out.push(has('Драма') ? 'adrenaline' : 'chill');
  if (has('Ужасы')) out.push('fear');
  if (has('Детектив')) out.push('puzzle');
  if (has('Криминал', 'Триллер') && has('Драма')) out.push('dark');
  if (has('Приключения')) out.push('journey');
  if (has('Мультфильм') && !grim) out.push('family');
  if (has('Биография', 'Спорт')) out.push('inspire');
  if (has('Военный')) out.push('war');
  if (has('Мюзикл')) out.push('music');
  if (isSeries(m) && r >= 7.8) out.push('binge');
  if (has('Драма') && !has('Комедия', 'Боевик', 'Ужасы') && r >= 7.6) out.push('think');
  if (m.min && m.min <= 95 && !isSeries(m)) out.push('short');
  if ((isRussian(m) || isSoviet(m)) && r >= 7 && has('Комедия', 'Драма', 'Мелодрама')) out.push('ours');
  if (m.year && m.year < 2000 && r >= 7.5) out.push('classic');
  return out;
}
const moodsOf = m => m.mood || m._mood || (m._mood = guessMoods(m));
// порядок внутри подборки: хороший рейтинг, который подтверждён множеством голосов
const moodFit = m => ((m.imdb || 6) - 4.5) * Math.log10((m.imdbVotes || 0) + 30);

const moodCount = id => S.movies.reduce((n, m) => n + moodsOf(m).includes(id), 0);
// какие подборки показать первыми — по времени суток и сезону
function moodOrder() {
  const h = new Date().getHours(), mon = new Date().getMonth();
  const first = h < 5 ? ['short', 'fear', 'mind', 'dark'] : h < 12 ? ['inspire', 'laugh', 'journey', 'family']
    : h < 18 ? ['adrenaline', 'chill', 'journey', 'puzzle'] : ['cozy', 'love', 'laugh', 'mind'];
  if (mon === 11 || mon === 0) first.unshift('newyear');
  const ids = [...new Set([...first, ...MOODS.map(x => x.id)])];
  // новогодняя подборка вне сезона — в самом конце
  if (!(mon === 11 || mon === 0)) ids.push(ids.splice(ids.indexOf('newyear'), 1)[0]);
  return ids.map(id => MOOD[id]);
}
const moodHello = () => { const h = new Date().getHours(); return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер'; };

function renderMoods() {
  const box = $('#moodsRow');
  const items = moodOrder().map(x => ({ x, n: moodCount(x.id) })).filter(it => it.n >= 6);
  box.innerHTML = items.map(({ x, n }, i) => {
    const top = S.movies.filter(m => moodsOf(m).includes(x.id)).sort((a, b) => moodFit(b) - moodFit(a)).slice(0, 3);
    return `<button class="mood" data-m="${x.id}" style="--c1:${x.c1};--c2:${x.c2};animation-delay:${i * 35}ms" title="${esc(x.sub)}">
      <span class="mood-e">${x.e}</span>
      <span class="mood-t">${esc(x.name)}</span>
      <span class="mood-s">${esc(x.sub)}</span>
      <span class="mood-n">${n} ${plural(n, 'фильм', 'фильма', 'фильмов')}</span>
      <span class="mood-p">${top.map(m => `<img src="${purl(m)}" loading="lazy" decoding="async" alt="">`).join('')}</span>
    </button>`;
  }).join('');
  $('#moodsHello').textContent = moodHello() + '! Что у вас за настроение?';
  $$('.mood', box).forEach(b => b.onclick = () => setMood(S.mood === b.dataset.m ? null : b.dataset.m, true));
  paintMoods();
}
function paintMoods() {
  $$('#moodsRow .mood').forEach(b => b.classList.toggle('on', b.dataset.m === S.mood));
}
// при выборе настроения сортировка сама становится «Под настроение», при сбросе — возвращается прежняя
let sortBeforeMood = null;
function setMood(id, scroll) {
  if (id) closeProfile();
  if (id && !S.mood) sortBeforeMood = S.sort;
  S.mood = id;
  if (id) S.sort = 'mood';
  else if (S.sort === 'mood') S.sort = sortBeforeMood && sortBeforeMood !== 'mood' ? sortBeforeMood : 'title';
  buildSort();
  if (S.view !== 'all') { $('#tabs button[data-view="all"]').click(); } else render();
  if (id && scroll) requestAnimationFrame(() => $('#sectHead').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
}

/* ================= «в центре внимания» ================= */
const HERO_COUNT = 5;
let heroList = [], heroIdx = 0, heroTimer;

function pickHero() {
  const pool = S.movies.filter(m => ov(m) < 0 && m.desc);
  const src = pool.length >= HERO_COUNT ? pool : S.movies;
  heroList = [...src].sort(() => Math.random() - .5).slice(0, HERO_COUNT);
  heroIdx = 0;
  $('#heroDots').innerHTML = heroList.map((_, i) => `<span data-i="${i}"></span>`).join('');
  $$('#heroDots span').forEach(d => d.onclick = () => showHero(+d.dataset.i));
}

function showHero(i) {
  if (!heroList.length) return;
  heroIdx = (i + heroList.length) % heroList.length;
  const m = heroList[heroIdx], hero = $('#hero');
  const bg = document.createElement('div');
  bg.className = 'hero-bg';
  bg.style.backgroundImage = `url('${purl(m)}')`;
  if (remoteBase && !isRemote(m)) {
    const t = new Image();
    t.onerror = () => {
      remoteIds.add(m.id); keepRemote();
      bg.style.backgroundImage = `url('${remoteUrl(m.id)}')`;
      if (mirrorBase && mirrorBase !== remoteBase && !location.href.startsWith(mirrorBase)) {
        const m2 = new Image();
        m2.onerror = () => { bg.style.backgroundImage = `url('${mirrorUrl(m.id)}')`; };
        m2.src = remoteUrl(m.id);
      }
    };
    t.src = purl(m);
  }
  hero.prepend(bg);
  requestAnimationFrame(() => requestAnimationFrame(() => bg.classList.add('on')));
  $$('.hero-bg', hero).slice(1).forEach(old => { old.classList.remove('on'); setTimeout(() => old.remove(), 1500); });

  const s = ov(m);
  const t = $('#heroText');
  t.innerHTML = `<div class="eyebrow">${s >= 0 ? 'Вы оценили · ' + fmt(s) : 'В центре внимания'}</div>
    <h1 class="${m.title.length > 40 ? 'xl' : m.title.length > 24 ? 'l' : ''}" title="${esc(m.title)}">${esc(m.title)}</h1>
    <div class="meta"><b>${m.year || ''}</b>${m.min ? '<i>●</i>' + runTxt(m) : ''}${m.genres.slice(0, 3).map(g => '<i>●</i>' + esc(g)).join('')}<i>●</i>реж. ${esc(m.director || '—')}</div>
    <p>${esc(m.desc || '')}</p>
    <div class="acts"><button class="btn grad" id="heroRate">Оценить фильм</button><button class="btn ghost" id="heroNext">Следующий →</button></div>`;
  t.classList.remove('swap'); void t.offsetWidth; t.classList.add('swap');
  const p = $('#heroPoster');
  p.innerHTML = posterHTML(m, false);
  p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap');
  p.onclick = () => openDetail(m, $('.poster', p));
  $('#heroRate').onclick = () => openDetail(m, $('.poster', p));
  $('#heroNext').onclick = () => showHero(heroIdx + 1);
  $$('#heroDots span').forEach((d, k) => { d.classList.remove('on'); if (k === heroIdx) { void d.offsetWidth; d.classList.add('on'); } });

  clearTimeout(heroTimer);
  heroTimer = setTimeout(function tick() {
    if (S.cur || $('#hero').matches(':hover') || S.view !== 'all') { heroTimer = setTimeout(tick, 2000); return; }
    showHero(heroIdx + 1);
  }, 10000);
}

const VIEW_TITLES = { all: 'Каталог', fav: 'Мои списки', watch: 'Мои списки', mine: 'Мои списки', coll: 'Коллекции', rating: 'Рейтинг зрителей', stats: 'Статистика' };
// «Избранное», «Смотреть позже» и «Мои находки» — одна вкладка «Мои списки» с переключателем
const LIST_VIEWS = [['fav', '♥ Избранное', '♥ Избранное'], ['watch', '🔖 Смотреть позже', '🔖 На потом'], ['mine', '✦ Мои находки', '✦ Находки']];
const isListView = v => LIST_VIEWS.some(([k]) => k === v);
let listSub = load('kc_list', 'fav');
function paintListSeg() {
  const seg = $('#listSeg'), on = isListView(S.view);
  seg.classList.toggle('hidden', !on);
  if (!on) return;
  const n = { fav: 0, watch: 0, mine: 0 };
  for (const m of S.movies) { const r = R(m.id); if (r && r.favorite) n.fav++; if (r && r.watch) n.watch++; if (m.custom) n.mine++; }
  seg.innerHTML = LIST_VIEWS.map(([k, name, short]) => `<button role="tab" data-list="${k}" class="${S.view === k ? 'on' : ''}" aria-selected="${S.view === k}"><span class="ls-full">${name}</span><span class="ls-short">${short}</span><small>${n[k]}</small></button>`).join('');
  $$('button', seg).forEach(b => b.onclick = () => {
    S.view = listSub = b.dataset.list; keep('kc_list', listSub);
    render();
  });
}

// фильм без года проходит только при полном диапазоне
const yearsAll = () => S.y1 <= S.yMin && S.y2 >= S.yMax;
const inYears = m => m.year ? m.year >= S.y1 && m.year <= S.y2 : yearsAll();
// при выбранном пороге фильмы без рейтинга IMDb скрываются
const imdbOk = m => !S.imdbMin || (m.imdb || 0) >= S.imdbMin;

function updateCounter() {
  const rated = S.movies.filter(m => ov(m) >= 0).length;
  $('#counter').innerHTML = `<b>${S.list.length}</b> из ${S.movies.length} · оценено <b>${rated}</b>`;
}

function render() {
  const before = S.q ? new Map() : visibleRects();
  // collList — список коллекций, coll — открытая коллекция (её фильмы показываются обычной сеткой)
  const stats = S.view === 'stats', rating = S.view === 'rating', coll = S.view === 'coll' ? curColl() : null, collList = S.view === 'coll' && !coll;
  const noGrid = stats || rating || collList;
  const searching = !!S.q;
  document.body.className = 'v-' + S.view + (searching ? ' searching' : '') + (document.body.classList.contains('cols3') ? ' cols3' : '');
  const topEl = $('.top');
  if (topEl) topEl.classList.toggle('scrolled', window.scrollY > (S.view === 'all' && !searching ? 30 : 4));
  const mood = S.view === 'all' && S.mood ? MOOD[S.mood] : null;
  $('#sectTitle').textContent = coll ? coll.name : mood ? `${mood.e} ${mood.name}` : (S.view === 'all' && searching ? 'Поиск' : VIEW_TITLES[S.view]);
  paintListSeg();
  $('#counter').classList.toggle('hidden', noGrid);
  $('#hero').classList.toggle('hidden', S.view !== 'all' || searching);
  $('#moods').classList.toggle('hidden', S.view !== 'all' || searching);
  $('#recs').classList.toggle('hidden', S.view !== 'all' || searching);
  if (S.view === 'all' && !searching && recsDirty) renderRecs();
  paintMoods();
  $('#rating').classList.toggle('hidden', !rating);
  $('#stats').classList.toggle('hidden', !stats);
  $('#colls').classList.toggle('hidden', !collList);
  $('#filters').classList.toggle('hidden', noGrid);
  $('#mBar').classList.toggle('hidden', noGrid);
  grid.classList.toggle('hidden', noGrid);
  renderSectActs(coll, collList);
  if (noGrid) {
    $('#empty').classList.add('hidden');
    $('#personChip').classList.add('hidden');
    $('#moodChip').classList.add('hidden');
    $('#resetF').classList.add('hidden');
    if (stats) renderStats(); else if (rating) renderRating(); else renderColls();
    return;
  }
  // пустой список без фильтров — подсказка, как его наполнить, а не «ничего не нашлось»
  const bare = !filtersOn() && !S.q && !S.person;
  const [eT, eS] = coll && !coll.ids.length ? ['В коллекции пока пусто', 'Откройте любой фильм и нажмите «В коллекцию»']
    : bare && S.view === 'fav' ? ['В избранном пока пусто', 'Откройте фильм и нажмите «♥ В избранное» — он появится здесь']
    : bare && S.view === 'watch' ? ['Список «Смотреть позже» пуст', 'Нажмите «Посмотреть» в окне фильма — и он будет ждать вас здесь']
    : bare && S.view === 'mine' ? ['Здесь будут ваши находки', 'Фильмы, которых не было в каталоге и которые вы добавили сами кнопкой «Добавить»']
    : ['Ничего не нашлось', 'Попробуйте другой запрос или сбросьте фильтры'];
  $('#emptyT').textContent = eT;
  $('#emptyS').textContent = eS;

  const pc = $('#personChip');
  pc.classList.toggle('hidden', !S.person);
  if (S.person) pc.innerHTML = `Фильмы: <b>${esc(S.person)}</b><i>✕</i>`;
  const mc = $('#moodChip');
  mc.classList.toggle('hidden', !mood);
  if (mood) {
    mc.innerHTML = `Настроение<i>✕</i>`;
    const d = $('#collDesc');
    d.textContent = mood.sub;
    d.classList.remove('hidden');
  }
  $('#resetF').classList.toggle('hidden', !filtersOn());

  S.list = sorted(S.movies.filter(m => matches(m)));
  shown = Math.min(S.list.length, PAGE);
  grid.replaceChildren(...S.list.slice(0, shown).map(cardOf));
  playGrid(before);
  fillGrid();
  $('#empty').classList.toggle('hidden', S.list.length > 0);
  const ea = $('#emptyActs');
  if (!S.list.length && (S.q || filtersOn() || S.mood || S.person)) {
    const btns = [];
    if (S.view !== 'all') btns.push('<button class="btn sm accent" data-ea="all">Искать во всём каталоге</button>');
    if (filtersOn() || S.mood || S.person) btns.push('<button class="btn sm" data-ea="reset">Сбросить фильтры</button>');
    ea.innerHTML = btns.join('');
    ea.classList.toggle('hidden', !btns.length);
    $$('[data-ea]', ea).forEach(b => b.onclick = () => {
      if (b.dataset.ea === 'all') {
        Object.assign(S, { tier: 'any', genre: null, imdbMin: 0, country: null, mood: null, person: null, y1: S.yMin, y2: S.yMax });
        buildGenres(); buildYears(); syncImdb(); syncCountry();
        $('#tabs button[data-view="all"]').click();
      } else {
        Object.assign(S, { tier: 'any', genre: null, imdbMin: 0, country: null, mood: null, person: null, y1: S.yMin, y2: S.yMax });
        if (S.sort === 'mood') { S.sort = sortBeforeMood && sortBeforeMood !== 'mood' ? sortBeforeMood : 'title'; buildSort(); }
        buildGenres(); buildYears(); syncImdb(); syncCountry();
        render();
      }
    });
  } else {
    ea.classList.add('hidden');
    ea.innerHTML = '';
  }
  updatePills();
  updateCounter();
  syncMobileFilters();
}

/* ---------- экран коллекций ---------- */
// кнопки справа от заголовка: «Новая коллекция» в списке, «Все коллекции» и «Изменить» внутри коллекции
function renderSectActs(coll, list) {
  const box = $('#sectActs'), desc = $('#collDesc');
  desc.textContent = coll ? coll.desc || '' : '';
  desc.classList.toggle('hidden', !(coll && coll.desc));
  box.innerHTML = list ? `<button class="btn sm accent" data-ca="new">${ICON.plus}Новая коллекция</button>`
    : coll ? `<button class="btn sm" data-ca="back">← Все коллекции</button><button class="btn sm" data-ca="edit">Изменить</button>` : '';
  $$('[data-ca]', box).forEach(b => b.onclick = () => {
    const a = b.dataset.ca;
    if (a === 'new') openCollEditor(null);
    else if (a === 'edit') openCollEditor(coll);
    else { S.coll = null; render(); window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }
  });
}

function renderColls() {
  const box = $('#colls');
  const tiles = S.colls.map((c, i) => {
    const ms = c.ids.map(id => S.movies.find(m => m.id === id)).filter(Boolean);
    const cover = ms.slice(0, 4).map(m => posterHTML(m, false)).join('');
    return `<button class="coll" data-id="${esc(c.id)}" style="animation-delay:${i * 40}ms">
      <div class="coll-cover">${cover || `<div class="coll-ph">${ICON.coll}</div>`}</div>
      <div class="coll-t">${esc(c.name)}</div>
      <div class="coll-n">${ms.length} ${plural(ms.length, 'фильм', 'фильма', 'фильмов')}${c.desc ? ' · ' + esc(c.desc) : ''}</div>
    </button>`;
  }).join('');
  // новую коллекцию создаёт кнопка у заголовка; пока коллекций нет — подсказка, зачем они
  box.innerHTML = tiles || `<div class="coll-intro">Собирайте свои подборки: «На Новый год», «Посмотреть с друзьями», «Весь Нолан».
      Фильм добавляется в коллекцию из его окна — кнопкой <b>«В коллекцию»</b>.</div>`;
  $$('.coll[data-id]', box).forEach(b => b.onclick = () => { S.coll = b.dataset.id; render(); window.scrollTo({ top: 0 }); });
}

// создание и правка коллекции — в том же окне, что и редактор фильма
function openCollEditor(c) {
  const isNew = !c;
  editor.innerHTML = `<div class="backdrop"></div>
    <div class="sheet form coll-form">
      <button class="x" title="Закрыть (Esc)">✕</button>
      <h2>${isNew ? 'Новая коллекция' : 'Изменить коллекцию'}</h2>
      <label class="field"><span>Название *</span><input name="cname" maxlength="60" value="${esc(c ? c.name : '')}" placeholder="Например, «На Новый год»" autocomplete="off"></label>
      <label class="field"><span>Описание — по желанию</span><textarea name="cdesc" maxlength="300" placeholder="Для чего эта подборка">${esc(c ? c.desc : '')}</textarea></label>
      <div class="foot">${isNew ? '' : '<button class="btn danger" data-act="cdel">Удалить</button><span class="sp"></span>'}
        <button class="btn" data-act="cancel">Отмена</button><button class="btn grad" data-act="csave">${isNew ? 'Создать' : 'Сохранить'}</button></div>
    </div>`;
  const close = () => editor.classList.remove('open');
  $('.x', editor).onclick = $('.backdrop', editor).onclick = $('[data-act="cancel"]', editor).onclick = close;
  const nameIn = $('[name="cname"]', editor);
  const save = () => {
    const name = nameIn.value.trim(), desc = $('[name="cdesc"]', editor).value.trim();
    if (!name) { nameIn.focus(); toast('Введите название коллекции'); return; }
    if (isNew) c = newColl(name, desc);
    else { Object.assign(c, { name, desc }); collsChanged(); }
    close();
    // новая коллекция сразу открывается — там подсказка, как добавить фильмы
    if (S.view === 'coll') { S.coll = c.id; render(); }
    toast(isNew ? `🗂 Коллекция «${name}» создана` : 'Сохранено');
  };
  $('[data-act="csave"]', editor).onclick = save;
  nameIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
  const del = $('[data-act="cdel"]', editor);
  if (del) del.onclick = () => {
    if (!confirm(`Удалить коллекцию «${c.name}»?\nСами фильмы и оценки останутся.`)) return;
    S.colls = S.colls.filter(x => x !== c);
    if (S.coll === c.id) S.coll = null;
    collsChanged(); close(); render();
    toast('Коллекция удалена');
  };
  editor.classList.add('open');
  setTimeout(() => nameIn.focus(), 100);
}

// список коллекций в окне фильма: галочки и создание новой прямо отсюда
function paintCollPick(m) {
  const box = $('.coll-pick', detail);
  if (!box) return;
  box.innerHTML = `<div class="cp-h">Коллекции</div>
    ${S.colls.length ? `<div class="cp-list">${S.colls.map(c => `<label class="cp-row"><input type="checkbox" data-c="${esc(c.id)}" ${c.ids.includes(m.id) ? 'checked' : ''}>
      <span class="cp-box"></span><span class="cp-name">${esc(c.name)}</span><small>${c.ids.length}</small></label>`).join('')}</div>`
    : '<div class="cp-none">Коллекций пока нет — создайте первую</div>'}
    <div class="cp-new"><input placeholder="Новая коллекция…" maxlength="60" autocomplete="off"><button class="btn sm accent">Создать</button></div>`;
  $$('[data-c]', box).forEach(i => i.onchange = () => {
    const c = S.colls.find(x => x.id === i.dataset.c);
    if (!c) return;
    c.ids = i.checked ? [...new Set([...c.ids, m.id])] : c.ids.filter(id => id !== m.id);
    collsChanged(); paintCollPick(m); updateHeart(m);
    toast(i.checked ? `🗂 Добавлено в «${c.name}»` : `Убрано из «${c.name}»`);
  });
  const inp = $('.cp-new input', box);
  const make = () => {
    const name = inp.value.trim();
    if (!name) { inp.focus(); return; }
    newColl(name, '', [m.id]);
    paintCollPick(m); updateHeart(m);
    toast(`🗂 Коллекция «${name}» создана`);
  };
  $('.cp-new .btn', box).onclick = make;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); make(); } });
}

// сетка дорисовывается порциями при прокрутке: в DOM только то, до чего дошёл пользователь
const PAGE = 60;
let shown = 0;
const gridMore = document.createElement('div');
gridMore.className = 'grid-more';
grid.after(gridMore);
function showMore() {
  const next = S.list.slice(shown, shown + PAGE);
  if (!next.length) return false;
  const els = next.map(cardOf);
  els.forEach(el => { el.classList.remove('in'); el.style.removeProperty('--d'); reveal.observe(el); });
  grid.append(...els);
  shown += next.length;
  return true;
}
// догружаем, пока низ сетки ближе полутора экранов
function fillGrid() {
  if (grid.classList.contains('hidden')) return;
  while (shown < S.list.length && gridMore.getBoundingClientRect().top < innerHeight * 2.5 && showMore());
}
new IntersectionObserver(es => { if (es[0].isIntersecting) fillGrid(); }, { rootMargin: '0px 0px 150% 0px' }).observe(gridMore);

function buildPills() {
  const items = [{ k: 'any', name: 'Любая' }, ...TIERS.map((t, i) => ({ k: i, name: t.name, t })), { k: 'none', name: 'Без оценки' }];
  $('#tiers').innerHTML = items.map(it => `<button class="pill ${it.t ? '' : 'plain'}" data-k="${it.k}"
      ${it.t ? `style="--c1:${it.t.c1};--c2:${it.t.c2}"` : ''}>${it.t ? '<span class="dot"></span>' : ''}${it.name}<span class="n">0</span></button>`).join('');
  $$('#tiers .pill').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    S.tier = (k === 'any' || k === 'none') ? k : +k;
    render();
  });
}

function updatePills() {
  const base = S.movies.filter(m => matches(m, true));
  $$('#tiers .pill').forEach(b => {
    const k = b.dataset.k;
    const n = k === 'any' ? base.length : k === 'none' ? base.filter(m => ov(m) < 0).length
      : base.filter(m => { const s = ov(m); return s >= 0 && tierIdx(s) === +k; }).length;
    b.querySelector('.n').textContent = n;
    b.classList.toggle('on', String(S.tier) === k);
  });
}

function buildGenres() {
  const counts = {};
  S.movies.forEach(m => m.genres.forEach(g => counts[g] = (counts[g] || 0) + 1));
  const list = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b, 'ru'));
  if (S.genre && !counts[S.genre]) S.genre = null;
  $('#genres').innerHTML = `<button class="chip ${S.genre ? '' : 'on'}" data-g="">Все жанры</button>` +
    list.map(g => `<button class="chip ${S.genre === g ? 'on' : ''}" data-g="${esc(g)}">${esc(g)}<small>${counts[g]}</small></button>`).join('');
  $$('#genres .chip').forEach(b => b.onclick = () => {
    S.genre = b.dataset.g || null;
    $$('#genres .chip').forEach(x => x.classList.toggle('on', x === b));
    render();
  });
}

function buildSort() {
  // «Под настроение» есть в меню, только пока выбрана подборка
  $('#sortMenu').innerHTML = SORTS.filter(([k]) => k !== 'mood' || S.mood).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
  const sync = () => {
    $('#sortLabel').textContent = SORTS.find(s => s[0] === S.sort)[1];
    $$('#sortMenu button').forEach(b => b.classList.toggle('on', b.dataset.k === S.sort));
  };
  $$('#sortMenu button').forEach(b => b.onclick = () => { S.sort = b.dataset.k; keep('kc_sort', S.sort); sync(); $('#sortDd').classList.remove('open'); render(); });
  $('#sortBtn').onclick = e => { e.stopPropagation(); ddToggle('#sortDd'); };
  sync();
}

// открыто только одно выпадающее меню; клик мимо закрывает все
const ddToggle = sel => $$('.dd').forEach(d => d.classList.toggle('open', d.matches(sel) && !d.classList.contains('open')));
document.addEventListener('click', e => { if (!e.target.closest('.dd-menu')) $$('.dd').forEach(d => d.classList.remove('open')); });
// на телефоне меню — панель снизу экрана: под ней затемнение, панель можно смахнуть вниз
new MutationObserver(() => document.documentElement.classList.toggle('dd-on', !!$('.dd.open')))
  .observe($('#filters'), { subtree: true, attributes: true, attributeFilter: ['class'] });
$$('.dd-menu').forEach(menu => {
  let y0 = 0, dy = 0, drag = false;
  menu.addEventListener('touchstart', e => { drag = menu.scrollTop <= 0 && e.touches.length === 1; y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  menu.addEventListener('touchmove', e => {
    if (!drag) return;
    dy = e.touches[0].clientY - y0;
    if (dy > 0) { menu.style.transition = 'none'; menu.style.transform = `translateY(${dy}px)`; }
  }, { passive: true });
  menu.addEventListener('touchend', () => {
    if (!drag) return;
    drag = false; menu.style.transition = ''; menu.style.transform = '';
    if (dy > 70) menu.closest('.dd').classList.remove('open');
  }, { passive: true });
});

// фильтры, кроме поиска и фильмографии, — для кнопки «Сбросить фильтры»
const filtersOn = () => S.tier !== 'any' || !!S.genre || !!S.imdbMin || !!S.country || !yearsAll();
$('#resetF').onclick = () => {
  Object.assign(S, { tier: 'any', genre: null, imdbMin: 0, country: null, y1: S.yMin, y2: S.yMax });
  buildGenres(); buildYears(); syncImdb(); syncCountry();
  render();
};

/* ---------- телефон: меньше кнопок на главном экране ---------- */
// фильтры (категории, IMDb, страна, годы) уезжают в панель снизу; на экране остаются кнопка «Фильтры», сортировка и жанры
const phoneMQ = matchMedia('(max-width: 640px)');
const filtersEl = $('#filters');
function placeForPhone() {
  if (phoneMQ.matches) $('#mBar').append($('#sortDd'), $('.genres-box'));
  else { filtersEl.classList.remove('open'); $('#filters .tb-row').append($('#sortDd')); $('.genres-wrap').prepend($('.genres-box')); }
}
phoneMQ.addEventListener('change', placeForPhone);
placeForPhone();
const setFilt = on => filtersEl.classList.toggle('open', on);
new MutationObserver(() => document.documentElement.classList.toggle('filt-on', filtersEl.classList.contains('open')))
  .observe(filtersEl, { attributes: true, attributeFilter: ['class'] });
$('#mFilt').onclick = e => { e.stopPropagation(); setFilt(true); };
$('#mFiltReset').onclick = () => $('#resetF').onclick();
$('#mFiltDone').onclick = () => {
  setFilt(false);
  requestAnimationFrame(() => $('#sectHead').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
};
// нажатие на затемнение: сначала закрывается открытый список, потом сама панель
$('#ddScrim').addEventListener('click', () => { if (!$('.dd.open')) setFilt(false); });
// панель смахивается вниз за заголовок
(() => {
  let y0 = 0, dy = 0, drag = false;
  filtersEl.addEventListener('touchstart', e => { drag = filtersEl.scrollTop <= 0 && !!e.target.closest('.m-sheet-h'); y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  filtersEl.addEventListener('touchmove', e => { if (!drag) return; dy = e.touches[0].clientY - y0; if (dy > 0) { filtersEl.style.transition = 'none'; filtersEl.style.transform = `translateY(${dy}px)`; } }, { passive: true });
  filtersEl.addEventListener('touchend', () => { if (!drag) return; drag = false; filtersEl.style.transition = filtersEl.style.transform = ''; if (dy > 70) setFilt(false); }, { passive: true });
})();
function syncMobileFilters() {
  const n = (S.tier !== 'any') + !!S.imdbMin + !!S.country + !yearsAll();
  $('#mFiltN').textContent = n;
  $('#mFiltN').classList.toggle('hidden', !n);
  $('#mFilt').classList.toggle('set', !!n);
  $('#mFiltReset').classList.toggle('hidden', !filtersOn());
  $('#mFiltDone').textContent = S.list.length ? `Показать ${S.list.length} ${plural(S.list.length, 'фильм', 'фильма', 'фильмов')}` : 'Ничего не нашлось';
}

// меню «Ещё»: игры, добавить фильм, тема, настройки
const moreSheet = $('#moreSheet');
const syncMoreTheme = () => {
  const light = document.documentElement.dataset.theme === 'light';
  const t = $('#mThemeT', moreSheet), s = $('#mThemeS', moreSheet);
  if (t) t.textContent = light ? 'Тёмная тема' : 'Светлая тема';
  if (s) s.textContent = light ? 'Сейчас включена светлая' : 'Сейчас включена тёмная';
};
$('#moreBtn').onclick = () => { syncMoreTheme(); moreSheet.classList.add('open'); };
moreSheet.addEventListener('click', e => {
  const b = e.target.closest('[data-more]');
  if (!b && !e.target.closest('.msheet-scrim')) return;
  moreSheet.classList.remove('open');
  if (!b) return;
  if (b.dataset.more === 'games') openGames();
  else if (b.dataset.more === 'add') openEditor(null);
  else if (b.dataset.more === 'theme') setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light', e);
  else if (b.dataset.more === 'settings') openSettings();
});

function buildImdb() {
  $('#imdbMenu').innerHTML = IMDB_MIN.map(([v, n]) => `<button data-v="${v}">${n}</button>`).join('');
  syncImdb = () => {
    $('#imdbLabel').textContent = S.imdbMin ? S.imdbMin + '+' : '';
    $('#imdbDd').classList.toggle('set', !!S.imdbMin);
    $$('#imdbMenu button').forEach(b => b.classList.toggle('on', +b.dataset.v === S.imdbMin));
  };
  $$('#imdbMenu button').forEach(b => b.onclick = () => { S.imdbMin = +b.dataset.v; syncImdb(); $('#imdbDd').classList.remove('open'); render(); });
  $('#imdbBtn').onclick = e => { e.stopPropagation(); ddToggle('#imdbDd'); };
  syncImdb();
}
let syncImdb = () => { }, syncCountry = () => { };

// страны — по числу фильмов в каталоге; список пересобирается при добавлении своих фильмов
function buildCountry() {
  const counts = {};
  S.movies.forEach(m => (m.country || []).forEach(c => counts[c] = (counts[c] || 0) + 1));
  const list = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b, 'ru'));
  if (S.country && !counts[S.country]) S.country = null;
  $('#countryMenu').innerHTML = `<button data-c="">Все страны</button>` +
    list.map(c => `<button data-c="${esc(c)}">${esc(c)}<small>${counts[c]}</small></button>`).join('');
  syncCountry = () => {
    $('#countryLabel').textContent = S.country || 'Страна';
    $('#countryDd').classList.toggle('set', !!S.country);
    $$('#countryMenu button').forEach(b => b.classList.toggle('on', b.dataset.c === (S.country || '')));
  };
  $$('#countryMenu button').forEach(b => b.onclick = () => { S.country = b.dataset.c || null; syncCountry(); $('#countryDd').classList.remove('open'); render(); });
  $('#countryBtn').onclick = e => { e.stopPropagation(); ddToggle('#countryDd'); };
  syncCountry();
}

function moveTabInd() {
  const on = $('#tabs button.on'), ind = $('.tab-ind');
  // на телефоне и планшете индикатор — стеклянная капсула во всю кнопку
  const pad = matchMedia('(max-width: 1000px)').matches ? 0 : parseFloat(getComputedStyle(on).paddingLeft);
  const left = (on.offsetLeft + pad) + 'px';
  // капля на телефоне на ходу чуть растягивается, как жидкость
  if (pad === 0 && ind.style.left && ind.style.left !== left && !calm) {
    ind.classList.add('stretch'); clearTimeout(ind._st); ind._st = setTimeout(() => ind.classList.remove('stretch'), 260);
  }
  ind.style.left = left;
  ind.style.width = Math.max(0, on.offsetWidth - pad * 2) + 'px';
}

// фильмография: все фильмы человека из каталога, остальные фильтры сбрасываются, чтобы ничего не спряталось
function showPerson(name) {
  closeDetail();
  closeProfile();
  Object.assign(S, { person: name, mood: null, q: '', genre: null, tier: 'any', imdbMin: 0, country: null, y1: S.yMin, y2: S.yMax });
  if (S.sort === 'mood') { S.sort = sortBeforeMood && sortBeforeMood !== 'mood' ? sortBeforeMood : 'title'; buildSort(); }
  $('#q').value = '';
  S.qWords = [];
  S.qCompact = '';
  const qc = $('#qClear'); if (qc) qc.classList.add('hidden');
  buildGenres(); buildYears(); syncImdb(); syncCountry();
  if (S.view !== 'all') $('#tabs button[data-view="all"]').click(); else render();
  requestAnimationFrame(() => $('#sectHead').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
}
$('#personChip').onclick = () => { S.person = null; render(); };
$('#moodChip').onclick = () => setMood(null);

grid.addEventListener('click', e => {
  const c = e.target.closest('.card');
  if (c) openDetail(S.movies.find(m => m.id === c.dataset.id), $('.poster', c));
});

/* ================= карточка фильма ================= */
const detail = $('#detail');
const trailerM = $('#trailerM');
const validTrId = s => typeof s === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(s);
function closeTrailer() {
  if (!trailerM) return;
  trailerM.classList.remove('open');
  trailerM.innerHTML = '';
}
function openTrailer(m) {
  if (!m || !trailerM || !validTrId(m.tr)) return;
  const tid = encodeURIComponent(m.tr);
  trailerM.innerHTML = `<div class="backdrop"></div>
    <div class="sheet tr-box">
      <button class="x" title="Закрыть (Esc)">✕</button>
      <div class="tr-head">
        <div class="tr-ttl"><b>${esc(m.title)}</b>${m.year ? `<span>${m.year}</span>` : ''}</div>
        <a class="btn sm ghost tr-ext" href="https://rutube.ru/video/${tid}/" target="_blank" rel="noopener noreferrer">Открыть на Rutube ↗</a>
      </div>
      <div class="tr-stage">
        <iframe src="https://rutube.ru/play/embed/${tid}" title="Трейлер: ${esc(m.title)}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>
      </div>
    </div>`;
  $('.x', trailerM).onclick = closeTrailer;
  $('.backdrop', trailerM).onclick = closeTrailer;
  trailerM.classList.add('open');
}

function critRow(name, key) {
  const pips = Array.from({ length: 10 }, (_, i) => `<div class="pip" data-v="${i + 1}" style="--k:${i}"><b>${i + 1}</b></div>`).join('');
  return `<div class="crit ${key === 'manual' ? 'manual off' : ''}" data-key="${esc(key)}">
    <div class="cn">${esc(name)}${CRIT_INFO[key] ? `<span class="qi" tabindex="0" aria-label="Что это значит">?<span class="tip" role="tooltip">${CRIT_INFO[key]}</span></span>` : ''}</div><div class="pips">${pips}</div><div class="cv">—</div></div>`;
}

// «?» у критерия: наведение показывает подсказку, клик закрепляет, повторный клик или клик мимо — убирает
document.addEventListener('click', e => {
  const q = e.target.closest('.qi');
  $$('.qi.open').forEach(x => { if (x !== q) x.classList.remove('open'); });
  if (q && !e.target.closest('.tip')) q.classList.toggle('open');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.qi.open').forEach(x => x.classList.remove('open')); });

// имя — кнопка: открывает все фильмы этого человека в каталоге
const personLinks = list => list.length
  ? list.map(p => `<button class="plink" data-person="${esc(p)}" title="Все фильмы в каталоге">${esc(p)}</button>`).join(', ')
  : '—';

// прямые ссылки на страницу фильма в онлайн-кинотеатрах — только там, где фильм точно есть
// (okko, kp, ivi в movies.json: из Wikidata и проверенных страниц okko.tv)
function watchLinks(m) {
  const out = '<svg viewBox="0 0 24 24"><path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/></svg>';
  const links = [
    m.okko && ['Okko', /^https?:/.test(m.okko) ? m.okko : 'https://okko.tv/' + m.okko],
    m.kp && ['Кинопоиск', 'https://www.kinopoisk.ru/film/' + encodeURIComponent(m.kp) + '/'],
    // в базе только фильмы, которые на Иви можно смотреть, а не просто карточки с описанием
    m.ivi && ['Иви', 'https://www.ivi.tv/watch/' + encodeURIComponent(m.ivi)],
  ].filter(Boolean);
  if (!links.length) return '<span class="where-none">Нет ссылки для просмотра фильма, придётся Вам найти его самим</span>';
  return links.map(([n, u]) => `<a class="wlink" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${n}${out}</a>`).join('');
}

// трейлер: встроенный плеер Rutube (если собран id) + внешние ссылки на Кинопоиск, Rutube и VK Видео
function trailerLinks(m) {
  const q = encodeURIComponent(`${m.title} ${m.year || ''} трейлер`);
  const play = '<svg class="tr-play" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>';
  const out = '<svg viewBox="0 0 24 24"><path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/></svg>';
  const hasTr = validTrId(m.tr);
  const ext = [
    m.kp && ['Кинопоиск', 'https://www.kinopoisk.ru/film/' + encodeURIComponent(m.kp) + '/video/'],
    ['Rutube', hasTr ? `https://rutube.ru/video/${encodeURIComponent(m.tr)}/` : 'https://rutube.ru/search/?query=' + q],
    ['VK Видео', 'https://vkvideo.ru/?q=' + q],
  ].filter(Boolean).map(([n, u], i) =>
    `<a class="wlink${!hasTr && !i ? ' tr-main' : ''}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${!hasTr && !i ? play : ''}${n}${out}</a>`).join('');
  return (hasTr ? `<button type="button" class="wlink tr-main tr-in" data-tr-play="${esc(m.tr)}">${play}Смотреть трейлер</button>` : '') + ext;
}

/* ---------- похожие фильмы: считаются на месте, без интернета ---------- */
function similarTo(m, n = 14) {
  const g = new Set(m.genres.filter(x => x !== 'Сериал')), dirs = new Set(people(m.director)), acts = new Set(m.actors);
  const ser = isSeries(m), c0 = (m.country || [])[0], res = [];
  for (const o of S.movies) {
    if (o === m || o.id === m.id) continue;
    const shared = o.genres.filter(x => g.has(x));
    const dir = people(o.director).find(d => dirs.has(d));
    const act = o.actors.filter(a => acts.has(a));
    if (!dir && !act.length && shared.length < Math.min(2, g.size)) continue;
    // общие жанры важнее, если их доля высокая: «драма» одна на двоих — слабая связь, «фантастика+драма+приключения» — сильная
    let s = shared.length * 1.2 + 4 * shared.length / Math.max(g.size, o.genres.length, 1);
    if (dir) s += 3.5;
    s += Math.min(act.length, 3) * 1.6;
    if (m.year && o.year) { const d = Math.abs(m.year - o.year); s += d <= 3 ? 1.2 : d <= 8 ? .7 : d <= 15 ? .3 : 0; }
    if (c0 && (o.country || [])[0] === c0) s += .8;
    if (isSeries(o) !== ser) s -= 3;
    if (o.imdb) s += (o.imdb - 6.5) * .6;
    const why = dir ? 'Тот же режиссёр' : act.length ? act[0] : shared.slice(0, 2).join(' · ');
    res.push([s, o, why]);
  }
  return res.sort((a, b) => b[0] - a[0]).slice(0, n);
}

function similarHTML(m) {
  const list = similarTo(m);
  if (!list.length) return '';
  return `<div class="similar"><div class="sim-h"><h3>Похожие фильмы</h3><span>по жанрам, режиссёру и актёрам</span></div>
    <div class="sim-box"><div class="sim-row">${list.map(([, o, why]) => `<button class="sim" data-sim="${esc(o.id)}">
      <div class="sim-p">${posterHTML(o, false)}</div>
      <b>${esc(o.title)}</b><small>${o.year || ''}${o.imdb ? ' · IMDb ' + o.imdb.toFixed(1) : ''}</small><em>${esc(why)}</em>
    </button>`).join('')}</div></div></div>`;
}

// горизонтальная лента без полосы прокрутки: круглые стрелки по краям (видны при наведении,
// только в ту сторону, куда ещё можно листать) и прокрутка колесом мыши
function rowNav(row) {
  if (!row || row._nav) return;
  row._nav = true;
  const host = row.parentElement;
  host.classList.add('nav-host');
  const mk = (dir, d) => {
    const b = document.createElement('button');
    b.className = 'row-arrow ' + dir;
    b.title = dir === 'prev' ? 'Назад' : 'Дальше';
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
    b.onclick = () => row.scrollBy({ left: (dir === 'prev' ? -1 : 1) * row.clientWidth * .8, behavior: calm ? 'auto' : 'smooth' });
    host.append(b);
    return b;
  };
  const prev = mk('prev', 'm14.5 6-6 6 6 6'), next = mk('next', 'm9.5 6 6 6-6 6');
  const upd = () => {
    const max = row.scrollWidth - row.clientWidth - 4;
    prev.classList.toggle('on', row.scrollLeft > 4);
    next.classList.toggle('on', row.scrollLeft < max);
    host.classList.toggle('at-end', row.scrollLeft >= max);
  };
  row.addEventListener('scroll', upd, { passive: true });
  new ResizeObserver(upd).observe(row);
  new MutationObserver(upd).observe(row, { childList: true });
  row.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || row.scrollWidth <= row.clientWidth) return;
    e.preventDefault(); row.scrollLeft += e.deltaY;
  }, { passive: false });
  upd();
}

/* ---------- журнал просмотров и прогресс сериала ---------- */
// даты хранятся как «ГГГГ-ММ-ДД» по местному времени
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayFmt = k => new Date(k + 'T00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });

function seriesMeta(m) {
  const ss = isSeries(m) && Array.isArray(m.seasons) ? m.seasons : null;
  if (!ss || !ss.length) return null;
  return { count: ss.length, maxEp: ss.reduce((a, s) => a + (s.ep || 0), 0), list: ss };
}
function detailSubHTML(m) {
  const sm = seriesMeta(m);
  const parts = [
    m.orig && m.orig !== m.title ? esc(m.orig) : '',
    m.year || '',
    sm ? `${sm.count} ${plural(sm.count, 'сезон', 'сезона', 'сезонов')}` : '',
    sm && sm.maxEp ? `макс. ${sm.maxEp} ${plural(sm.maxEp, 'серия', 'серии', 'серий')}` : '',
    m.min ? runTxt(m) : '',
  ].filter(Boolean).join(' · ');
  return parts + imdbTag(m);
}
function seasonPosterHTML(m, s) {
  if (m.custom && s.url) {
    return `<div class="poster" style="--h:${hue(m.title + s.n)}">
      <img src="${esc(s.url)}" data-fallback-src="${esc(purl(m))}" loading="lazy" decoding="async" alt="">
      <div class="ph">Сезон ${s.n}</div>
    </div>`;
  }
  if (s.img) {
    const pid = `${m.id}__s${s.n}`;
    const remote = !!(remoteBase && remoteIds.has(pid));
    const src = remote ? remoteUrl(pid) : '../posters/' + encodeURIComponent(pid) + '.jpg';
    return `<div class="poster" style="--h:${hue(m.title + s.n)}">
      <img data-id="${esc(pid)}" src="${src}"${remote ? ' crossorigin="anonymous" data-remote="1"' : ''} data-fallback-src="${esc(purl(m))}" loading="lazy" decoding="async" alt="">
      <div class="ph">Сезон ${s.n}</div>
    </div>`;
  }
  return `<div class="poster" style="--h:${hue(m.title + s.n)}">
    <img data-id="${esc(m.id)}" src="${purl(m)}"${isRemote(m) ? ' crossorigin="anonymous" data-remote="1"' : ''} loading="lazy" decoding="async" alt="">
    <div class="ph">Сезон ${s.n}</div>
    <span class="sp-tag">S${s.n}</span>
  </div>`;
}
function seasonsSectionHTML(m) {
  const sm = seriesMeta(m);
  if (!sm) return '';
  return `<div class="d-seasons">
    <div class="ds-h">
      <div class="ds-ht">
        <h3>Сезоны</h3>
        <span class="ds-stat">${sm.count} ${plural(sm.count, 'сезон', 'сезона', 'сезонов')} · максимум ${sm.maxEp} ${plural(sm.maxEp, 'серия', 'серии', 'серий')}</span>
      </div>
      <button type="button" class="ds-all on" data-s-pick="all">Весь сериал<b class="ds-all-sc"></b></button>
    </div>
    <div class="sim-box"><div class="sim-row ds-row">
      ${sm.list.map(s => `<button type="button" class="s-card" data-s-pick="${s.n}">
        <div class="s-p">${seasonPosterHTML(m, s)}<span class="s-sc-slot"></span></div>
        <b>Сезон ${s.n}</b>
        ${s.name ? `<span class="s-name" title="${esc(s.name)}">${esc(s.name)}</span>` : ''}
        <small>${s.ep} ${plural(s.ep, 'серия', 'серии', 'серий')}${s.year ? ' · ' + s.year : ''}</small>
      </button>`).join('')}
    </div></div>
    <div class="ds-chart hidden"></div>
  </div>`;
}

function watchedEpisodesCount(sm, r) {
  if (!sm || !r) return 0;
  if (r.done) return sm.maxEp;
  const sn = r.seasons || 0, ep = r.ep || 0;
  if (!sn) return 0;
  let total = 0;
  for (const s of sm.list) {
    if (s.n < sn) total += s.ep;
    else if (s.n === sn) total += ep > 0 ? Math.min(ep, s.ep) : s.ep;
  }
  return Math.min(sm.maxEp, total);
}

function paintWatchLog(m) {
  const box = $('.wlog', detail);
  if (!box) return;
  const r = R(m.id) || {}, views = [...(r.views || [])].sort(), ss = r.seasons || 0, ep = r.ep || 0, sm = seriesMeta(m);
  const curS = sm && ss ? (sm.list.find(s => s.n === ss) || sm.list[0]) : null;
  const maxSeasonNum = sm ? sm.list[sm.list.length - 1].n : 0;
  const curEpMax = curS ? curS.ep : 0;
  const watchedEp = sm ? watchedEpisodesCount(sm, r) : 0;
  const epPct = sm && sm.maxEp ? Math.round(watchedEp / sm.maxEp * 100) : 0;
  const atVeryEnd = !!(sm && (r.done || (curS && curS.n === maxSeasonNum && ep >= curS.ep)));

  box.innerHTML = `${isSeries(m) ? `<div class="wl-row wl-series">
      <div class="wl-seg">
        <span class="wl-l">Сезон</span>
        <div class="stepper"><button data-ss="-1" title="Предыдущий сезон" ${ss ? '' : 'disabled'}>−</button><b>${ss}${sm ? `<em class="st-max">/${sm.count}</em>` : ''}</b><button data-ss="1" title="Следующий сезон" ${sm && ss >= maxSeasonNum ? 'disabled' : ''}>+</button></div>
      </div>
      ${sm ? `<div class="wl-seg">
        <span class="wl-l">Серия</span>
        <div class="stepper"><button data-ep="-1" title="Предыдущая серия" ${ss && (ep > 0 || ss > sm.list[0].n) ? '' : 'disabled'}>−</button><b>${ep}${curEpMax ? `<em class="st-max">/${curEpMax}</em>` : ''}</b><button data-ep="1" title="Следующая серия" ${atVeryEnd ? 'disabled' : ''}>+</button></div>
        <button type="button" class="btn sm accent wl-plus" data-ep-next ${atVeryEnd ? 'disabled' : ''}>+1 серия</button>
      </div>` : `<span class="wl-h">${plural(ss, 'сезон посмотрен', 'сезона посмотрено', 'сезонов посмотрено')}</span>`}
      <label class="switch"><input type="checkbox" data-done ${r.done ? 'checked' : ''}><span class="tr"></span>Досмотрел до конца</label>
    </div>
    ${sm && (ss || r.done) ? `<div class="wl-epbar">
      <div class="wl-eptrack"><i style="width:${epPct}%"></i></div>
      <span>${r.done ? `✓ Все ${sm.maxEp} ${plural(sm.maxEp, 'серия просмотрена', 'серии просмотрены', 'серий просмотрено')}` : `${ss ? `S${String(ss).padStart(2, '0')}${ep ? `E${String(ep).padStart(2, '0')}` : ''} · ` : ''}${watchedEp} из ${sm.maxEp} ${plural(sm.maxEp, 'серии', 'серий', 'серий')} (${epPct}%)`}</span>
    </div>` : ''}` : ''}
    <div class="wl-row"><span class="wl-l">Просмотры</span>
      <div class="wl-views">${views.length ? views.map(v => `<span class="vchip">${dayFmt(v)}<button data-vdel="${v}" title="Убрать">✕</button></span>`).join('') : '<span class="wl-h">ещё не отмечали</span>'}</div>
      <button class="btn sm" data-vadd>+ Сегодня</button>
      <input type="date" class="vdate" max="${dayKey()}" title="Отметить просмотр в другой день">
    </div>
    ${views.length > 1 ? `<div class="wl-h wl-re">↻ Пересмотрено ${views.length - 1} ${plural(views.length - 1, 'раз', 'раза', 'раз')}</div>` : ''}`;

  const done = msg => { const rr = R(m.id); if (rr) touch(rr); paintWatchLog(m); const c = cards.get(m.id); if (c) badges(c, m); if (msg) toast(msg); };
  $$('[data-ss]', box).forEach(b => b.onclick = () => {
    const rr = getR(m.id), d = +b.dataset.ss;
    if (sm) {
      const curIdx = sm.list.findIndex(s => s.n === (rr.seasons || 0));
      if (d > 0) {
        const nextS = sm.list[curIdx >= 0 ? Math.min(sm.list.length - 1, curIdx + 1) : 0];
        rr.seasons = nextS.n;
        if (rr.ep > nextS.ep) rr.ep = nextS.ep;
      } else {
        if (curIdx > 0) {
          const prevS = sm.list[curIdx - 1];
          rr.seasons = prevS.n;
          if (rr.ep > prevS.ep) rr.ep = prevS.ep;
        } else {
          rr.seasons = 0; rr.ep = 0;
        }
        rr.done = false;
      }
    } else {
      rr.seasons = Math.max(0, (rr.seasons || 0) + d);
      if (!rr.seasons) { rr.ep = 0; rr.done = false; }
    }
    done();
  });
  const stepEpisode = (d, quickBtn = false) => {
    if (!sm) return;
    const rr = getR(m.id);
    const curSIdx = sm.list.findIndex(s => s.n === (rr.seasons || 0));
    if (d > 0) {
      if (!rr.seasons || curSIdx < 0) {
        rr.seasons = sm.list[0].n;
        rr.ep = 1;
        rr.done = false;
        done(`▶ S${String(rr.seasons).padStart(2, '0')}E01`);
        return;
      }
      const sObj = sm.list[curSIdx];
      const curEp = rr.ep || 0;
      if (quickBtn && curEp === 0) {
        if (curSIdx + 1 < sm.list.length) {
          const ns = sm.list[curSIdx + 1];
          rr.seasons = ns.n; rr.ep = 1; rr.done = false;
          done(`▶ Сезон ${ns.n} · Серия 1`);
        } else {
          rr.ep = sObj.ep; rr.done = true;
          done('✓ Все серии просмотрены');
        }
        return;
      }
      if (curEp < sObj.ep) {
        rr.ep = curEp + 1;
        rr.done = false;
        const msg = rr.ep === sObj.ep && curSIdx === sm.list.length - 1 ? '✓ Последняя серия!' : '';
        if (rr.ep === sObj.ep && curSIdx === sm.list.length - 1) rr.done = true;
        done(msg);
      } else if (curSIdx + 1 < sm.list.length) {
        const ns = sm.list[curSIdx + 1];
        rr.seasons = ns.n; rr.ep = 1; rr.done = false;
        done(`▶ Сезон ${ns.n} · Серия 1`);
      } else {
        rr.done = true;
        done('✓ Сериал досмотрен');
      }
    } else {
      if (!rr.seasons || curSIdx < 0) return;
      rr.done = false;
      const sObj = sm.list[curSIdx];
      const curEp = rr.ep || 0;
      if (curEp > 1) rr.ep = curEp - 1;
      else if (curEp === 1) {
        if (curSIdx > 0) {
          const ps = sm.list[curSIdx - 1];
          rr.seasons = ps.n; rr.ep = ps.ep;
        } else {
          rr.ep = 0; rr.seasons = 0;
        }
      } else if (curSIdx > 0) {
        const ps = sm.list[curSIdx - 1];
        rr.seasons = ps.n; rr.ep = ps.ep;
      } else {
        rr.seasons = 0; rr.ep = 0;
      }
      done();
    }
  };
  $$('[data-ep]', box).forEach(b => b.onclick = () => stepEpisode(+b.dataset.ep, false));
  const nextEpBtn = $('[data-ep-next]', box);
  if (nextEpBtn) nextEpBtn.onclick = () => stepEpisode(1, true);
  const dn = $('[data-done]', box);
  if (dn) dn.onchange = () => {
    const rr = getR(m.id);
    rr.done = dn.checked;
    if (dn.checked && sm && (!rr.seasons || !rr.ep)) {
      const last = sm.list[sm.list.length - 1];
      rr.seasons = last.n; rr.ep = last.ep;
    }
    done(dn.checked ? '✓ Сериал досмотрен' : '');
  };
  const add = k => {
    const rr = getR(m.id);
    if ((rr.views || []).includes(k)) { toast('Этот просмотр уже отмечен'); return; }
    rr.views = [...(rr.views || []), k];
    done(rr.views.length > 1 ? '↻ Пересмотр отмечен' : '🎬 Просмотр отмечен');
  };
  $('[data-vadd]', box).onclick = () => add(dayKey());
  $('.vdate', box).onchange = e => { if (e.target.value) add(e.target.value); };
  $$('[data-vdel]', box).forEach(b => b.onclick = () => {
    const rr = getR(m.id), i = rr.views.indexOf(b.dataset.vdel);
    if (i >= 0) rr.views.splice(i, 1);
    done();
  });
}

let activeSeason = null, flushDetailNote = null;
function targetRating(m, seasonNum, create = false) {
  if (seasonNum == null) return create ? getR(m.id) : R(m.id);
  const rr = create ? getR(m.id) : R(m.id);
  if (!rr) return null;
  const k = String(seasonNum);
  if (!create) return rr.seasonRatings ? rr.seasonRatings[k] : null;
  if (!rr.seasonRatings) rr.seasonRatings = {};
  return rr.seasonRatings[k] || (rr.seasonRatings[k] = { scores: {}, manual: 0, comment: '' });
}

function paintSeasonBadges(m) {
  const box = $('.d-seasons', detail);
  if (!box) return;
  const r = R(m.id);
  $$('.s-card', box).forEach(card => {
    const sn = card.dataset.sPick;
    const sr = r && r.seasonRatings && r.seasonRatings[sn];
    const sc = seasonOverall(sr);
    const slot = $('.s-sc-slot', card);
    if (!slot) return;
    if (sc >= 0) {
      const t = TIERS[tierIdx(sc)];
      slot.innerHTML = `<div class="score" style="--t1:${t.c1};--t2:${t.c2}" title="${t.name}">${fmt(sc)}</div>`;
    } else slot.innerHTML = '';
    card.classList.toggle('on', activeSeason != null && +sn === activeSeason);
  });
  const allBtn = $('.ds-all', box), allSc = $('.ds-all-sc', box);
  if (allSc) {
    const own = ratingOwnScore(r), savg = seasonAvg(r), sc = own >= 0 ? own : savg;
    if (sc >= 0) {
      const t = TIERS[tierIdx(sc)];
      allSc.textContent = (own < 0 ? 'ср. ' : '') + fmt(sc);
      allSc.style.setProperty('--t1', t.c1);
      allSc.classList.add('on');
    } else {
      allSc.textContent = '';
      allSc.classList.remove('on');
    }
  }
  if (allBtn) allBtn.classList.toggle('on', activeSeason == null);
  paintSeasonChart(m);
}

function paintSeasonChart(m) {
  const box = $('.d-seasons', detail);
  const el = box && $('.ds-chart', box);
  if (!el) return;
  const sm = seriesMeta(m);
  if (!sm || sm.list.length < 2) { el.innerHTML = ''; el.classList.add('hidden'); return; }
  const r = R(m.id);
  const pts = sm.list.map(s => ({
    s,
    sc: seasonOverall(r && r.seasonRatings && r.seasonRatings[String(s.n)])
  }));
  const rated = pts.filter(p => p.sc >= 0);
  if (rated.length < 2) {
    el.innerHTML = `<div class="ds-chart-hint">Оцените минимум 2 сезона, чтобы увидеть график динамики оценок</div>`;
    el.classList.remove('hidden');
    return;
  }
  el.classList.remove('hidden');
  let best = rated[0], worst = rated[0];
  for (const p of rated) {
    if (p.sc > best.sc) best = p;
    if (p.sc < worst.sc) worst = p;
  }
  const avg = Math.round(rated.reduce((a, p) => a + p.sc, 0) / rated.length * 10) / 10;
  const n = pts.length;
  const stepX = 46, padX = 26, W = Math.max(280, padX * 2 + Math.max(0, n - 1) * stepX);
  const H = 128, topY = 20, botY = 100;
  const xAt = i => n === 1 ? W / 2 : padX + i * ((W - padX * 2) / (n - 1));
  const yAt = sc => botY - ((Math.max(1, Math.min(10, sc)) - 1) / 9) * (botY - topY);

  let segs = [], curSeg = [];
  pts.forEach((p, i) => {
    const x = xAt(i);
    if (p.sc >= 0) curSeg.push([x, yAt(p.sc), p]);
    else if (curSeg.length) { segs.push(curSeg); curSeg = []; }
  });
  if (curSeg.length) segs.push(curSeg);

  const uid = 'dc_' + m.id.replace(/[^a-z0-9]/gi, '');
  const gridY = [10, 7, 4, 1].map(v => {
    const y = yAt(v).toFixed(1);
    return `<line x1="16" y1="${y}" x2="${W}" y2="${y}" class="dc-grid"/><text x="2" y="${+y + 3}" class="dc-ylbl">${v}</text>`;
  }).join('');

  const paths = segs.map(seg => {
    if (seg.length < 2) return '';
    const linePts = seg.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const areaPts = `${seg[0][0].toFixed(1)},${botY} ${linePts} ${seg[seg.length - 1][0].toFixed(1)},${botY}`;
    return `<polygon points="${areaPts}" fill="url(#${uid})" class="dc-area"/><polyline points="${linePts}" class="dc-line"/>`;
  }).join('');

  let bridges = '';
  for (let i = 0; i < segs.length - 1; i++) {
    const a = segs[i][segs[i].length - 1], b = segs[i + 1][0];
    bridges += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" class="dc-dash"/>`;
  }

  const nodes = pts.map((p, i) => {
    const x = xAt(i).toFixed(1);
    const active = activeSeason != null && p.s.n === activeSeason;
    if (p.sc < 0) {
      return `<g class="dc-pt empty${active ? ' on' : ''}" data-s-pick="${p.s.n}" role="button" tabindex="0">
        <title>Сезон ${p.s.n} — не оценён</title>
        <rect x="${+x - 16}" y="4" width="32" height="${H - 6}" fill="transparent"/>
        <circle cx="${x}" cy="${botY - 4}" r="3.5" class="dc-dot"/>
        <text x="${x}" y="${H - 6}" class="dc-xlbl">S${p.s.n}</text>
      </g>`;
    }
    const y = yAt(p.sc).toFixed(1);
    const t = TIERS[tierIdx(p.sc)];
    return `<g class="dc-pt${active ? ' on' : ''}" data-s-pick="${p.s.n}" style="--pt:${t.c1}" role="button" tabindex="0">
      <title>Сезон ${p.s.n}: ${fmt(p.sc)} (${t.name})</title>
      <rect x="${+x - 16}" y="4" width="32" height="${H - 6}" fill="transparent"/>
      <circle cx="${x}" cy="${y}" r="${active ? 6.5 : 5}" class="dc-dot"/>
      <text x="${x}" y="${Math.max(12, +y - 9)}" class="dc-val">${fmt(p.sc)}</text>
      <text x="${x}" y="${H - 6}" class="dc-xlbl">S${p.s.n}</text>
    </g>`;
  }).join('');

  el.innerHTML = `<div class="ds-chart-top">
      <span class="ds-chart-ttl">Динамика по сезонам</span>
      <div class="ds-chart-meta">
        <span>Ср.: <b>${fmt(avg)}</b></span>
        <span class="dc-best">Пик: <b>S${best.s.n} · ${fmt(best.sc)}</b></span>
        ${worst.s.n !== best.s.n ? `<span>Мин: <b>S${worst.s.n} · ${fmt(worst.sc)}</b></span>` : ''}
      </div>
    </div>
    <div class="ds-chart-scroll">
      <svg class="ds-svg" viewBox="0 0 ${W} ${H}" style="width:${W > 420 ? W + 'px' : '100%'}">
        <defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>
        </linearGradient></defs>
        ${gridY}${bridges}${paths}${nodes}
      </svg>
    </div>`;
}

function openDetail(m, from) {
  if (!m) return;
  if (flushDetailNote) { flushDetailNote(); flushDetailNote = null; }
  S.cur = m;
  activeSeason = null;
  const r = R(m.id);
  const idx = S.list.indexOf(m);
  const subHtml = detailSubHTML(m);
  detail.innerHTML = `
    <div class="backdrop"><div class="art" style="background-image:url('${purl(m)}')"></div></div>
    ${idx > 0 ? '<button class="navbtn prev" title="Предыдущий (←)">‹</button>' : ''}
    ${idx >= 0 && idx < S.list.length - 1 ? '<button class="navbtn next" title="Следующий (→)">›</button>' : ''}
    <div class="sheet">
      <button class="x" title="Закрыть (Esc)">✕</button>
      <div class="d-wrap">
        <div class="d-left">
          <div class="d-poster">${posterHTML(m, false)}</div>
          <div class="d-mhead">
            <div class="d-title">${esc(m.title)}</div>
            <div class="d-sub">${subHtml}</div>
          </div>
          <div class="d-actions">
            <button class="btn heart" data-act="fav"></button>
            <button class="btn watch" data-act="watch"></button>
            <button class="btn collb" data-act="coll" aria-expanded="false"></button>
            <button class="btn accent" data-act="share" title="Карточка-картинка с вашей оценкой">${ICON.share} Карточка</button>
            <div class="coll-pick hidden"></div>
            <button class="btn sm pmore" data-act="pmore">Сменить постер…</button>
            <button class="btn sm" data-act="web">Постер онлайн</button>
            <button class="btn sm" data-act="file">Постер из файла</button>
            ${m.custom ? '<button class="btn sm" data-act="edit">Изменить</button><button class="btn sm danger" data-act="del">Удалить</button>' : ''}
          </div>
        </div>
        <div class="d-right">
          <div class="d-title">${esc(m.title)}</div>
          <div class="d-sub">${subHtml}</div>
          <div class="d-chips">${m.genres.map(g => `<span>${esc(g)}</span>`).join('')}</div>
          ${moodsOf(m).length ? `<div class="d-moods">${moodsOf(m).filter(id => MOOD[id]).slice(0, 5).map(id => `<button data-mood="${id}" style="--c1:${MOOD[id].c1};--c2:${MOOD[id].c2}" title="Открыть подборку">${MOOD[id].e} ${esc(MOOD[id].name)}</button>`).join('')}</div>` : ''}
          <dl class="d-info">
            ${people(m.director).length ? `<dt>Режиссёр</dt><dd class="who">${personLinks(people(m.director))}</dd>` : ''}
            ${m.country && m.country.length ? `<dt>Страна</dt><dd>${m.country.map(esc).join(', ')}</dd>` : ''}
            ${m.actors && m.actors.length ? `<dt>${m.genres.includes('Мультфильм') ? 'Роли озвучивали' : 'В ролях'}</dt><dd class="actors">${personLinks(m.actors)}</dd>` : ''}
          </dl>
          ${aboutHTML(m)}
          <div class="where"><span class="where-l">Где смотреть</span>${watchLinks(m)}</div>
          <div class="where"><span class="where-l">Трейлер</span>${trailerLinks(m)}</div>
          <div class="wlog"></div>
          ${seasonsSectionHTML(m)}
          <div class="rate">
            <div>
              <div class="rate-head">
                <h3 id="rateTitle">Ваша оценка</h3>
                <button type="button" class="btn sm ghost hidden" id="rateWholeBtn">← Весь сериал</button>
              </div>
              <div class="hint" id="rateHint">${touchUI ? 'Нажмите на деление — поставить балл · повторное нажатие — убрать' : 'Клик — поставить балл · повторный клик или правая кнопка — убрать'}</div>
              ${CRIT.map(c => critRow(c, c)).join('')}
              <label class="switch"><input type="checkbox" id="manualSw"><span class="tr"></span>Поставить общую оценку вручную</label>
              ${critRow('Общая', 'manual')}
            </div>
            <div class="ring-box">
              <div class="ring">
                <svg viewBox="0 0 200 200"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" style="stop-color:var(--t1)"/><stop offset="1" style="stop-color:var(--t2)"/></linearGradient></defs>
                  <circle class="trk" cx="100" cy="100" r="86"/>
                  <circle class="prg" cx="100" cy="100" r="86" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C}"/></svg>
                <div class="num"><b>—</b><small>общая оценка</small></div>
              </div>
              <div class="tier-name none">Ещё не оценён</div>
            </div>
            <div class="scale">
              <div class="bars">${[...TIERS].reverse().map(t => `<div class="bar" style="--c1:${t.c1};--c2:${t.c2}"></div>`).join('')}</div>
              <div class="marker" style="left:0;opacity:0"></div>
              <div class="labels">${[...TIERS].reverse().map(t => `<div style="--c1:${t.c1}">${t.name}<small>${t.range}</small></div>`).join('')}</div>
            </div>
          </div>
          <div class="notes"><label>Заметки</label><textarea placeholder="Что запомнилось, с кем смотрели, что пересмотреть…">${esc(r ? r.comment : '')}</textarea></div>
          ${similarHTML(m)}
          ${idx >= 0 && S.list.length > 1 ? `<div class="d-mnav">
            <button type="button" class="btn sm ghost" data-mnav="-1" ${idx <= 0 ? 'disabled' : ''}>‹ Предыдущий</button>
            <span>${idx + 1} / ${S.list.length}</span>
            <button type="button" class="btn sm ghost" data-mnav="1" ${idx >= S.list.length - 1 ? 'disabled' : ''}>Следующий ›</button>
          </div>` : ''}
        </div>
      </div>
    </div>`;

  const sw = $('#manualSw', detail), manualRow = $('.crit.manual', detail);
  const notesTa = $('.notes textarea', detail), notesLbl = $('.notes label', detail);
  let noteDirty = false, noteTimer = null;
  const flushNote = () => {
    clearTimeout(noteTimer);
    if (!noteDirty) return;
    noteDirty = false;
    const val = notesTa.value;
    const existing = targetRating(m, activeSeason, false);
    if (!existing && !val.trim()) return;
    const rootR = getR(m.id);
    const tr = targetRating(m, activeSeason, true);
    if ((tr.comment || '') === val) return;
    tr.comment = val;
    touch(rootR);
  };
  flushDetailNote = flushNote;

  $$('.crit', detail).forEach(row => {
    const key = row.dataset.key;
    const val = () => { const tr = targetRating(m, activeSeason, false); return !tr ? 0 : key === 'manual' ? (tr.manual || 0) : ((tr.scores || {})[key] || 0); };
    const pips = $('.pips', row);
    pips.addEventListener('mousemove', e => { const p = e.target.closest('.pip'); if (p) paintRow(row, val(), +p.dataset.v); });
    pips.addEventListener('mouseleave', () => paintRow(row, val()));
    // сброс ручной оценки выключает и переключатель, иначе он остаётся включённым при пустой строке
    const syncManual = () => { if (key === 'manual' && !val()) { sw.checked = false; manualRow.classList.add('off'); } };
    pips.addEventListener('click', e => {
      const p = e.target.closest('.pip');
      if (!p) return;
      const v = +p.dataset.v;
      setScore(m, key, v === val() ? 0 : v);
      paintRow(row, val());
      syncManual();
      p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit');
    });
    pips.addEventListener('contextmenu', e => { e.preventDefault(); setScore(m, key, 0); paintRow(row, val()); syncManual(); });
  });

  sw.onchange = () => {
    const rootR = getR(m.id);
    const tr = targetRating(m, activeSeason, true);
    tr.manual = sw.checked ? Math.max(1, Math.round(autoAvg(tr) > 0 ? autoAvg(tr) : 7)) : 0;
    manualRow.classList.toggle('off', !sw.checked);
    paintRow(manualRow, tr.manual);
    touch(rootR); refreshScore(m);
  };

  notesTa.addEventListener('input', () => {
    noteDirty = true;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(flushNote, 400);
  });

  const selectTarget = (nextSeason, initial = false) => {
    if (!initial) flushNote();
    activeSeason = nextSeason;
    const tr = targetRating(m, activeSeason, false);
    const sm = seriesMeta(m);
    const sObj = activeSeason != null && sm ? sm.list.find(s => s.n === activeSeason) : null;
    const titleEl = $('#rateTitle', detail), hintEl = $('#rateHint', detail), wholeBtn = $('#rateWholeBtn', detail);
    const baseHint = touchUI ? 'Нажмите на деление — поставить балл · повторное нажатие — убрать' : 'Клик — поставить балл · повторный клик или правая кнопка — убрать';
    if (activeSeason == null) {
      titleEl.textContent = sm ? 'Оценка сериала' : 'Ваша оценка';
      const rCur = R(m.id);
      if (sm && ratingOwnScore(rCur) < 0 && seasonAvg(rCur) >= 0) {
        hintEl.textContent = 'Общая оценка считается как среднее по оценённым сезонам. Вы можете выбрать сезон выше или оценить весь сериал здесь.';
      } else if (sm && ratingOwnScore(rCur) >= 0) {
        hintEl.textContent = 'Оценка выставлена на весь сериал — оценки отдельных сезонов её не меняют. ' + baseHint;
      } else {
        hintEl.textContent = baseHint;
      }
      if (wholeBtn) wholeBtn.classList.add('hidden');
      if (notesLbl) notesLbl.textContent = 'Заметки';
    } else {
      titleEl.innerHTML = `Оценка · Сезон ${activeSeason}` + (sObj ? `<span class="rate-smeta">${sObj.ep} ${plural(sObj.ep, 'серия', 'серии', 'серий')}${sObj.year ? ' · ' + sObj.year : ''}</span>` : '');
      hintEl.textContent = baseHint;
      if (wholeBtn) wholeBtn.classList.remove('hidden');
      if (notesLbl) notesLbl.textContent = `Заметки · Сезон ${activeSeason}`;
    }
    $$('.crit', detail).forEach(row => {
      const key = row.dataset.key;
      const v = !tr ? 0 : key === 'manual' ? (tr.manual || 0) : ((tr.scores || {})[key] || 0);
      paintRow(row, v);
    });
    sw.checked = !!(tr && tr.manual > 0);
    manualRow.classList.toggle('off', !sw.checked);
    noteDirty = false;
    notesTa.value = tr ? (tr.comment || '') : '';
    paintSeasonBadges(m);
    refreshScore(m, initial);
  };

  const dsBox = $('.d-seasons', detail);
  if (dsBox) dsBox.addEventListener('click', e => {
    const b = e.target.closest('[data-s-pick]');
    if (!b) return;
    const v = b.dataset.sPick === 'all' ? null : +b.dataset.sPick;
    selectTarget(v);
    if (v != null && b.classList.contains('s-card')) {
      const rateEl = $('.rate', detail);
      const rect = rateEl.getBoundingClientRect();
      if (rect.top > innerHeight * 0.72 || rect.bottom < 0) {
        rateEl.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
      }
    }
  });
  const wholeBtn = $('#rateWholeBtn', detail);
  if (wholeBtn) wholeBtn.onclick = () => selectTarget(null);
  rowNav($('.ds-row', detail));

  $('.x', detail).onclick = closeDetail;
  $('.backdrop', detail).onclick = closeDetail;
  const prev = $('.navbtn.prev', detail), next = $('.navbtn.next', detail);
  if (prev) prev.onclick = () => step(-1);
  if (next) next.onclick = () => step(1);
  $$('[data-mnav]', detail).forEach(b => b.onclick = () => step(+b.dataset.mnav));
  $$('[data-act]', detail).forEach(b => b.onclick = () => action(m, b.dataset.act, b));
  const trBtn = $('[data-tr-play]', detail);
  if (trBtn) trBtn.onclick = () => openTrailer(m);
  $$('[data-person]', detail).forEach(b => b.onclick = () => showPerson(b.dataset.person));
  $$('[data-mood]', detail).forEach(b => b.onclick = () => { closeDetail(); setMood(b.dataset.mood, true); });
  $$('[data-sim]', detail).forEach(b => b.onclick = () => openDetail(S.movies.find(o => o.id === b.dataset.sim)));
  rowNav($('.sim-row', detail));
  paintWatchLog(m);

  updateHeart(m);
  selectTarget(null, true);
  setAccent(colors[m.id] || null);
  if (!detail.classList.contains('open')) {
    detail.classList.add('open');
    document.body.style.overflow = 'hidden';
    const sheet = $('.sheet', detail), t = flyFrom(sheet, from);
    if (t) sheet.animate([{ transform: t, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: EASE });
  }
}

function initials(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase(); }

function closeDetail() {
  closeTrailer();
  if (flushDetailNote) { flushDetailNote(); flushDetailNote = null; }
  const sheet = $('.sheet', detail), card = S.cur && cards.get(S.cur.id);
  const t = sheet && card && card.isConnected && flyFrom(sheet, $('.poster', card));
  if (t) sheet.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .55 }, { transform: t, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
  detail.classList.remove('open');
  if (!profileM || !profileM.classList.contains('open')) document.body.style.overflow = '';
  S.cur = null;
  activeSeason = null;
  setAccent(null);
  // в открытой коллекции фильм могли убрать или добавить — сетку обновляем после закрытия, а не во время листания
  if (S.view === 'coll' && curColl()) render();
  else if (S.view === 'all' && recsDirty) renderRecs();
  if (profileM && profileM.classList.contains('open')) refreshProfileView();
}

function step(d) {
  const i = S.list.indexOf(S.cur);
  if (i < 0) return;
  const m = S.list[i + d];
  if (m) openDetail(m);
}

function paintRow(row, value, preview) {
  const shown = preview || value;
  const t = TIERS[tierIdx(shown || 0)];
  row.style.setProperty('--t1', t.c1);
  row.style.setProperty('--t2', t.c2);
  $$('.pip', row).forEach(p => {
    const v = +p.dataset.v;
    p.classList.toggle('f', v <= value && !(preview && v > preview));
    p.classList.toggle('pv', !!preview && v <= preview && v > value);
  });
  const cv = $('.cv', row);
  cv.textContent = shown ? shown : '—';
  cv.style.color = shown ? t.c1 : '';
}

function setScore(m, key, v) {
  const rootR = getR(m.id);
  const tr = targetRating(m, activeSeason, true);
  if (key === 'manual') tr.manual = v;
  else if (v > 0) tr.scores[key] = v;
  else delete tr.scores[key];
  touch(rootR);
  refreshScore(m);
}

let shownScore = -1;
function refreshScore(m, initial) {
  const rCur = R(m.id);
  const s = activeSeason == null ? overall(rCur) : seasonOverall(targetRating(m, activeSeason, false));
  const ring = $('.ring', detail), name = $('.tier-name', detail);
  const num = $('.num b', ring), prg = $('.prg', ring), ringSub = $('.num small', ring);
  if (ringSub) {
    ringSub.textContent = activeSeason == null
      ? (ratingOwnScore(rCur) < 0 && seasonAvg(rCur) >= 0 ? 'среднее по сезонам' : 'общая оценка')
      : `оценка сезона ${activeSeason}`;
  }
  const ti = s >= 0 ? tierIdx(s) : -1;
  const t = ti >= 0 ? TIERS[ti] : null;
  ring.style.setProperty('--t1', t ? t.c1 : '#555');
  ring.style.setProperty('--t2', t ? t.c2 : '#333');
  name.style.setProperty('--t1', t ? t.c1 : '');
  requestAnimationFrame(() => prg.setAttribute('stroke-dashoffset', RING_C * (1 - Math.max(0, s) / 10)));
  const prevName = name.textContent;
  name.textContent = t ? t.name : 'Ещё не оценён';
  name.classList.toggle('none', !t);
  if (t && prevName !== t.name && !initial) { name.classList.remove('bump'); void name.offsetWidth; name.classList.add('bump'); }
  countTo(num, initial ? 0 : shownScore, s);
  shownScore = s;

  // шкала категорий
  const k = ti >= 0 ? TIERS.length - 1 - ti : -1;
  $$('.scale .bar', detail).forEach((b, i) => b.classList.toggle('on', i === k));
  $$('.scale .labels div', detail).forEach((b, i) => b.classList.toggle('on', i === k));
  const marker = $('.scale .marker', detail);
  if (t) {
    const pos = (k + Math.min(1, Math.max(0, (s - t.lo) / (t.hi - t.lo)))) / TIERS.length * 100;
    marker.style.left = pos + '%';
    marker.style.opacity = 1;
  } else marker.style.opacity = 0;

  paintSeasonBadges(m);
  const card = cards.get(m.id);
  if (card) badges(card, m);
  updatePills();
  updateCounter();
  syncMobileFilters();
}

function countTo(el, from, to) {
  cancelAnimationFrame(el._raf);
  if (to < 0) { el.textContent = '—'; return; }
  const a = Math.max(0, from), t0 = performance.now(), dur = 900;
  const tick = now => {
    const p = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 4);
    const v = a + (to - a) * e;
    el.textContent = p < 1 ? v.toFixed(1) : fmt(to);
    if (p < 1) el._raf = requestAnimationFrame(tick);
  };
  el._raf = requestAnimationFrame(tick);
}

function updateHeart(m) {
  const b = $('[data-act="fav"]', detail), on = !!(R(m.id) && R(m.id).favorite);
  b.classList.toggle('on', on);
  b.innerHTML = `<span class="hi">${on ? '♥' : '♡'}</span> ${on ? 'В избранном' : 'В избранное'}`;
  const w = $('[data-act="watch"]', detail), won = !!(R(m.id) && R(m.id).watch);
  w.classList.toggle('on', won);
  w.innerHTML = `<span class="hi">${ICON.bookmark}</span> ${won ? 'В списке' : 'Посмотреть'}`;
  w.title = won ? 'Убрать из «Смотреть позже»' : 'Добавить в «Смотреть позже»';
  const cb = $('[data-act="coll"]', detail), n = collsOf(m).length;
  cb.classList.toggle('on', n > 0);
  cb.innerHTML = `<span class="hi">${ICON.coll}</span> ${n ? 'В коллекциях: ' + n : 'В коллекцию'}`;
}

function toggleWatch(m) {
  const r = getR(m.id);
  r.watch = !r.watch;
  saveRatings(); checkAch();
  const card = cards.get(m.id);
  if (card) badges(card, m);
  updatePills();
  toast(r.watch ? '🔖 Добавлено в «Смотреть позже»' : 'Убрано из «Смотреть позже»');
}

async function action(m, act, btn) {
  if (act === 'fav') {
    const r = getR(m.id);
    r.favorite = !r.favorite;
    touch(r); updateHeart(m); if (cards.has(m.id)) badges(cards.get(m.id), m); updatePills();
    toast(r.favorite ? '♥ Добавлено в избранное' : 'Убрано из избранного');
  } else if (act === 'watch') {
    toggleWatch(m); updateHeart(m);
  } else if (act === 'coll') {
    const box = $('.coll-pick', detail), open = box.classList.toggle('hidden') === false;
    btn.setAttribute('aria-expanded', open);
    if (open) { paintCollPick(m); box.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }
  } else if (act === 'share') {
    openShare(m);
  } else if (act === 'pmore') {
    btn.parentElement.classList.add('pm-open');
  } else if (act === 'web') {
    const old = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = '⏳ Ищу…';
    const res = await fetchPoster(m);
    btn.disabled = false; btn.innerHTML = old;
    if (res.ok) posterChanged(m, 'Постер обновлён ✨');
    else toast(res.error ? '⚠ ' + res.error : 'Постер не найден — попробуйте «Из файла»');
  } else if (act === 'file') {
    const res = await pickPoster(m);
    if (res.ok) posterChanged(m, 'Постер обновлён ✨');
    else if (res.error) toast('⚠ ' + res.error);
  } else if (act === 'edit') {
    openEditor(m);
  } else if (act === 'del') {
    if (!confirm(`Удалить фильм «${m.title}» вместе с оценками?`)) return;
    closeDetail();
    S.movies = S.movies.filter(x => x !== m);
    delete S.ratings[m.id];
    if (collsOf(m).length) { S.colls.forEach(c => c.ids = c.ids.filter(id => id !== m.id)); collsChanged(); }
    cards.get(m.id)?.remove();
    cards.delete(m.id);
    deletePoster(m);
    saveCustom(); saveRatings(); buildGenres(); buildCountry(); buildYears(); renderMoods(); render();
    toast('Фильм удалён');
  }
}

function posterChanged(m, msg) {
  pver[m.id] = Date.now();
  if (remoteIds.delete(m.id)) keepRemote();
  keep('kc_pv', pver);
  delete colors[m.id];
  replaceCard(m);
  if (S.cur === m) openDetail(m);
  if (msg) toast(msg);
}

/* ================= добавление / редактирование ================= */
const editor = $('#editor');

/* ---------- добавление по ссылке ---------- */
// ссылка на Кинопоиск, IMDb, Okko, Иви или Википедию (или просто название) → фильм в Wikidata → поля формы.
// Wikidata и Википедия отвечают со страницы напрямую (origin=*), поэтому работает и на телефоне, и в Windows-версии.
const WD = 'https://www.wikidata.org/w/api.php?format=json&origin=*&';
const getJSON = async u => { const r = await fetch(u); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
const wd = params => getJSON(WD + params);

function parseLink(s) {
  s = s.trim();
  let x;
  if ((x = s.match(/imdb\.com\/(?:[a-z]{2}\/)?title\/(tt\d+)/i) || s.match(/^(tt\d{5,})$/i))) return { prop: 'P345', id: x[1], keep: { imdbId: x[1] } };
  if ((x = s.match(/kinopoisk\.ru\/(?:film|series)\/(\d+)/i))) return { prop: 'P2603', id: x[1], keep: { kp: x[1] } };
  if ((x = s.match(/okko\.tv\/(?:player\/)?(movie|serial)\/([\w-]+)/i))) return { prop: 'P14727', id: x[2], keep: { okko: x[1].toLowerCase() + '/' + x[2] } };
  if ((x = s.match(/ivi\.(?:ru|tv)\/watch\/([\w-]+)/i))) return { prop: 'P11682', id: x[1], keep: { ivi: x[1] } };
  if ((x = s.match(/\/\/(\w+)\.(?:m\.)?wikipedia\.org\/wiki\/([^?#]+)/i))) return { site: x[1] + 'wiki', title: decodeURIComponent(x[2]).replace(/_/g, ' ') };
  if (/^https?:\/\//i.test(s)) return { unknown: true };
  return s ? { text: s } : null;
}

// номер элемента Wikidata (Q…) по разобранной ссылке
async function findQid(p) {
  if (p.prop) {
    const d = await wd('action=query&list=search&srlimit=1&srsearch=' + encodeURIComponent(`haswbstatement:"${p.prop}=${p.id}"`));
    return ((d.query || {}).search || [])[0]?.title || null;
  }
  if (p.site) {
    const d = await wd(`action=wbgetentities&props=info&sites=${p.site}&titles=` + encodeURIComponent(p.title));
    return Object.keys(d.entities || {}).find(k => k.startsWith('Q')) || null;
  }
  // по названию: поиск русской Википедии ранжирует названия лучше, чем Wikidata;
  // берём первую статью, у которой в Wikidata есть IMDb, — почти наверняка фильм или сериал
  const r = await getJSON('https://ru.wikipedia.org/w/api.php?format=json&origin=*&action=query&generator=search&gsrlimit=8&prop=pageprops&ppprop=wikibase_item&gsrsearch=' + encodeURIComponent(p.text));
  const ids = Object.values((r.query || {}).pages || {}).sort((a, b) => a.index - b.index).map(x => (x.pageprops || {}).wikibase_item).filter(Boolean);
  if (!ids.length) return null;
  const e = await wd('action=wbgetentities&props=claims&ids=' + ids.join('|'));
  return ids.find(id => e.entities[id]?.claims?.P345) || null;
}
const DISAMBIG = 'Q4167410';

const GENRE_MAP = [[/драм/, 'Драма'], [/комеди/, 'Комедия'], [/ужас/, 'Ужасы'], [/научн|фантаст/, 'Фантастика'], [/фэнтези/, 'Фэнтези'],
  [/боевик/, 'Боевик'], [/триллер/, 'Триллер'], [/криминал|гангстер/, 'Криминал'], [/мелодрам|романтич/, 'Мелодрама'], [/приключ/, 'Приключения'],
  [/военн/, 'Военный'], [/анимац|мультип|аниме/, 'Мультфильм'], [/историч/, 'Исторический'], [/биограф/, 'Биография'],
  [/музыкальн|мюзикл/, 'Мюзикл'], [/спорт/, 'Спорт'], [/вестерн/, 'Вестерн'], [/детектив/, 'Детектив']];
const COUNTRY_FIX = { 'РСФСР': 'СССР', 'Грузинская ССР': 'СССР', 'Республика Корея': 'Южная Корея', 'Китайская Республика (Тайвань)': 'Тайвань', 'Объединённые Арабские Эмираты': 'ОАЭ' };
const SERIES_Q = ['Q5398426', 'Q1259759', 'Q581714', 'Q526877', 'Q63952888', 'Q117467246'];

// сюжет из русской Википедии: первый абзац раздела «Сюжет», иначе начало статьи
async function wikiPlot(title) {
  try {
    const d = await getJSON('https://ru.wikipedia.org/w/api.php?format=json&origin=*&action=query&prop=extracts&explaintext=1&exsectionformat=wiki&redirects=1&titles=' + encodeURIComponent(title));
    const text = Object.values(d.query.pages)[0].extract || '';
    const sec = text.match(/==\s*Сюжет\s*==\s*\n+([\s\S]*?)(?:\n\s*\n|\n==|$)/);
    const par = (sec ? sec[1] : text.split('\n')[0]).trim();
    // не больше двух предложений
    const sentences = par.match(/[^.!?…]+[.!?…]+/g) || [par];
    return sentences.slice(0, 2).join('').trim().slice(0, 400);
  } catch { return ''; }
}

async function fetchSeriesSeasons(imdb) {
  if (!imdb) return [];
  const today = dayKey();
  const getTO = async (u) => {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 4500);
    try { const r = await fetch(u, { signal: ac.signal }); return r.ok ? await r.json() : null; }
    catch { return null; } finally { clearTimeout(t); }
  };
  try {
    const sh = await getTO(`https://api.tvmaze.com/lookup/shows?imdb=${encodeURIComponent(imdb)}`);
    if (sh && sh.id) {
      const full = await getTO(`https://api.tvmaze.com/shows/${sh.id}?embed[]=seasons&embed[]=episodes`);
      const emb = full && full._embedded;
      if (emb && Array.isArray(emb.seasons)) {
        const epCnt = {};
        (emb.episodes || []).forEach(e => {
          if (e.season > 0 && (!e.airdate || e.airdate <= today)) epCnt[e.season] = (epCnt[e.season] || 0) + 1;
        });
        const out = [];
        emb.seasons.forEach(s => {
          if (!s.number || s.number < 1) return;
          const ep = epCnt[s.number] || (s.premiereDate && s.premiereDate <= today ? (s.episodeOrder || 0) : 0);
          if (ep <= 0) return;
          const item = { n: s.number, ep };
          if (s.premiereDate && /^\d{4}/.test(s.premiereDate)) item.year = +s.premiereDate.slice(0, 4);
          const img = (s.image && (s.image.original || s.image.medium)) || '';
          if (/^https:\/\//.test(img)) item.url = img;
          out.push(item);
        });
        if (out.length) return out;
      }
    }
  } catch { }
  try {
    const cm = await getTO(`https://v3-cinemeta.strem.io/meta/series/${encodeURIComponent(imdb)}.json`);
    const vids = cm && cm.meta && cm.meta.videos;
    if (Array.isArray(vids)) {
      const epCnt = {}, yrs = {};
      vids.forEach(v => {
        if (!v.season || v.season < 1) return;
        const rd = (v.released || v.firstAired || '').slice(0, 10);
        if (rd && rd > today) return;
        epCnt[v.season] = (epCnt[v.season] || 0) + 1;
        if (rd && !yrs[v.season]) yrs[v.season] = +rd.slice(0, 4);
      });
      return Object.keys(epCnt).map(Number).sort((a, b) => a - b)
        .map(n => ({ n, ep: epCnt[n], ...(yrs[n] ? { year: yrs[n] } : {}) }));
    }
  } catch { }
  return [];
}

async function filmFromLink(raw) {
  const p = parseLink(raw);
  if (!p) return null;
  if (p.unknown) throw new Error('Такие ссылки не поддерживаются — нужна ссылка на Кинопоиск, IMDb, Okko, Иви или Википедию');
  const qid = await findQid(p);
  if (!qid) return { keep: p.keep || {} };
  const e = (await wd(`action=wbgetentities&props=labels|claims|sitelinks&languages=ru|en&ids=${qid}`)).entities[qid];
  const cl = e.claims || {};
  const vals = k => (cl[k] || []).map(c => c.mainsnak.datavalue?.value).filter(v => v != null);
  const ids = k => vals(k).map(v => v.id).filter(Boolean);
  if (ids('P31').includes(DISAMBIG)) throw new Error('Это страница-список с несколькими фильмами — откройте в Википедии нужный и вставьте ссылку на него');
  // у мультфильмов вместо актёров — актёры озвучания (P725)
  const dirs = ids('P57'), cast = (ids('P161').length ? ids('P161') : ids('P725')).slice(0, 5), genres = ids('P136'), countries = ids('P495'), kinds = ids('P31');
  const need = [...new Set([...dirs, ...cast, ...genres, ...countries, ...kinds])];
  const labels = {};
  for (let i = 0; i < need.length; i += 50) {
    const d = await wd('action=wbgetentities&props=labels&languages=ru|en&ids=' + need.slice(i, i + 50).join('|'));
    Object.values(d.entities || {}).forEach(x => labels[x.id] = (x.labels.ru || x.labels.en || {}).value);
  }
  const L = list => list.map(id => labels[id]).filter(Boolean);
  const kindText = L(kinds).join(' ').toLowerCase();
  const series = kinds.some(k => SERIES_Q.includes(k)) || /сериал/.test(kindText);
  const g = new Set();
  L(genres).forEach(name => GENRE_MAP.forEach(([re, ours]) => { if (re.test(name.toLowerCase())) g.add(ours); }));
  if (/анимац|мультип|аниме/.test(kindText)) g.add('Мультфильм');
  const years = [...vals('P577'), ...vals('P580')].map(v => +String(v.time).slice(1, 5)).filter(Boolean);
  const ru = (e.labels.ru || {}).value, en = (e.labels.en || {}).value;
  const origT = vals('P1476').find(v => v.language !== 'ru');
  const sl = e.sitelinks || {};
  const imdb = vals('P345')[0], kp = vals('P2603')[0], okko = vals('P14727')[0], ivi = vals('P11682')[0];
  const finalImdb = (p.keep && p.keep.imdbId) || imdb;
  const seasons = series && finalImdb ? await fetchSeriesSeasons(finalImdb) : [];
  return {
    title: ru || en || '', orig: origT ? origT.text : (en || ''), year: years.length ? Math.min(...years) : 0,
    director: L(dirs).join(', '), actors: L(cast), genres: [...(series ? ['Сериал'] : []), ...g],
    country: [...new Set(L(countries).map(c => COUNTRY_FIX[c] || c))],
    desc: sl.ruwiki ? await wikiPlot(sl.ruwiki.title) : '',
    // ссылки на просмотр и данные для поиска постера; ссылка, которую вставили, важнее
    keep: { ...(imdb && { imdbId: imdb }), ...(kp && { kp }), ...(okko && { okko: 'movie/' + okko }), ...(ivi && { ivi }),
      ...(sl.enwiki && { wiki: sl.enwiki.title }), ...(seasons.length && { seasons }), ...(p.keep || {}) },
  };
}

function openEditor(m) {
  const isNew = !m;
  const all = [...new Set(S.movies.flatMap(x => x.genres))].sort((a, b) => a.localeCompare(b, 'ru'));
  const v = m || { title: '', orig: '', year: new Date().getFullYear(), director: '', actors: [], genres: [], country: [], desc: '' };
  editor.innerHTML = `<div class="backdrop"></div>
    <div class="sheet form">
      <button class="x">✕</button>
      <h2>${isNew ? 'Новый фильм' : 'Изменить фильм'}</h2>
      <div class="field linkf"><span>Ссылка на фильм или его название — остальное заполнится само</span>
        <div class="link-row"><input name="link" placeholder="Кинопоиск, IMDb, Okko, Иви, Википедия…" autocomplete="off" spellcheck="false">
          <button class="btn accent sm" data-act="find">Найти</button></div>
        <div class="link-st"></div></div>
      <label class="field"><span>Название *</span><input name="title" value="${esc(v.title)}"></label>
      <div class="grid2">
        <label class="field"><span>Оригинальное название (помогает найти постер)</span><input name="orig" value="${esc(v.orig)}"></label>
        <label class="field"><span>Год</span><input name="year" type="number" min="1890" max="2100" value="${v.year || ''}"></label>
      </div>
      <label class="field"><span>Режиссёр</span><input name="director" value="${esc(v.director)}"></label>
      <label class="field"><span>Страна — через запятую</span><input name="country" value="${esc((v.country || []).join(', '))}" placeholder="Россия"></label>
      <label class="field"><span>Актёры — через запятую</span><input name="actors" value="${esc(v.actors.join(', '))}"></label>
      <div class="field"><span>Жанры</span><div class="gpick">${all.map(g => `<button class="chip ${v.genres.includes(g) ? 'on' : ''}" data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div></div>
      <label class="field"><span>Свой жанр — через запятую</span><input name="extra"></label>
      <label class="field"><span>Описание</span><textarea name="desc">${esc(v.desc)}</textarea></label>
      ${isNew ? '<label class="switch"><input type="checkbox" name="web" checked><span class="tr"></span>Найти постер в Википедии автоматически</label>' : ''}
      <div class="foot"><button class="btn" data-act="cancel">Отмена</button><button class="btn grad" data-act="save">${isNew ? 'Добавить' : 'Сохранить'}</button></div>
    </div>`;
  $$('.gpick .chip', editor).forEach(c => c.onclick = () => c.classList.toggle('on'));
  const close = () => editor.classList.remove('open');

  // найденные по ссылке данные, которых нет в полях формы: IMDb, ссылки на кинотеатры, статья для постера
  let keep = {};
  const st = $('.link-st', editor), findBtn = $('[data-act="find"]', editor), linkIn = $('[name="link"]', editor);
  const status = (html, cls = '') => { st.className = 'link-st ' + cls; st.innerHTML = html; };
  const find = async () => {
    const raw = linkIn.value.trim();
    if (!raw) { linkIn.focus(); return; }
    findBtn.disabled = true; findBtn.textContent = 'Ищу…'; status('');
    try {
      const r = await filmFromLink(raw);
      if (!r) return;
      keep = r.keep || {};
      if (!r.title) {
        status(Object.keys(keep).length ? 'Данных о фильме не нашлось — заполните поля сами, ссылку для просмотра сохраню' : 'Ничего не нашлось — проверьте ссылку или заполните поля сами', 'warn');
        return;
      }
      // такой фильм уже есть — предлагаем открыть его, а не создавать копию
      const dup = S.movies.find(x => x !== m && ((keep.imdbId && x.imdbId === keep.imdbId) || (keep.kp && x.kp === keep.kp) ||
        (norm(x.title) === norm(r.title) && x.year === r.year)));
      const f = n => $(`[name="${n}"]`, editor);
      f('title').value = r.title; f('orig').value = r.orig; f('year').value = r.year || '';
      f('director').value = r.director; f('country').value = r.country.join(', '); f('actors').value = r.actors.join(', ');
      if (r.desc) f('desc').value = r.desc;
      const chips = $$('.gpick .chip', editor);
      chips.forEach(c => c.classList.toggle('on', r.genres.includes(c.dataset.g)));
      f('extra').value = r.genres.filter(g => !chips.some(c => c.dataset.g === g)).join(', ');
      if (dup) {
        status(`«${esc(dup.title)}» уже есть в каталоге. <button class="btn sm" data-act="dup">Открыть</button>`, 'warn');
        $('[data-act="dup"]', st).onclick = () => { close(); openDetail(dup); };
      } else status(`✓ Нашёл: <b>${esc(r.title)}</b>${r.year ? ' · ' + r.year : ''} — проверьте поля и нажмите «${isNew ? 'Добавить' : 'Сохранить'}»`, 'ok');
    } catch (e) {
      status(/HTTP 429/.test(e.message) ? 'Википедия просит немного подождать — попробуйте через минуту'
        : /fetch|HTTP|network/i.test(e.message) ? 'Не удалось связаться с Википедией — проверьте интернет или попробуйте через минуту' : esc(e.message), 'warn');
    } finally { findBtn.disabled = false; findBtn.textContent = 'Найти'; }
  };
  findBtn.onclick = find;
  linkIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); find(); } });
  // вставили ссылку — сразу ищем
  linkIn.addEventListener('paste', () => setTimeout(() => { if (/^https?:\/\//i.test(linkIn.value.trim())) find(); }, 0));
  $('.x', editor).onclick = close;
  $('.backdrop', editor).onclick = close;
  $('[data-act="cancel"]', editor).onclick = close;
  $('[data-act="save"]', editor).onclick = () => {
    const f = n => $(`[name="${n}"]`, editor);
    const title = f('title').value.trim();
    if (!title) { f('title').focus(); toast('Введите название фильма'); return; }
    const list = s => s.split(/[,;]/).map(x => x.trim()).filter(Boolean);
    const genres = $$('.gpick .chip.on', editor).map(c => c.dataset.g);
    list(f('extra').value).forEach(g => { g = g[0].toUpperCase() + g.slice(1); if (!genres.includes(g)) genres.push(g); });
    const target = m || { id: 'my_' + Date.now(), custom: true };
    Object.assign(target, {
      title, orig: f('orig').value.trim(), year: +f('year').value || 0, director: f('director').value.trim(),
      actors: list(f('actors').value), genres, country: list(f('country').value), desc: f('desc').value.trim(),
    }, keep);
    const web = isNew && f('web').checked;
    if (isNew) S.movies.push(target); else replaceCard(target);
    saveCustom(); buildGenres(); buildCountry(); buildYears(); renderMoods(); render(); close();
    openDetail(target);
    toast(isNew ? 'Фильм добавлен 🎉' : 'Сохранено');
    if (web) {
      toast('Ищу постер…');
      fetchPoster(target)
        .then(res => res.ok ? posterChanged(target, 'Постер найден ✨') : toast('Постер не найден — можно выбрать файл'));
    }
  };
  editor.classList.add('open');
  setTimeout(() => $(isNew ? '[name="link"]' : '[name="title"]', editor).focus(), 100);
}

/* ================= статистика ================= */
// статистика разбита на вкладки — раньше было ~15 панелей одной лентой
const STAT_TABS = [['overview', 'Обзор'], ['people', 'Люди и страны'], ['time', 'Время'], ['ach', 'Достижения']];
let statTab = load('kc_stat_tab', 'overview');
const statTabsHTML = () => `<div class="span4 st-tabs" role="tablist">${STAT_TABS.map(([k, n]) =>
  `<button role="tab" data-st="${k}" class="${statTab === k ? 'on' : ''}" aria-selected="${statTab === k}">${n}</button>`).join('')}</div>`;
function wireStatTabs(st) {
  $$('[data-st]', st).forEach(b => b.onclick = () => {
    statTab = b.dataset.st; keep('kc_stat_tab', statTab);
    renderStats();
    const top = st.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
  });
}

function renderStats() {
  const st = $('#stats');
  if (!STAT_TABS.some(([k]) => k === statTab)) statTab = 'overview';
  const rated = S.movies.map(m => ({ m, r: R(m.id), s: ov(m) })).filter(x => x.s >= 0);
  const favs = S.movies.filter(m => R(m.id) && R(m.id).favorite).length;
  const avg = rated.length ? rated.reduce((a, x) => a + x.s, 0) / rated.length : -1;
  const tile = (v, l, i) => `<div class="panel tile" style="animation-delay:${i * 60}ms"><div class="v">${v}</div><div class="l">${l}</div></div>`;
  const tiles = tile(S.movies.length, 'фильмов в базе', 0) + tile(rated.length, 'оценено', 1) +
    tile(avg >= 0 ? avg.toFixed(1) : '—', 'средняя оценка', 2) + tile(favs, 'в избранном', 3);
  let html = tiles + yearBanner(180);

  if (!rated.length) {
    html += `<div class="panel span4"><div class="nodata">Пока нет ни одной оценки. Откройте любой фильм и проставьте баллы по критериям — здесь появятся графики и ваш личный топ.</div></div>`;
    st.innerHTML = html + monthsPanel(260, 'span4') + achPanel(300) + settingsLink();
    wireSettingsLink(st);
    countUp(st);
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.fil', st).forEach(f => f.style[f.closest('.mo-bar') ? 'height' : 'width'] = f.dataset.w + '%')));
    return;
  }
  const bar = (name, val, max, t, label) => `<div class="hbar" style="--c1:${t.c1};--c2:${t.c2}"><span class="nm">${esc(name)}</span><div class="trk"><div class="fil" data-w="${Math.max(2, val / max * 100)}"></div></div><b>${label}</b></div>`;

  // кольцевая диаграмма по категориям
  const counts = TIERS.map((t, i) => rated.filter(x => tierIdx(x.s) === i).length);
  let acc = 0;
  const stops = TIERS.map((t, i) => { const a = acc; acc += counts[i] / rated.length * 100; return `${t.c1} ${a}% ${acc}%`; }).join(',');
  html = '';
  html += `<div class="panel span2" style="animation-delay:240ms"><h3>Распределение по категориям</h3><div class="donut-wrap">
      <div class="donut" style="background:conic-gradient(${stops})"><b>${rated.length}</b></div>
      <div class="legend">${TIERS.map((t, i) => `<div style="--c1:${t.c1};--c2:${t.c2}"><i></i>${t.name}<span>${counts[i]}</span></div>`).join('')}</div>
    </div></div>`;

  html += `<div class="panel span2" style="animation-delay:300ms"><h3>Средние баллы по критериям</h3>${CRIT.map(c => {
    const vals = rated.map(x => effectiveScores(x.r)[c]).filter(v => v > 0);
    const a = vals.length ? vals.reduce((p, q) => p + q, 0) / vals.length : 0;
    return bar(c, a, 10, a ? TIERS[tierIdx(a)] : { c1: '#555', c2: '#333' }, a ? a.toFixed(1) : '—');
  }).join('')}</div>`;

  const byGenre = {};
  rated.forEach(x => x.m.genres.forEach(g => (byGenre[g] = byGenre[g] || []).push(x.s)));
  const gl = Object.entries(byGenre).map(([g, v]) => ({ g, a: v.reduce((p, q) => p + q, 0) / v.length, n: v.length }))
    .sort((a, b) => b.a - a.a || b.n - a.n).slice(0, 12);
  html += `<div class="panel span2" style="animation-delay:360ms"><h3>Любимые жанры</h3>${gl.map(x => bar(`${x.g} (${x.n})`, x.a, 10, TIERS[tierIdx(x.a)], x.a.toFixed(1))).join('')}</div>`;

  const top = rated.sort((a, b) => b.s - a.s || a.m.title.localeCompare(b.m.title, 'ru')).slice(0, 10);
  html += `<div class="panel span2" style="animation-delay:420ms"><h3>Ваш топ-10</h3><div class="top10">${top.map((x, i) => {
    const t = TIERS[tierIdx(x.s)];
    return `<div class="trow" data-id="${esc(x.m.id)}" style="--t1:${t.c1};animation-delay:${450 + i * 40}ms">
      <div class="rk">${i + 1}</div><div class="th">${posterHTML(x.m, false)}</div>
      <div class="tt">${esc(x.m.title)}<small>${[x.m.year, x.m.director].filter(Boolean).map(esc).join(' · ')}</small></div>
      <div class="tn">${t.name}</div><div class="ts">${fmt(x.s)}</div></div>`;
  }).join('')}</div></div>`;

  const overview = tiles + yearBanner(180) + html;
  html = peoplePanel(60, rated, avg);

  // страны: сколько оценено и средняя оценка; клик — каталог этой страны
  const byCountry = {};
  rated.forEach(x => (x.m.country || []).forEach(c => (byCountry[c] = byCountry[c] || []).push(x.s)));
  const cl = Object.entries(byCountry).map(([c, v]) => ({ c, a: v.reduce((p, q) => p + q, 0) / v.length, n: v.length }))
    .sort((a, b) => b.n - a.n || b.a - a.a).slice(0, 10);
  html += `<div class="panel span2" style="animation-delay:120ms"><h3>Страны <small>по числу оценок</small></h3>${cl.length
    ? cl.map(x => `<div class="crow" data-country="${esc(x.c)}" title="Показать фильмы: ${esc(x.c)}">${bar(`${x.c} (${x.n})`, x.a, 10, TIERS[tierIdx(x.a)], x.a.toFixed(1))}</div>`).join('')
    : '<div class="nodata">У оценённых фильмов не указана страна</div>'}</div>`;
  // html сейчас: люди, затем страны — карту ставим между ними во всю ширину
  const cut = html.indexOf('<div class="panel span2" style="animation-delay:120ms"><h3>Страны');
  const people = html.slice(0, cut) + mapPanel(100, rated) + html.slice(cut);
  const time = monthsPanel(60, 'span4') + timePanel(120);
  const body = { overview, people, time, ach: achPanel(60) }[statTab];

  st.innerHTML = statTabsHTML() + body + (statTab === 'overview' ? settingsLink() : '');
  wireStatTabs(st);
  wireSettingsLink(st);
  countUp(st);
  $$('.trow', st).forEach(rw => rw.onclick = () => { S.list = top.map(x => x.m); openDetail(S.movies.find(m => m.id === rw.dataset.id), $('.th', rw)); });
  wireYear(st);
  wireMap(st);
  $$('.crow', st).forEach(rw => rw.onclick = () => goCountry(rw.dataset.country));
  $$('.pp-row', st).forEach(rw => rw.onclick = () => showPerson(rw.dataset.person));
  requestAnimationFrame(() => requestAnimationFrame(() => $$('.fil', st).forEach(f => f.style[f.closest('.mo-bar') ? 'height' : 'width'] = f.dataset.w + '%')));
}

/* ---------- любимые режиссёры и актёры: по средней оценке, а не по числу фильмов ---------- */
// у кого один-два фильма, среднее подтягивается к вашей общей средней — иначе наверх вылезет любой случайный 10 из 10
const PP_K = 1.5;
function peopleTop(rated, avg, names, minN) {
  const by = {};
  rated.forEach(x => new Set(names(x.m)).forEach(p => p && (by[p] = by[p] || []).push(x)));
  return Object.entries(by).filter(([, l]) => l.length >= minN).map(([p, l]) => {
    const sum = l.reduce((a, x) => a + x.s, 0);
    l.sort((a, b) => b.s - a.s);
    return { p, l, a: sum / l.length, r: (sum + avg * PP_K) / (l.length + PP_K) };
  }).sort((a, b) => b.r - a.r || b.l.length - a.l.length).slice(0, 7);
}

function peoplePanel(delay, rated, avg) {
  const dirs = peopleTop(rated, avg, m => (m.director || '').split(/\s*,\s*/), 2);
  // актёры — только первые четыре в титрах, чтобы считались главные роли
  const acts = peopleTop(rated, avg, m => m.actors.slice(0, 4), 2);
  const col = (title, list, empty) => `<div class="pp-col"><h4>${title}</h4>${list.length ? list.map((x, i) => {
    const t = TIERS[tierIdx(x.a)], n = x.l.length, best = x.l[0].m;
    return `<button class="pp-row" data-person="${esc(x.p)}" style="--t1:${t.c1};animation-delay:${delay + 40 + i * 35}ms" title="Все фильмы: ${esc(x.p)}">
      <span class="pp-rk">${i + 1}</span>
      <span class="pp-ph">${x.l.slice(0, 3).map(y => `<img src="${purl(y.m)}" loading="lazy" decoding="async" alt="">`).join('')}</span>
      <span class="pp-nm">${esc(x.p)}<small>${n} ${plural(n, 'фильм', 'фильма', 'фильмов')} · лучший: ${esc(best.title)}</small></span>
      <b class="pp-sc">${fmt(x.a)}</b></button>`;
  }).join('') : `<div class="nodata">${empty}</div>`}</div>`;
  return `<div class="panel span4 pp-p" style="animation-delay:${delay}ms">
    <h3 title="Порядок — по средней оценке с поправкой на число фильмов: у кого их больше, тому больше доверия">Любимые режиссёры и актёры <small>средняя оценка, от двух фильмов; чем больше фильмов, тем выше доверие</small></h3>
    <div class="pp-grid">${col('Режиссёры', dirs, 'Оцените хотя бы два фильма одного режиссёра')}${col('Актёры', acts, 'Оцените хотя бы два фильма с одним актёром')}</div>
    ${mostSeenDirs(delay)}
  </div>`;
}

// топ-5 режиссёров по числу просмотренных фильмов: с оценкой или с отметкой просмотра
function mostSeenDirs(delay) {
  const by = {};
  S.movies.forEach(m => {
    const r = R(m.id);
    if (!r || !(ov(m) >= 0 || (r.views || []).length || r.done)) return;
    new Set((m.director || '').split(/\s*,\s*/)).forEach(p => p && (by[p] = by[p] || []).push(m));
  });
  const top = Object.entries(by).filter(([, l]) => l.length >= 2)
    .map(([p, l]) => {
      const sc = l.map(ov).filter(s => s >= 0);
      l.sort((a, b) => ov(b) - ov(a));
      return { p, l, a: sc.length ? sc.reduce((x, y) => x + y, 0) / sc.length : -1 };
    })
    .sort((a, b) => b.l.length - a.l.length || b.a - a.a).slice(0, 5);
  if (!top.length) return '';
  const max = top[0].l.length;
  return `<div class="pp-most"><h4>Чаще всего смотрите <small>режиссёры с наибольшим числом просмотренных фильмов</small></h4>
    <div class="pp-mlist">${top.map((x, i) => {
      const n = x.l.length, t = x.a >= 0 ? TIERS[tierIdx(x.a)] : null;
      return `<button class="pp-row pp-m" data-person="${esc(x.p)}" style="--t1:${t ? t.c1 : 'var(--dim)'};animation-delay:${delay + 300 + i * 35}ms" title="Все фильмы: ${esc(x.p)}">
        <span class="pp-rk">${i + 1}</span>
        <span class="pp-ph">${x.l.slice(0, 3).map(m => `<img src="${purl(m)}" loading="lazy" decoding="async" alt="">`).join('')}</span>
        <span class="pp-nm">${esc(x.p)}<span class="pp-bar"><i style="width:${Math.round(n / max * 100)}%"></i></span>
          <small>${t ? `средняя ${fmt(x.a)}` : 'без оценок'}</small></span>
        <b class="pp-cnt">${n}<small>${plural(n, 'фильм', 'фильма', 'фильмов')}</small></b></button>`;
    }).join('')}</div></div>`;
}

/* ================= рейтинг пользователей ================= */
let lbCache = null, lbBusy = false;
const profileM = $('#profile');
const PF_PAGE = 60;
const PF_SORTS = [
  ['score-desc', 'Сначала высокие'],
  ['recent', 'Недавно оценённые'],
  ['score-asc', 'Сначала низкие'],
  ['diff-asc', 'Сначала совпадения'],
  ['diff-desc', 'Где больше спорим'],
  ['title', 'По названию'],
];
let profState = null, profReq = 0;

function rtInitial(name) {
  const s = String(name || 'К').trim();
  return esc((s[0] || 'К').toUpperCase());
}
function rtUserHtml(u, isMe) {
  return `<div class="rt-name"><span>${esc(u.name)}</span>${u.admin ? '<b class="rt-adm-tag" title="Администратор Kinora">👑 Админ</b>' : ''}${isMe ? '<b class="rt-me-tag">Вы</b>' : ''}${u.plus ? '<span class="rt-plus" title="Kinora+">⭐</span>' : ''}</div>`;
}
function rtPodClass(rank) {
  return rank === 1 ? ' p1' : rank === 2 ? ' p2' : rank === 3 ? ' p3' : '';
}
function pfFormatDate(at) {
  if (!at) return '';
  const ts = Date.parse(at);
  if (isNaN(ts)) return '';
  const d = new Date(ts);
  const now = new Date();
  return d.getFullYear() === now.getFullYear()
    ? d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
    : d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}
function closeProfile() {
  if (!profileM || !profileM.classList.contains('open')) return;
  profReq++;
  profileM.classList.remove('open');
  if (!detail.classList.contains('open')) document.body.style.overflow = '';
  profState = null;
}

function enrichProfileItems(rawItems) {
  const map = new Map(S.movies.map(m => [m.id, m]));
  return (rawItems || []).map(it => {
    const cat = map.get(it.id) || null;
    const cm = !cat && it.m ? { id: it.id, ...it.m, genres: Array.isArray(it.m.genres) ? it.m.genres : [], actors: [], custom: true } : null;
    const movie = cat || cm;
    const title = movie ? movie.title : String(it.id || 'Фильм');
    const orig = movie && movie.orig && movie.orig !== title ? movie.orig : '';
    const year = movie && movie.year ? movie.year : 0;
    const genres = movie && Array.isArray(movie.genres) ? movie.genres : [];
    const director = movie && movie.director ? movie.director : '';
    return {
      ...it,
      movie,
      isCatalog: !!cat,
      title,
      orig,
      year,
      genres,
      director,
      hay: norm([title, orig, year, director, ...genres].join(' ')),
      myScore: cat ? ov(cat) : -1,
    };
  });
}

function recomputeProfileOverlap() {
  if (!profState || !profState.items) return;
  for (const it of profState.items) {
    it.myScore = it.isCatalog && it.movie ? ov(it.movie) : -1;
  }
}

function pfFilteredItems() {
  if (!profState || !profState.items) return [];
  const { items, q, filter, tier, genre, sort, user } = profState;
  const qn = norm(q);
  const words = qn ? qn.split(' ') : [];
  const out = items.filter(it => {
    if (filter === 'fav' && !it.fav) return false;
    if (filter === 'common' && (user.me || it.myScore < 0)) return false;
    if (tier >= 0 && tierIdx(it.s) !== tier) return false;
    if (genre && !it.genres.includes(genre)) return false;
    if (words.length && !words.every(w => it.hay.includes(w))) return false;
    return true;
  });
  out.sort((a, b) => {
    if (sort === 'score-asc') return a.s - b.s || (b.at || '').localeCompare(a.at || '') || a.title.localeCompare(b.title, 'ru');
    if (sort === 'recent') return (b.at || '').localeCompare(a.at || '') || b.s - a.s || a.title.localeCompare(b.title, 'ru');
    if (sort === 'title') return a.title.localeCompare(b.title, 'ru') || b.s - a.s;
    if (sort === 'diff-asc' || sort === 'diff-desc') {
      const ac = a.myScore >= 0, bc = b.myScore >= 0;
      if (ac !== bc) return ac ? -1 : 1;
      if (ac && bc) {
        const da = Math.abs(a.s - a.myScore), db = Math.abs(b.s - b.myScore);
        if (da !== db) return sort === 'diff-asc' ? da - db : db - da;
      }
      return b.s - a.s;
    }
    return b.s - a.s || (b.at || '').localeCompare(a.at || '') || a.title.localeCompare(b.title, 'ru');
  });
  return out;
}

function pfItemHTML(it, isMe) {
  const t = TIERS[tierIdx(it.s)];
  const poster = it.isCatalog && it.movie
    ? posterHTML(it.movie, false)
    : `<div class="poster" style="--h:${hue(it.title)}"><div class="ph">${esc(it.title)}</div></div>`;
  const meta = [
    it.year || '',
    it.genres.slice(0, 2).join(', '),
    it.director || '',
    it.sr ? `${it.sr} сез.` : '',
    pfFormatDate(it.at),
  ].filter(Boolean).map(esc).join(' · ');

  let cmpHtml = '';
  if (!isMe && it.myScore >= 0) {
    const abs = Math.abs(it.s - it.myScore);
    const cls = abs <= 0.8 ? 'match' : abs <= 2.2 ? 'close' : 'clash';
    const dlt = abs < 0.05 ? '=' : (it.s > it.myScore ? '−' : '+') + abs.toFixed(1);
    cmpHtml = `<div class="pf-my ${cls}" title="Ваша оценка">Вы: <b>${fmt(it.myScore)}</b><span>${dlt === '=' ? 'совп.' : dlt}</span></div>`;
  }

  const hasSc = it.sc && Object.keys(it.sc).length > 0;
  const openCrit = profState && profState.expandedIds.has(it.id);
  const critList = hasSc ? CRIT.filter(k => it.sc[k] > 0).map(k => {
    const v = it.sc[k], ct = TIERS[tierIdx(v)];
    return `<div class="pf-cr" style="--c1:${ct.c1}"><span>${esc(k)}</span><b>${v}</b></div>`;
  }).join('') : '';

  return `<div class="pf-item${it.isCatalog ? ' cat' : ''}" data-pf-id="${esc(it.id)}" role="button" tabindex="0">
    <div class="pf-p">${poster}</div>
    <div class="pf-mid">
      <div class="pf-ttl"><span>${esc(it.title)}</span>${!it.isCatalog ? '<b class="pf-ctag">свой</b>' : ''}</div>
      ${it.orig ? `<div class="pf-orig">${esc(it.orig)}</div>` : ''}
      ${meta ? `<div class="pf-meta">${meta}</div>` : ''}
      ${hasSc ? `<div class="pf-cr-row"><button type="button" class="pf-crit-btn${openCrit ? ' on' : ''}" data-pf-crit="${esc(it.id)}" aria-expanded="${openCrit}">По критериям ▾</button></div>
        <div class="pf-crit-box${openCrit ? '' : ' hidden'}">${critList}</div>` : ''}
    </div>
    <div class="pf-right">
      <div class="pf-sc-row">
        ${it.fav ? '<span class="pf-fav" title="В избранном у пользователя">♥</span>' : ''}
        <div class="pf-sc" style="--t1:${t.c1}">${fmt(it.s)}</div>
      </div>
      ${cmpHtml}
    </div>
  </div>`;
}

function wireProfileItems(root, items) {
  const catalogList = items.filter(x => x.isCatalog && x.movie).map(x => x.movie);
  const byPfId = new Map(items.map(x => [x.id, x]));
  $$('.pf-item', root).forEach(row => {
    const id = row.dataset.pfId;
    const it = byPfId.get(id);
    if (!it) return;
    const critBtn = $('[data-pf-crit]', row);
    if (critBtn) critBtn.onclick = ev => {
      ev.stopPropagation();
      const box = $('.pf-crit-box', row);
      if (!box) return;
      const hidden = box.classList.toggle('hidden');
      critBtn.classList.toggle('on', !hidden);
      critBtn.setAttribute('aria-expanded', String(!hidden));
      if (!hidden) profState.expandedIds.add(id); else profState.expandedIds.delete(id);
    };
    const openRow = () => {
      if (it.isCatalog && it.movie) {
        S.list = catalogList;
        openDetail(it.movie, $('.poster', row));
      } else if (critBtn) {
        critBtn.click();
      } else {
        toast('Этот фильм пользователь добавил вручную — его нет в общем каталоге');
      }
    };
    row.onclick = e => { if (!e.target.closest('[data-pf-crit]')) openRow(); };
    row.onkeydown = e => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('[data-pf-crit]')) {
        e.preventDefault();
        openRow();
      }
    };
  });
}

function renderProfileListOnly() {
  if (!profState) return;
  const listEl = $('#pfList', profileM);
  const cntEl = $('#pfCnt', profileM);
  const moreWrap = $('#pfMoreWrap', profileM);
  if (!listEl) return;

  const filtered = pfFilteredItems();
  const total = profState.items.length;
  const hasFilter = !!(profState.q.trim() || profState.filter !== 'all' || profState.tier >= 0 || profState.genre);

  if (cntEl) {
    cntEl.innerHTML = hasFilter
      ? `Показано <b>${filtered.length}</b> из ${total}`
      : `Оценено <b>${total}</b> ${plural(total, 'фильм', 'фильма', 'фильмов')}`;
  }
  const rst = $('#pfResetF', profileM);
  if (rst) rst.classList.toggle('hidden', !hasFilter);

  if (!filtered.length) {
    listEl.innerHTML = `<div class="pf-empty"><b>Ничего не нашлось</b><span>Попробуйте изменить запрос или сбросить фильтры</span>
      ${hasFilter ? '<button type="button" class="btn sm" id="pfEmptyReset">Сбросить фильтры</button>' : ''}</div>`;
    if (moreWrap) moreWrap.innerHTML = '';
    const eb = $('#pfEmptyReset', listEl);
    if (eb) eb.onclick = resetProfileFilters;
    return;
  }

  const slice = filtered.slice(0, profState.shown);
  listEl.innerHTML = slice.map(it => pfItemHTML(it, profState.user.me)).join('');
  wireProfileItems(listEl, filtered);
  updateProfileMore(filtered, moreWrap);
}

function updateProfileMore(filtered, moreWrap) {
  if (!moreWrap) return;
  const left = filtered.length - profState.shown;
  if (left <= 0) { moreWrap.innerHTML = ''; return; }
  const stepN = Math.min(PF_PAGE, left);
  moreWrap.innerHTML = `<button type="button" class="btn sm ghost" id="pfMoreBtn">Показать ещё ${stepN} (осталось ${left})</button>`;
  $('#pfMoreBtn', moreWrap).onclick = () => appendProfileMore();
}

function appendProfileMore() {
  if (!profState) return;
  const listEl = $('#pfList', profileM);
  const moreWrap = $('#pfMoreWrap', profileM);
  if (!listEl) return;
  const filtered = pfFilteredItems();
  if (profState.shown >= filtered.length) return;
  const next = filtered.slice(profState.shown, profState.shown + PF_PAGE);
  profState.shown += next.length;
  const tmp = document.createElement('div');
  tmp.innerHTML = next.map(it => pfItemHTML(it, profState.user.me)).join('');
  wireProfileItems(tmp, filtered);
  listEl.append(...tmp.childNodes);
  updateProfileMore(filtered, moreWrap);
}

function resetProfileFilters() {
  if (!profState) return;
  profState.q = '';
  profState.filter = 'all';
  profState.tier = -1;
  profState.genre = null;
  profState.shown = PF_PAGE;
  renderProfileContent();
}

function renderProfileHeaderHtml(u, items, common) {
  const medals = ['🥇', '🥈', '🥉'];
  const rankLbl = u.rank <= 3 ? `${medals[u.rank - 1]} ${u.rank} место` : `#${u.rank} в рейтинге`;
  const podCls = rtPodClass(u.rank);
  const stats = [
    `${u.rated} ${plural(u.rated, 'фильм', 'фильма', 'фильмов')}`,
    `ср. оценка ${u.avg ? u.avg.toFixed(1) : '—'}`,
    u.favs ? `♥ ${u.favs}` : '',
    u.custom ? `+${u.custom} своих` : '',
  ].filter(Boolean).join(' · ');

  let compatHtml = '';
  if (items) {
    if (u.me) {
      compatHtml = '<div class="pf-compat self"><small>Ваш публичный профиль</small><span>Заметки и «Смотреть позже» видны только вам</span></div>';
    } else if (common.length > 0) {
      const meanDiff = common.reduce((a, x) => a + Math.abs(x.s - x.myScore), 0) / common.length;
      const pct = Math.round(Math.max(5, Math.min(100, 100 - meanDiff * 15)));
      const label = common.length < 3
        ? `по ${common.length} ${plural(common.length, 'общему', 'общим', 'общим')}`
        : pct >= 85 ? 'Киноблизнецы'
        : pct >= 70 ? 'Близкий вкус'
        : pct >= 50 ? 'Есть о чём поспорить'
        : 'Разные взгляды';
      const tone = pct >= 75 ? 'high' : pct >= 50 ? 'mid' : 'low';
      compatHtml = `<button type="button" class="pf-compat ${tone}${profState.filter === 'common' ? ' active' : ''}" id="pfCompatBtn" title="Показать общие фильмы">
        <div class="pf-cp-v"><b>${pct}%</b><small>совпадение</small></div>
        <div class="pf-cp-t"><strong>${label}</strong><span>${common.length} ${plural(common.length, 'общий фильм', 'общих фильма', 'общих фильмов')}</span></div>
      </button>`;
    } else {
      const myCount = S.movies.filter(m => ov(m) >= 0).length;
      compatHtml = myCount > 0
        ? '<div class="pf-compat none"><small>Совпадение вкусов</small><span>Пока нет общих оценённых фильмов</span></div>'
        : '<div class="pf-compat none"><small>Совпадение вкусов</small><span>Оцените фильмы у себя, чтобы сравнить</span></div>';
    }
  }

  return `<div class="pf-head">
    <div class="pf-av${podCls}">${rtInitial(u.name)}</div>
    <div class="pf-id">
      <div class="pf-rk-pill${podCls}">${rankLbl}</div>
      ${rtUserHtml(u, u.me)}
      <div class="pf-stats">${stats}</div>
    </div>
    ${compatHtml}
  </div>`;
}

function renderProfileContent() {
  if (!profState || !profileM) return;
  const sheet = $('.sheet', profileM);
  const body = $('.pf-body', profileM);
  if (!body) return;
  const prevScroll = sheet ? sheet.scrollTop : 0;
  const { user: u, items } = profState;
  const common = items.filter(x => x.myScore >= 0);
  const favCount = items.filter(x => x.fav).length;

  const tierCounts = TIERS.map((_, i) => items.filter(x => tierIdx(x.s) === i).length);
  const tBar = `<div class="pf-tbar">${TIERS.map((t, i) => tierCounts[i]
    ? `<i style="width:${(tierCounts[i] / items.length * 100).toFixed(2)}%;background:${t.c1}" title="${t.name}: ${tierCounts[i]}"></i>` : '').join('')}</div>`;
  const tLegs = `<div class="pf-tlegs">${TIERS.map((t, i) => tierCounts[i]
    ? `<button type="button" class="pf-tleg${profState.tier === i ? ' on' : ''}" data-pf-tier="${i}" style="--c1:${t.c1}"><i></i><span>${t.name}</span><b>${tierCounts[i]}</b></button>`
    : '').join('')}</div>`;

  const byGenre = {};
  for (const it of items) {
    for (const g of new Set(it.genres)) {
      if (!byGenre[g]) byGenre[g] = { sum: 0, n: 0 };
      byGenre[g].sum += it.s;
      byGenre[g].n += 1;
    }
  }
  const allGenres = Object.entries(byGenre).map(([g, d]) => ({
    g, n: d.n, avg: d.sum / d.n, r: (d.sum + (u.avg || 7) * 2) / (d.n + 2),
  }));
  const prefGenres = allGenres.filter(x => x.n >= 2);
  const topGenres = (prefGenres.length >= 3 ? prefGenres : allGenres)
    .sort((a, b) => b.r - a.r || b.n - a.n).slice(0, 6);

  const genreHtml = topGenres.length ? `<div class="pf-gbox">
    <div class="pf-slbl">Любимые жанры</div>
    <div class="pf-genres">${topGenres.map(x => `<button type="button" class="pf-gchip${profState.genre === x.g ? ' on' : ''}" data-pf-genre="${esc(x.g)}">
      <span>${esc(x.g)}</span><b>${x.avg.toFixed(1)}</b><small>${x.n}</small></button>`).join('')}</div>
  </div>` : '';

  const sortOpts = PF_SORTS.filter(([k]) => (k !== 'diff-asc' && k !== 'diff-desc') || (!u.me && common.length > 0));
  if (!sortOpts.some(([k]) => k === profState.sort)) profState.sort = 'score-desc';

  body.innerHTML = `${renderProfileHeaderHtml(u, items, common)}
    <div class="pf-taste">
      <div class="pf-tbox">
        <div class="pf-slbl">Оценки по категориям</div>
        ${tBar}${tLegs}
      </div>
      ${genreHtml}
    </div>
    <div class="pf-ctrl">
      <label class="pf-search">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="pfSearch" type="search" value="${esc(profState.q)}" placeholder="Фильм, режиссёр, год…" autocomplete="off" spellcheck="false">
        <button type="button" class="search-clear${profState.q ? '' : ' hidden'}" id="pfSearchClr" title="Очистить">✕</button>
      </label>
      <div class="pf-filters">
        <button type="button" class="pf-fbtn${profState.filter === 'all' ? ' on' : ''}" data-pf-f="all">Все <small>${items.length}</small></button>
        ${favCount ? `<button type="button" class="pf-fbtn${profState.filter === 'fav' ? ' on' : ''}" data-pf-f="fav">♥ Избранное <small>${favCount}</small></button>` : ''}
        ${!u.me && common.length ? `<button type="button" class="pf-fbtn${profState.filter === 'common' ? ' on' : ''}" data-pf-f="common">🤝 Общие <small>${common.length}</small></button>` : ''}
      </div>
      <select class="pf-sel" id="pfSort" aria-label="Сортировка">${sortOpts.map(([k, lbl]) => `<option value="${k}"${profState.sort === k ? ' selected' : ''}>${lbl}</option>`).join('')}</select>
    </div>
    <div class="pf-lhead"><span id="pfCnt"></span><button type="button" class="pf-rst hidden" id="pfResetF">✕ Сбросить фильтры</button></div>
    <div class="pf-list" id="pfList"></div>
    <div class="pf-more" id="pfMoreWrap"></div>`;

  const cb = $('#pfCompatBtn', body);
  if (cb) cb.onclick = () => {
    profState.filter = profState.filter === 'common' ? 'all' : 'common';
    profState.shown = PF_PAGE;
    renderProfileContent();
  };
  $$('[data-pf-tier]', body).forEach(b => b.onclick = () => {
    const t = +b.dataset.pfTier;
    profState.tier = profState.tier === t ? -1 : t;
    profState.shown = PF_PAGE;
    renderProfileContent();
  });
  $$('[data-pf-genre]', body).forEach(b => b.onclick = () => {
    const g = b.dataset.pfGenre;
    profState.genre = profState.genre === g ? null : g;
    profState.shown = PF_PAGE;
    renderProfileContent();
  });
  $$('[data-pf-f]', body).forEach(b => b.onclick = () => {
    profState.filter = b.dataset.pfF;
    profState.shown = PF_PAGE;
    renderProfileContent();
  });
  const sortSel = $('#pfSort', body);
  if (sortSel) sortSel.onchange = () => {
    profState.sort = sortSel.value;
    profState.shown = PF_PAGE;
    renderProfileListOnly();
  };
  const rst = $('#pfResetF', body);
  if (rst) rst.onclick = resetProfileFilters;

  const searchIn = $('#pfSearch', body), searchClr = $('#pfSearchClr', body);
  if (searchIn) {
    const onSearch = debounce(() => {
      profState.q = searchIn.value;
      profState.shown = PF_PAGE;
      renderProfileListOnly();
    }, 120);
    searchIn.oninput = () => {
      if (searchClr) searchClr.classList.toggle('hidden', !searchIn.value);
      onSearch();
    };
    searchIn.onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        profState.q = searchIn.value;
        profState.shown = PF_PAGE;
        renderProfileListOnly();
        if (touchUI) searchIn.blur();
      }
    };
  }
  if (searchClr) searchClr.onclick = () => {
    if (searchIn) searchIn.value = '';
    searchClr.classList.add('hidden');
    profState.q = '';
    profState.shown = PF_PAGE;
    renderProfileListOnly();
    if (searchIn && !touchUI) searchIn.focus();
  };

  renderProfileListOnly();
  if (sheet && prevScroll > 0) sheet.scrollTop = prevScroll;
}

function refreshProfileView() {
  if (!profState || !profState.items) return;
  if (profState.user && profState.user.me) {
    for (const it of profState.items) {
      if (!it.movie) continue;
      const r = R(it.id), s = ov(it.movie);
      if (s >= 0) it.s = Math.round(s * 10) / 10;
      it.fav = !!(r && r.favorite);
      const eff = effectiveScores(r);
      if (Object.keys(eff).length) it.sc = eff;
    }
    if (profState.items.length) {
      profState.user.avg = Math.round(profState.items.reduce((a, x) => a + x.s, 0) / profState.items.length * 10) / 10;
      profState.user.favs = profState.items.filter(x => x.fav).length;
    }
  }
  recomputeProfileOverlap();
  renderProfileContent();
}

async function openUserProfile(stubUser, from, force = false) {
  if (!stubUser || !stubUser.id) {
    toast('Обновите рейтинг, чтобы открыть профиль');
    return;
  }
  const req = ++profReq;
  profState = {
    pid: stubUser.id,
    user: stubUser,
    items: null,
    q: '',
    filter: 'all',
    tier: -1,
    genre: null,
    sort: 'score-desc',
    shown: PF_PAGE,
    expandedIds: new Set(),
  };

  profileM.innerHTML = `<div class="backdrop"></div>
    <div class="sheet pf-sheet">
      <button class="x" title="Закрыть (Esc)">✕</button>
      <div class="pf-body">
        ${renderProfileHeaderHtml(stubUser, null, [])}
        <div class="pf-loading">Загружаю оценки зрителя…</div>
      </div>
    </div>`;
  $('.x', profileM).onclick = $('.backdrop', profileM).onclick = closeProfile;
  const sheet = $('.sheet', profileM);
  sheet.addEventListener('scroll', () => {
    if (!profState || !profState.items) return;
    if (sheet.scrollTop + sheet.clientHeight >= sheet.scrollHeight - 280) appendProfileMore();
  }, { passive: true });

  if (!profileM.classList.contains('open')) {
    profileM.classList.add('open');
    document.body.style.overflow = 'hidden';
    const t = flyFrom(sheet, from);
    if (t) sheet.animate([{ transform: t, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: EASE });
  }

  let res;
  try {
    res = window.KinoraSync && KinoraSync.profile
      ? await KinoraSync.profile(stubUser.id, force)
      : { data: null, noServer: true };
  } catch {
    res = { data: null, offline: true };
  }
  if (req !== profReq || !profileM.classList.contains('open')) return;

  const data = res && res.data;
  if (!data || !data.ok) {
    const body = $('.pf-body', profileM);
    if (!body) return;
    const msg = data && data.gone
      ? 'Профиль не найден — возможно, пользователь скрыл или удалил оценки.'
      : 'Не удалось загрузить оценки зрителя. Проверьте подключение к интернету.';
    body.innerHTML = `${renderProfileHeaderHtml(stubUser, null, [])}
      <div class="pf-empty"><b>${data && data.gone ? 'Профиль недоступен' : 'Нет связи с сервером'}</b><span>${msg}</span>
        ${data && data.gone ? '' : '<button type="button" class="btn sm accent" id="pfRetryBtn">Повторить</button>'}</div>`;
    const rb = $('#pfRetryBtn', body);
    if (rb) rb.onclick = () => openUserProfile(stubUser, null, true);
    return;
  }

  profState.user = data.user || stubUser;
  profState.items = enrichProfileItems(data.items);
  renderProfileContent();
}

async function renderRating(force = false) {
  const rt = $('#rating');
  const localRated = S.movies.filter(m => ov(m) >= 0).length;
  const syncOn = !!(window.KinoraSync && KinoraSync.on);
  const acc = window.KinoraSync && KinoraSync.account;

  if (!lbCache || force) {
    if (!lbCache) {
      rt.innerHTML = `<div class="rt-hero"><div class="rt-hero-t"><small>Общий рейтинг</small><b>Загружаю рейтинг зрителей…</b><p>У вас оценено ${localRated} ${plural(localRated, 'фильм', 'фильма', 'фильмов')}</p></div></div>`;
    }
    if (!lbBusy) {
      lbBusy = true;
      try {
        if (window.KinoraSync && KinoraSync.leaderboard) lbCache = await KinoraSync.leaderboard();
        else lbCache = { data: null, cached: false, offline: false, noServer: true };
      } catch {
        lbCache = { data: null, cached: false, offline: true };
      } finally {
        lbBusy = false;
      }
      if (S.view !== 'rating') return;
    } else return;
  }

  const res = lbCache && lbCache.data;
  const list = (res && Array.isArray(res.list)) ? res.list : [];
  const me = (res && res.me) || list.find(x => x.me);
  const totalUsers = (res && res.total) || list.length;
  const noServer = !!(lbCache && lbCache.noServer);

  let heroTitle, heroSub, heroActs = '';
  if (noServer) {
    heroTitle = `У вас оценено ${localRated} ${plural(localRated, 'фильм', 'фильма', 'фильмов')}`;
    heroSub = 'Сервер Kinora пока не подключён — добавьте свой сервер, чтобы видеть общий рейтинг и синхронизировать оценки';
    heroActs = `<button class="btn sm ghost" id="rtRefBtn">Обновить</button>`;
  } else if (syncOn) {
    if (me) {
      heroTitle = `Вы на ${me.rank} месте из ${totalUsers}`;
      heroSub = `${me.rated} ${plural(me.rated, 'оценённый фильм', 'оценённых фильма', 'оценённых фильмов')} · средняя оценка ${me.avg ? me.avg.toFixed(1) : '—'}${me.favs ? ` · ♥ ${me.favs}` : ''}`;
    } else {
      heroTitle = `${acc && acc.name ? esc(acc.name) + ', вы' : 'Вы'} ещё не в рейтинге`;
      heroSub = localRated
        ? `На устройстве оценено ${localRated} ${plural(localRated, 'фильм', 'фильма', 'фильмов')} — синхронизируйте оценки, чтобы появиться в таблице`
        : 'Оцените хотя бы один фильм, и вы появитесь в рейтинге зрителей';
    }
    heroActs = `${me && me.id ? '<button class="btn sm accent" id="rtMeBtn">Мои оценки</button>' : ''}<button class="btn sm" id="rtSyncBtn">🔄 Синхронизировать</button><button class="btn sm ghost" id="rtRefBtn">Обновить</button>`;
  } else {
    heroTitle = `У вас оценено ${localRated} ${plural(localRated, 'фильм', 'фильма', 'фильмов')}`;
    heroSub = 'Войдите через Telegram — ваши оценки сохранятся в облаке и попадут в общий рейтинг зрителей';
    heroActs = `<div class="acc-box"><button class="btn sm accent" id="rtLoginBtn">✈ Войти через Telegram</button></div><button class="btn sm ghost" id="rtRefBtn">Обновить</button>`;
  }

  const note = lbCache && lbCache.offline
    ? `<p class="s-note">${lbCache.cached ? '⚠ Нет связи с сервером — показан сохранённый рейтинг' : '⚠ Нет связи с сервером — не удалось загрузить рейтинг'}</p>`
    : '';

  const maxRated = list.length ? Math.max(1, list[0].rated) : 1;
  const top3 = list.slice(0, 3);
  const rest = list.slice(3);
  const medals = ['🥇', '🥈', '🥉'];

  const podiumHtml = top3.length ? `<div class="rt-podium">${top3.map((u, i) => `
    <button type="button" class="rt-pod p${i + 1}${u.me ? ' me' : ''}${u.id ? ' clickable' : ''}" data-pid="${esc(u.id || '')}" style="animation-delay:${i * 60}ms" title="Посмотреть оценённые фильмы">
      <div class="rt-medal">${medals[i]}</div>
      <div class="rt-av">${rtInitial(u.name)}</div>
      <div class="rt-pod-body">
        ${rtUserHtml(u, u.me)}
        <div class="rt-sub">ср. ${u.avg ? u.avg.toFixed(1) : '—'}${u.favs ? ` · ♥ ${u.favs}` : ''}</div>
      </div>
      <div class="rt-pod-stat">
        <div class="rt-count">${u.rated}</div>
        <div class="rt-sub">${plural(u.rated, 'фильм', 'фильма', 'фильмов')}</div>
      </div>
      ${u.id ? '<div class="rt-pod-open">Фильмы →</div>' : ''}
    </button>`).join('')}</div>` : '';

  const listHtml = rest.length ? `<div class="rt-list">${rest.map((u, i) => `
    <button type="button" class="rt-row${u.me ? ' me' : ''}${u.id ? ' clickable' : ''}" data-pid="${esc(u.id || '')}" style="animation-delay:${Math.min(i, 15) * 35}ms" title="Посмотреть оценённые фильмы">
      <div class="rt-rk">${u.rank}</div>
      <div class="rt-av">${rtInitial(u.name)}</div>
      <div class="rt-info">
        ${rtUserHtml(u, u.me)}
        <div class="rt-bar"><i style="width:${Math.max(4, Math.round(u.rated / maxRated * 100))}%"></i></div>
        <div class="rt-meta">ср. оценка ${u.avg ? u.avg.toFixed(1) : '—'}${u.favs ? ` · ♥ ${u.favs}` : ''}${u.custom ? ` · +${u.custom} своих` : ''}</div>
      </div>
      <div class="rt-val"><b>${u.rated}</b><small>${plural(u.rated, 'фильм', 'фильма', 'фильмов')}</small></div>
      ${u.id ? '<span class="rt-chev" aria-hidden="true">›</span>' : ''}
    </button>`).join('')}</div>` : '';

  const hintHtml = list.length && list.some(u => u.id)
    ? '<div class="rt-hint">Нажмите на профиль зрителя, чтобы посмотреть его оценки и сравнить вкусы</div>' : '';

  const emptyHtml = !noServer && !list.length && !(lbCache && lbCache.offline)
    ? '<div class="panel"><div class="nodata">В рейтинге пока никого нет — станьте первым, кто войдёт через Telegram и оценит фильм!</div></div>' : '';

  rt.innerHTML = `<div class="rt-hero"><div class="rt-hero-t"><small>Рейтинг зрителей${totalUsers ? ` · ${totalUsers} ${plural(totalUsers, 'участник', 'участника', 'участников')}` : ''}</small><b>${heroTitle}</b><p>${heroSub}</p></div><div class="rt-hero-acts">${heroActs}</div></div>${note}${hintHtml}${podiumHtml}${listHtml}${emptyHtml}`;

  const meBtn = $('#rtMeBtn', rt);
  if (meBtn && me) meBtn.onclick = () => openUserProfile(me);
  $$('[data-pid]', rt).forEach(el => {
    const pid = el.dataset.pid;
    if (!pid) return;
    const u = list.find(x => x.id === pid);
    if (u) el.onclick = () => openUserProfile(u, $('.rt-av', el) || el);
  });
  const ref = $('#rtRefBtn', rt);
  if (ref) ref.onclick = () => { if (window.KinoraSync && KinoraSync.clearProfile) KinoraSync.clearProfile(); renderRating(true); };
  const syn = $('#rtSyncBtn', rt);
  if (syn) syn.onclick = async () => { syn.disabled = true; await KinoraSync.sync(false); if (KinoraSync.clearProfile) KinoraSync.clearProfile(); await renderRating(true); };
  const log = $('#rtLoginBtn', rt);
  if (log) log.onclick = () => KinoraSync.login(rt);
  if (!syncOn && window.KinoraSync && KinoraSync.pending && KinoraSync.wire) KinoraSync.wire(rt);
}
window.kinoraRefreshRating = () => {
  lbCache = null;
  if (window.KinoraSync && KinoraSync.clearProfile) KinoraSync.clearProfile();
  if (S.view === 'rating') renderRating(true);
  if (profileM && profileM.classList.contains('open') && profState && profState.user && profState.user.me) {
    openUserProfile(profState.user, null, true);
  }
};

/* ---------- время в кино и итоги года ---------- */
// когда смотрели: отметки «Просмотры», а без них — день первой оценки
function watchDates(m) {
  const r = R(m.id);
  if (!r) return [];
  if ((r.views || []).length) return r.views;
  const at = ov(m) >= 0 && (r.ratedAt || r.updated);
  return at ? [dayKey(new Date(at))] : [];
}
// фильмы, просмотренные в году y (или за всё время, если y не задан): { m, s, n — сколько раз }
function watchedIn(y) {
  return S.movies.map(m => {
    const ds = watchDates(m).filter(d => !y || d.startsWith(y + '-'));
    return ds.length ? { m, s: ov(m), n: ds.length, ds } : null;
  }).filter(Boolean);
}
// минуты просмотра: у сериалов длительность всего сериала неизвестна — считаются только фильмы
const filmMinutes = list => list.reduce((a, x) => a + (!isSeries(x.m) && x.m.min ? x.m.min * x.n : 0), 0);
const watchYears = () => [...new Set(S.movies.flatMap(watchDates).map(d => d.slice(0, 4)))].sort().reverse();

function timePanel(delay) {
  const list = watchedIn(), films = list.filter(x => !isSeries(x.m) && x.m.min);
  const mins = filmMinutes(list);
  if (!mins) return '';
  const h = Math.round(mins / 60), longest = films.reduce((a, x) => !a || x.m.min > a.m.min ? x : a, null);
  const avg = Math.round(films.reduce((a, x) => a + x.m.min, 0) / films.length);
  // наглядные сравнения
  const cmp = [
    ['✈️', mins / 480, 'перелётов Москва → Владивосток'],
    ['🚆', mins / 9000, 'поездок Москва → Владивосток на поезде'],
    ['🌍', mins / (88 * 60), 'кругосветок на воздушном шаре за 88 часов'],
    ['📺', mins / 22, 'серий «Друзей» подряд'],
  ].filter(c => c[1] >= 1).slice(0, 2);
  return `<div class="panel span4 time-p" style="animation-delay:${delay}ms">
    <div class="tp-big"><small>Время в кино</small><div class="tp-v"><b class="v">${h}</b><em>${plural(h, 'час', 'часа', 'часов')}</em></div>
      <div class="tp-sub">≈ ${(mins / 1440).toFixed(1).replace('.', ',')} суток · ${films.length} ${plural(films.length, 'фильм', 'фильма', 'фильмов')}${list.length > films.length ? ' (без сериалов)' : ''}</div></div>
    <div class="tp-facts">
      <div><span>⏱️</span><p>Средняя длина фильма<b>${minTxt(avg)}</b></p></div>
      ${longest ? `<div class="tp-long" data-id="${esc(longest.m.id)}"><span>🐘</span><p>Самый длинный<b>${esc(longest.m.title)} — ${minTxt(longest.m.min)}</b></p></div>` : ''}
      ${cmp.map(([i, v, t]) => `<div><span>${i}</span><p>Это как<b>${v >= 10 ? Math.round(v) : v.toFixed(1).replace('.', ',').replace(',0', '')} ${t}</b></p></div>`).join('')}
    </div></div>`;
}

function yearBanner(delay) {
  const years = watchYears();
  if (!years.length) return '';
  const y = years[0], list = watchedIn(y), h = Math.round(filmMinutes(list) / 60);
  return `<div class="panel span4 yr-banner" style="animation-delay:${delay}ms">
    <div class="yb-art">${list.slice(0, 5).map((x, i) => `<div class="yb-p" style="--i:${i}">${posterHTML(x.m, false)}</div>`).join('')}</div>
    <div class="yb-t"><small>Итоги года</small><h3>Мой ${y} в кино</h3>
      <p>${list.length} ${plural(list.length, 'фильм', 'фильма', 'фильмов')}${h ? ` · ${h} ${plural(h, 'час', 'часа', 'часов')}` : ''} — лучший фильм, любимый жанр, ваш тип зрителя и многое другое</p>
      <div class="yb-acts"><button class="btn grad" data-year="${y}">Смотреть итоги ▶</button>
      ${years.slice(1).map(o => `<button class="btn ghost sm" data-year="${o}">${o}</button>`).join('')}</div></div></div>`;
}

function wireYear(root) {
  $$('[data-year]', root).forEach(b => b.onclick = () => openYear(b.dataset.year));
  const lg = $('.tp-long', root);
  if (lg) lg.onclick = () => openDetail(S.movies.find(m => m.id === lg.dataset.id));
}

/* ---------- «Мой год в кино»: истории на весь экран ---------- */
const yearM = $('#yearM');
let yr = null;   // { slides, i, timer, t0, left, paused }
const YR_MS = 7000;

function topBy(list, key) {
  const c = {};
  list.forEach(x => key(x.m).forEach(k => { if (k) c[k] = (c[k] || 0) + 1; }));
  return Object.entries(c).sort((a, b) => b[1] - a[1]);
}

function yearSlides(y) {
  const list = watchedIn(y), rated = list.filter(x => x.s >= 0).sort((a, b) => b.s - a.s);
  const films = list.filter(x => !isSeries(x.m)), series = list.length - films.length;
  const mins = filmMinutes(list), hours = Math.round(mins / 60);
  const P = (m, cls = '') => `<div class="ys-poster ${cls}">${posterHTML(m, false)}</div>`;
  const n = (v, a, b, c) => `${v} ${plural(v, a, b, c)}`;
  const sl = [];

  sl.push({ bg: 1, html: `<div class="ys-logo">kinora</div><small class="ys-k">Итоги года</small>
    <h1 class="ys-huge">${y}</h1><p class="ys-lead">ваш год в кино</p>
    <div class="ys-fan">${rated.slice(0, 5).map((x, i) => `<div style="--i:${i - 2}">${posterHTML(x.m, false)}</div>`).join('')}</div>` });

  sl.push({ bg: 2, html: `<small class="ys-k">Вы посмотрели</small>
    <div class="ys-num">${films.length}</div><p class="ys-lead">${plural(films.length, 'фильм', 'фильма', 'фильмов')}${series ? ` и ${n(series, 'сериал', 'сериала', 'сериалов')}` : ''}</p>
    ${hours ? `<div class="ys-chip">⏱️ ${n(hours, 'час', 'часа', 'часов')} перед экраном</div>
    <p class="ys-note">это ${(mins / 1440).toFixed(1).replace('.', ',')} суток без перерыва${films.length ? ` — в среднем ${minTxt(Math.round(mins / films.reduce((a, x) => a + x.n, 0)))} на фильм` : ''}</p>` : ''}` });

  const genres = topBy(list, m => m.genres.filter(g => g !== 'Сериал'));
  if (genres.length) {
    const max = genres[0][1];
    sl.push({ bg: 3, html: `<small class="ys-k">Ваш жанр года</small><h2 class="ys-big">${esc(genres[0][0])}</h2>
      <p class="ys-lead">${n(genres[0][1], 'фильм', 'фильма', 'фильмов')}</p>
      <div class="ys-bars">${genres.slice(0, 5).map(([g, v], i) => `<div style="--w:${v / max * 100}%;--i:${i}"><span>${esc(g)}</span><i></i><b>${v}</b></div>`).join('')}</div>` });
  }

  if (rated.length) {
    const b = rated[0], t = TIERS[tierIdx(b.s)];
    sl.push({ bg: 4, html: `<small class="ys-k">Фильм года</small>${P(b.m, 'big')}
      <h2 class="ys-mid">${esc(b.m.title)}</h2><p class="ys-note">${[b.m.year, b.m.director].filter(Boolean).map(esc).join(' · ')}</p>
      <div class="ys-score" style="--t1:${t.c1};--t2:${t.c2}">${fmt(b.s)}<small>${t.name}</small></div>` });
  }
  if (rated.length >= 3) {
    sl.push({ bg: 5, html: `<small class="ys-k">Ваш топ-5 года</small>
      <div class="ys-top">${rated.slice(0, 5).map((x, i) => `<div class="ys-tr" style="--i:${i}"><b>${i + 1}</b>${P(x.m)}<p>${esc(x.m.title)}<small>${x.m.year || ''}</small></p><em>${fmt(x.s)}</em></div>`).join('')}</div>` });
  }

  const dirs = topBy(list, m => people(m.director)).filter(d => d[1] >= 2);
  const acts = topBy(list, m => m.actors).filter(d => d[1] >= 2);
  if (dirs.length || acts.length) {
    sl.push({ bg: 6, html: `<small class="ys-k">С кем вы провели этот год</small>
      ${dirs.length ? `<div class="ys-person"><span>🎬</span><p>Режиссёр года<b>${esc(dirs[0][0])}</b><small>${n(dirs[0][1], 'фильм', 'фильма', 'фильмов')}</small></p></div>` : ''}
      ${acts.length ? `<div class="ys-person"><span>⭐</span><p>Актёр года<b>${esc(acts[0][0])}</b><small>${n(acts[0][1], 'фильм', 'фильма', 'фильмов')}</small></p></div>` : ''}
      ${acts.length > 1 ? `<p class="ys-note">а ещё: ${acts.slice(1, 4).map(a => esc(a[0])).join(', ')}</p>` : ''}` });
  }

  const yrs = list.filter(x => x.m.year).sort((a, b) => a.m.year - b.m.year);
  if (yrs.length >= 2) {
    const old = yrs[0].m, nw = yrs[yrs.length - 1].m;
    const avgY = Math.round(yrs.reduce((a, x) => a + x.m.year, 0) / yrs.length);
    const dec = topBy(yrs, m => [Math.floor(m.year / 10) * 10 + '-е']);
    sl.push({ bg: 7, html: `<small class="ys-k">Машина времени</small>
      <div class="ys-span"><div>${P(old)}<b>${old.year}</b><small>${esc(old.title)}</small></div><i></i><div>${P(nw)}<b>${nw.year}</b><small>${esc(nw.title)}</small></div></div>
      <p class="ys-lead">Ваше десятилетие — ${dec[0][0]}</p><p class="ys-note">средний год выхода ваших фильмов — ${avgY}</p>` });
  }

  const cs = topBy(list, m => m.country || []);
  if (cs.length >= 2) {
    sl.push({ bg: 8, html: `<small class="ys-k">Кинопутешествие</small><div class="ys-num">${cs.length}</div>
      <p class="ys-lead">${plural(cs.length, 'страна', 'страны', 'стран')} на экране</p>
      <div class="ys-flags">${cs.slice(0, 6).map(([c, v], i) => `<span style="--i:${i}">${esc(c)}<b>${v}</b></span>`).join('')}</div>` });
  }

  const vsI = rated.filter(x => x.m.imdb);
  if (vsI.length >= 3) {
    const d = vsI.reduce((a, x) => a + x.s - x.m.imdb, 0) / vsI.length;
    const far = vsI.reduce((a, x) => Math.abs(x.s - x.m.imdb) > Math.abs(a.s - a.m.imdb) ? x : a);
    const kind = d > .4 ? ['Добрый зритель', 'Вы ставите в среднем на ' + d.toFixed(1) + ' выше, чем IMDb'] : d < -.4 ? ['Строгий критик', 'Вы ставите в среднем на ' + (-d).toFixed(1) + ' ниже, чем IMDb'] : ['Голос народа', 'Ваши оценки почти совпадают с IMDb'];
    sl.push({ bg: 9, html: `<small class="ys-k">Вы против IMDb</small><h2 class="ys-big">${kind[0]}</h2><p class="ys-lead">${kind[1]}</p>
      <div class="ys-vs">${P(far.m)}<div><small>Главное расхождение</small><b>${esc(far.m.title)}</b>
        <p>Вы: <em>${fmt(far.s)}</em> · IMDb: <em>${far.m.imdb.toFixed(1)}</em></p></div></div>` });
  }

  const ms = {};
  list.forEach(x => x.ds.forEach(d => { const k = d.slice(5, 7); ms[k] = (ms[k] || 0) + 1; }));
  if (Object.keys(ms).length >= 3) {
    const mx = Math.max(...Object.values(ms)), best = Object.entries(ms).sort((a, b) => b[1] - a[1])[0];
    const mn = k => new Date(2000, +k - 1, 1).toLocaleDateString('ru-RU', { month: 'long' });
    sl.push({ bg: 10, html: `<small class="ys-k">Самый киношный месяц</small><h2 class="ys-big">${mn(best[0])}</h2>
      <p class="ys-lead">${n(best[1], 'просмотр', 'просмотра', 'просмотров')}</p>
      <div class="ys-months">${Array.from({ length: 12 }, (_, i) => { const k = String(i + 1).padStart(2, '0'), v = ms[k] || 0;
        return `<div style="--h:${v / mx * 100}%;--i:${i}"><i></i><small>${mn(k).slice(0, 3)}</small></div>`; }).join('')}</div>` });
  }

  if (rated.length) {
    const avg = rated.reduce((a, x) => a + x.s, 0) / rated.length;
    const crit = CRIT.map(c => { const v = rated.map(x => effectiveScores(R(x.m.id))[c]).filter(Boolean); return [c, v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0]; }).sort((a, b) => b[1] - a[1]);
    const type = avg >= 8 ? ['🌟', 'Восторженный зритель', 'Вы умеете находить лучшее в каждом фильме']
      : avg >= 7 ? ['🍿', 'Ценитель', 'Вы выбираете хорошее кино и знаете, чего хотите']
      : avg >= 5.5 ? ['🧐', 'Вдумчивый критик', 'Вас трудно впечатлить, но если получилось — это настоящее кино']
      : ['🗡️', 'Беспощадный критик', 'Вы не прощаете фильмам слабых мест'];
    sl.push({ bg: 11, html: `<small class="ys-k">Ваш тип зрителя</small><div class="ys-emoji">${type[0]}</div>
      <h2 class="ys-big">${type[1]}</h2><p class="ys-lead">${type[2]}</p>
      <div class="ys-chip">средняя оценка ${avg.toFixed(1)}${crit[0][1] ? ` · важнее всего: ${esc(crit[0][0].toLowerCase())}` : ''}</div>` });
  }

  const worst = rated.length >= 5 ? rated[rated.length - 1] : null;
  sl.push({ bg: 12, final: true, html: `<div class="ys-logo">kinora</div><small class="ys-k">Ваш ${y} в цифрах</small>
    <div class="ys-sum">
      <div><b>${films.length}</b><small>${plural(films.length, 'фильм', 'фильма', 'фильмов')}</small></div>
      <div><b>${hours}</b><small>${plural(hours, 'час', 'часа', 'часов')}</small></div>
      <div><b>${genres.length ? esc(genres[0][0]) : '—'}</b><small>жанр года</small></div>
      <div><b>${rated.length ? (rated.reduce((a, x) => a + x.s, 0) / rated.length).toFixed(1) : '—'}</b><small>средняя оценка</small></div>
    </div>
    ${rated.length ? `<div class="ys-final">${P(rated[0].m)}<p><small>Фильм года</small><b>${esc(rated[0].m.title)}</b></p></div>` : ''}
    ${worst && worst.s < 5 ? `<p class="ys-note">Разочарование года: ${esc(worst.m.title)} (${fmt(worst.s)})</p>` : ''}
    <div class="ys-btns"><button class="btn ghost" data-ys="again">↺ Сначала</button><button class="btn grad" data-ys="close">Готово</button></div>` });
  return sl;
}

function openYear(y, start = 0) {
  const slides = yearSlides(String(y));
  yearM.innerHTML = `<div class="ys-wrap">
    <div class="ys-bars-top">${slides.map(() => '<i><b></b></i>').join('')}</div>
    <button class="ys-x" title="Закрыть (Esc)">✕</button>
    <div class="ys-stage"></div>
    <button class="ys-nav prev" aria-label="Назад"></button><button class="ys-nav next" aria-label="Дальше"></button></div>`;
  yr = { slides, i: -1, left: YR_MS, paused: false, y };
  yearM.classList.add('open');
  document.body.style.overflow = 'hidden';
  $('.ys-x', yearM).onclick = closeYear;
  const prev = $('.ys-nav.prev', yearM), next = $('.ys-nav.next', yearM);
  // короткое нажатие — листать, удержание — пауза
  [prev, next].forEach(b => {
    let down = 0;
    b.onpointerdown = () => { down = Date.now(); ysPause(true); };
    b.onpointerup = () => { ysPause(false); if (Date.now() - down < 300) ysGo(yr.i + (b === next ? 1 : -1)); };
    b.onpointerleave = () => ysPause(false);
  });
  ysGo(Math.min(start, slides.length - 1));
}

function ysGo(i) {
  if (!yr) return;
  if (i >= yr.slides.length) return;   // на последнем слайде остаёмся
  i = Math.max(0, i);
  const s = yr.slides[i], stage = $('.ys-stage', yearM);
  yr.i = i; yr.left = YR_MS;
  $('.ys-wrap', yearM).dataset.bg = s.bg;
  stage.innerHTML = `<div class="ys-slide">${s.html}</div>`;
  $$('[data-ys]', stage).forEach(b => b.onclick = e => { e.stopPropagation(); b.dataset.ys === 'again' ? ysGo(0) : closeYear(); });
  // кнопки на финальном слайде должны нажиматься — зоны листания там не перекрывают низ
  $('.ys-wrap', yearM).classList.toggle('final', !!s.final);
  $$('.ys-bars-top i', yearM).forEach((b, k) => { b.className = k < i ? 'done' : k === i ? 'on' : ''; b.firstChild.style.animationDuration = YR_MS + 'ms'; });
  ysTimer();
}
function ysTimer() {
  clearTimeout(yr.timer);
  if (yr.paused || yr.slides[yr.i].final) return;
  yr.t0 = Date.now();
  yr.timer = setTimeout(() => ysGo(yr.i + 1), yr.left);
}
function ysPause(p) {
  if (!yr || yr.paused === p) return;
  yr.paused = p;
  yearM.classList.toggle('paused', p);
  if (p) { clearTimeout(yr.timer); yr.left -= Date.now() - yr.t0; } else ysTimer();
}
function closeYear() {
  if (!yr) return;
  clearTimeout(yr.timer);
  yr = null;
  yearM.classList.remove('open', 'paused');
  if (!detail.classList.contains('open')) document.body.style.overflow = '';
}
document.addEventListener('keydown', e => {
  if (!yr) return;
  if (e.key === 'Escape') closeYear();
  else if (e.key === 'ArrowRight' || e.key === ' ') ysGo(yr.i + 1);
  else if (e.key === 'ArrowLeft') ysGo(yr.i - 1);
  else return;
  e.preventDefault(); e.stopImmediatePropagation();
}, true);

// просмотры за последние 12 месяцев — по отметкам «Посмотрел» в окне фильма
function monthsPanel(delay, span) {
  const all = S.movies.flatMap(m => (R(m.id) || {}).views || []);
  const now = new Date(), months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    months.push({ key, d, n: all.filter(v => v.startsWith(key)).length });
  }
  const max = Math.max(1, ...months.map(x => x.n)), year = months.reduce((s, x) => s + x.n, 0);
  const rewatch = S.movies.reduce((s, m) => s + Math.max(0, ((R(m.id) || {}).views || []).length - 1), 0);
  const head = `<h3>Просмотры по месяцам <small>${year ? `за год ${year}${rewatch ? ` · пересмотров ${rewatch}` : ''}` : ''}</small></h3>`;
  if (!all.length) return `<div class="panel ${span}" style="animation-delay:${delay}ms">${head}<div class="nodata">Отмечайте просмотры кнопкой «+ Сегодня» в окне фильма — здесь появится график по месяцам.</div></div>`;
  return `<div class="panel ${span}" style="animation-delay:${delay}ms">${head}<div class="months">${months.map(x =>
    `<div class="mo" title="${x.d.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}: ${x.n}">
      <span class="mo-n">${x.n || ''}</span><div class="mo-bar"><i class="fil" data-w="${x.n / max * 100}"></i></div>
      <small>${x.d.toLocaleDateString('ru-RU', { month: 'short' }).replace('.', '')}</small></div>`).join('')}</div></div>`;
}

/* ================= достижения ================= */
function achCtx() {
  const rated = S.movies.filter(m => ov(m) >= 0);
  const rs = S.movies.map(m => R(m.id)).filter(Boolean);
  const by = f => rated.filter(f).length;
  const allOf = re => { const list = S.movies.filter(m => re.test(m.director || '')); return [list.filter(m => ov(m) >= 0).length, list.length]; };
  // больше всего оценок за один день: считается день первой оценки, а не последней правки
  // (у старых записей без ratedAt — день последнего изменения)
  const days = {};
  rs.forEach(r => {
    const at = overall(r) >= 0 && (r.ratedAt || r.updated);
    if (at) { const d = new Date(at).toDateString(); days[d] = (days[d] || 0) + 1; }
  });
  const bestDay = Math.max(0, ...Object.values(days));
  return { rated, rs, by, allOf, bestDay };
}
// v(c) — сколько набрано; lv — пороги уровней (1, 2, 3) или функция от c
// в описании {n} — цель уровня, {n:фильм,фильма,фильмов} — цель со словом в нужном падеже
const ACH = [
  { id: 'first', icon: '🎬', name: 'Первые шаги', desc: 'Оцените {n:фильм,фильма,фильмов}', lv: [1, 50, 100], v: c => c.rated.length },
  { id: 'critic', icon: '🏆', name: 'Кинокритик', desc: 'Оцените {n} фильмов', lv: [150, 300, 500], v: c => c.rated.length },
  { id: 'perfect', icon: '🎯', name: 'Перфекционист', desc: '{n:фильм,фильма,фильмов} по всем 7 критериям', lv: [1, 10, 50], v: c => c.rs.filter(r => CRIT.every(k => (r.scores || {})[k] > 0) || (r.seasonRatings && Object.values(r.seasonRatings).some(sr => CRIT.every(k => (sr.scores || {})[k] > 0)))).length },
  { id: 'generous', icon: '💎', name: 'Щедрая душа', desc: '{n} фильмов на «Отлично»', lv: [5, 20, 50], v: c => c.by(m => ov(m) >= 9) },
  { id: 'harsh', icon: '🗑️', name: 'Строгий критик', desc: '{n:фильм,фильма,фильмов} с оценкой «Провал»', lv: [1, 5, 15], v: c => c.by(m => ov(m) < 3) },
  { id: 'genres', icon: '🧭', name: 'Всеядный зритель', desc: 'Фильмы {n} разных жанров', lv: [6, 12, 18], v: c => new Set(c.rated.flatMap(m => m.genres)).size },
  { id: 'decades', icon: '⏳', name: 'Машина времени', desc: 'Фильмы из {n} разных десятилетий', lv: [4, 7, 10], v: c => new Set(c.rated.filter(m => m.year).map(m => Math.floor(m.year / 10))).size },
  { id: 'classic', icon: '📽️', name: 'Золотая классика', desc: '{n} фильмов, снятых до 1980 года', lv: [5, 15, 40], v: c => c.by(m => m.year && m.year < 1980) },
  { id: 'soviet', icon: '☭', name: 'Знаток советского кино', desc: 'Оцените {n} советских фильмов', lv: [5, 15, 30], v: c => c.by(isSoviet) },
  { id: 'russian', icon: '🪆', name: 'Наше кино', desc: 'Оцените {n} российских фильмов', lv: [5, 15, 30], v: c => c.by(isRussian) },
  // третий уровень — все фильмы режиссёра из каталога
  { id: 'nolan', icon: '🌀', name: 'Нолановед', desc: 'Оцените {n:фильм,фильма,фильмов} Кристофера Нолана', lv: c => [3, 6, c.allOf(/Кристофер Нолан/)[1]], v: c => c.allOf(/Кристофер Нолан/)[0] },
  { id: 'tarantino', icon: '🩸', name: 'Тарантиномания', desc: 'Оцените {n:фильм,фильма,фильмов} Квентина Тарантино', lv: c => [3, 6, c.allOf(/Тарантино/)[1]], v: c => c.allOf(/Тарантино/)[0] },
  { id: 'anim', icon: '🧸', name: 'Мультипликатор', desc: 'Оцените {n} мультфильмов', lv: [5, 15, 40], v: c => c.by(m => m.genres.includes('Мультфильм')) },
  { id: 'horror', icon: '👻', name: 'Не боюсь темноты', desc: 'Оцените {n} фильмов ужасов', lv: [5, 15, 40], v: c => c.by(m => m.genres.includes('Ужасы')) },
  { id: 'war', icon: '🎖️', name: 'Ветеран', desc: 'Оцените {n} военных фильмов', lv: [5, 15, 35], v: c => c.by(m => m.genres.includes('Военный')) },
  { id: 'series', icon: '📺', name: 'Сериаломан', desc: 'Оцените {n:сериал,сериала,сериалов}', lv: [3, 10, 30], v: c => c.by(m => m.genres.includes('Сериал')) },
  { id: 'fresh', icon: '✨', name: 'В тренде', desc: '{n} фильмов 2023 года и новее', lv: [5, 15, 40], v: c => c.by(m => m.year >= 2023) },
  { id: 'imdbtop', icon: '🥇', name: 'Золотой фонд', desc: '{n} фильмов с рейтингом IMDb 8+', lv: [10, 50, 150], v: c => c.by(m => m.imdb >= 8) },
  { id: 'contrarian', icon: '🙃', name: 'Своё мнение', desc: 'Разойтись с IMDb на 3+ балла: {n:раз,раза,раз}', lv: [1, 5, 15], v: c => c.by(m => m.imdb && Math.abs(ov(m) - m.imdb) >= 3) },
  { id: 'marathon', icon: '🏃', name: 'Марафонец', desc: 'Оцените {n:фильм,фильма,фильмов} за один день', lv: [3, 6, 10], v: c => c.bestDay },
  { id: 'favs', icon: '❤️', name: 'Коллекционер', desc: '{n} фильмов в избранном', lv: [5, 20, 50], v: c => c.rs.filter(r => r.favorite).length },
  { id: 'planner', icon: '🔖', name: 'Планировщик', desc: '{n} фильмов в «Смотреть позже»', lv: [5, 20, 50], v: c => c.rs.filter(r => r.watch).length },
  { id: 'curator', icon: '🗂️', name: 'Куратор', desc: '{n:коллекция,коллекции,коллекций} хотя бы с 3 фильмами', lv: [1, 3, 6], v: () => S.colls.filter(c => c.ids.length >= 3).length },
  { id: 'world', icon: '🌍', name: 'Кругосветка', desc: 'Фильмы из {n:страны,стран,стран}', lv: [5, 15, 30], v: c => new Set(c.rated.flatMap(m => m.country || [])).size },
  { id: 'tourney', icon: '🥊', name: 'Главный судья', desc: 'Проведите {n:турнир,турнира,турниров} фильмов', lv: [1, 5, 15], v: () => gstat.tourn },
  { id: 'eye', icon: '👁️', name: 'Зоркий глаз', desc: 'Угадайте {n:кадр,кадра,кадров} из 10 за одну игру', lv: [5, 8, 10], v: () => gstat.quizRight },
  { id: 'notes', icon: '✍️', name: 'Летописец', desc: 'Заметки к {n} фильмам', lv: [5, 20, 50], v: c => c.rs.filter(r => (r.comment || '').trim() || (r.seasonRatings && Object.values(r.seasonRatings).some(sr => (sr.comment || '').trim()))).length },
];
const LV_NAME = ['', 'Бронза', 'Серебро', 'Золото'];
const plural = (n, one, few, many) => { const a = n % 100, b = n % 10; return a >= 11 && a <= 14 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; };
const achText = (desc, n) => desc.replace(/\{n(?::([^}]+))?\}/, (_, w) => w ? `${n} ${plural(n, ...w.split(','))}` : n);
// состояние достижения: достигнутый уровень и цель следующего
function achState(a, c) {
  const v = a.v(c), lv = typeof a.lv === 'function' ? a.lv(c) : a.lv;
  const level = lv.filter(g => g > 0 && v >= g).length, max = lv.length;
  const goal = lv[Math.min(level, max - 1)];
  // уровень цвета: у одноуровневых сразу «золото»
  const metal = level === 0 ? 0 : level === max ? 3 : level;
  return { a, v: Math.min(v, goal), lv, level, max, goal, metal, done: max > 0 && lv[0] > 0 && level === max,
    desc: achText(a.desc, goal) };
}
let achSeen = load('kc_ach', null);
// открытые уровни в виде ключей «id:уровень»
const achDone = () => { const c = achCtx(); return ACH.flatMap(a => { const s = achState(a, c); return Array.from({ length: s.level }, (_, k) => `${a.id}:${k + 1}`); }); };
// старый формат (без уровней) молча переводится на новый, чтобы не засыпать уведомлениями
if (achSeen && achSeen.some(k => !k.includes(':'))) achSeen = null;

// новые уровни — уведомлением; уже открытые запоминаются, чтобы не повторяться
const checkAch = debounce(() => {
  const done = achDone();
  if (!achSeen) { achSeen = done; keep('kc_ach', achSeen); return; }
  const fresh = done.filter(k => !achSeen.includes(k));
  if (!fresh.length) return;
  achSeen = [...new Set([...achSeen, ...done])];
  keep('kc_ach', achSeen);
  // если за раз открылось несколько уровней одного достижения, показываем только старший
  const c = achCtx();
  const ids = [...new Set(fresh.map(k => k.split(':')[0]))];
  ids.forEach((id, i) => setTimeout(() => achToast(achState(ACH.find(x => x.id === id), c)), i * 900));
}, 700);

// уровень: подпись и три деления
const lvPips = s => s.max > 1 ? `<span class="lv-pips">${[1, 2, 3].map(k => `<i class="${k <= s.level ? 'on' : ''}"></i>`).join('')}</span>` : '';

// карточка нового достижения: выезжает сверху, закрывается сама, по нажатию или смахиванием вверх
const ACH_SHOW = 5200;
function achToast(s) {
  const a = s.a, el = document.createElement('div');
  el.className = 'achpop';
  el.dataset.m = s.metal;
  el.style.setProperty('--life', ACH_SHOW + 'ms');
  const desc = s.max > 1 ? achText(a.desc, s.lv[s.level - 1]) : a.desc;
  el.innerHTML = `<div class="ap-ico"><span>${a.icon}</span></div>
    <div class="ap-t"><small>${s.max > 1 && s.level > 1 ? 'Новый уровень' : 'Достижение открыто'}</small><b>${esc(a.name)}</b><span>${esc(desc)}</span></div>
    ${s.max > 1 ? `<div class="ap-n"><em>${LV_NAME[s.metal]}</em>${lvPips(s)}</div>` : ''}<i class="ap-bar"></i>`;
  $('#achPops').appendChild(el);
  const close = () => {
    if (el.classList.contains('out')) return;
    clearTimeout(timer);
    el.classList.add('out');
    setTimeout(() => el.remove(), 450);
  };
  const timer = setTimeout(close, ACH_SHOW);
  el.onclick = close;
  let y0 = null;
  el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; el.style.transition = 'none'; }, { passive: true });
  el.addEventListener('touchmove', e => {
    const dy = Math.min(0, e.touches[0].clientY - y0);
    el.style.transform = `translateY(${dy}px)`; el.style.opacity = 1 + dy / 120;
  }, { passive: true });
  el.addEventListener('touchend', e => {
    const dy = e.changedTouches[0].clientY - y0;
    el.style.transition = ''; el.style.transform = ''; el.style.opacity = '';
    if (dy < -35) close();
  });
}

function achPanel(delay) {
  const c = achCtx();
  const items = ACH.map(a => achState(a, c));
  const got = items.reduce((s, x) => s + x.level, 0), all = items.reduce((s, x) => s + x.max, 0);
  return `<div class="panel span4" style="animation-delay:${delay}ms"><h3>Достижения <small>уровней ${got} из ${all}</small></h3>
    <div class="ach-grid">${items.map((x, i) => `
      <div class="ach ${x.level ? 'got' : ''} ${x.done ? 'done' : ''}" data-m="${x.metal}" style="animation-delay:${delay + 60 + i * 25}ms">
        <div class="ach-ico">${x.a.icon}</div>
        <div class="ach-t"><b>${x.a.name}${x.level && x.max > 1 ? `<em class="lv-tag">${LV_NAME[x.metal]}</em>` : ''}</b><span>${x.done && x.max > 1 ? achText(x.a.desc, x.goal) + ' — все уровни' : x.desc}</span>
          <div class="ach-bar"><i class="fil" data-w="${x.goal ? x.v / x.goal * 100 : 0}"></i></div></div>
        <div class="ach-n">${x.done ? '✓' : `${x.v}/${x.goal}`}${lvPips(x)}</div>
      </div>`).join('')}</div></div>`;
}

/* ================= настройки ================= */
// раньше это жило в конце «Статистики», где его никто не находил
const settingsM = $('#settings');
function openSettings() {
  settingsM.innerHTML = `<div class="backdrop"></div><div class="sheet roul settings-s"><button class="x" title="Закрыть (Esc)">✕</button><div class="s-body"></div></div>`;
  $('.x', settingsM).onclick = $('.backdrop', settingsM).onclick = closeSettings;
  renderSettings();
  settingsM.classList.add('open');
}
function closeSettings() { settingsM.classList.remove('open'); }
function snapsHTML() {
  const snaps = load('kc_snaps', []);
  if (!Array.isArray(snaps) || !snaps.length) return '';
  return `<section class="s-sec"><h4>Автокопии на этом устройстве</h4>
    <p class="s-note">Снимок делается раз в день при первом запуске. Если после обновления или по ошибке что-то пропало — верните вчерашнее состояние.</p>
    <div class="snaps">${snaps.map((s, i) => `<div class="snap"><span><b>${esc(s.day)}</b> · ${s.n} ${plural(s.n, 'запись', 'записи', 'записей')}</span><button class="btn sm" data-snap="${i}">Вернуть</button></div>`).join('')}</div></section>`;
}
function renderSettings() {
  const body = $('.s-body', settingsM);
  if (!body) return;
  const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  body.innerHTML = `<h2>Настройки</h2>
    <section class="s-sec"><h4>Тема</h4><div class="s-seg">
      <button data-theme-set="dark" class="${theme === 'dark' ? 'on' : ''}">🌙 Тёмная</button><button data-theme-set="light" class="${theme === 'light' ? 'on' : ''}">☀️ Светлая</button></div></section>
    <section class="s-sec"><h4 id="ambient-label">Анимация фона</h4>
      <div class="s-seg ambient-options" role="group" aria-labelledby="ambient-label">
        ${AMBIENT.map(({ id, name }) => `<button type="button" data-ambient="${id}">${name}</button>`).join('')}
      </div></section>
    ${window.KinoraSync ? KinoraSync.html() : ''}
    <section class="s-sec">${accentPanel()}</section>
    ${window.KinoraTG ? KinoraTG.settingsHTML() : ''}
    <section class="s-sec">${backupPanel()}</section>
    ${snapsHTML()}
    ${(host || droid) ? `<section class="s-sec"><h4>Обновления</h4>
      <p class="s-note" id="updVerNote">Текущая версия данных: проверяю…</p>
      <div class="bk-acts"><button class="btn" id="updCheckBtn">🔄 Проверить обновления</button><button class="btn ghost" id="updReloadBtn">Обновить экран</button></div></section>` : ''}
    <section class="s-sec"><h4>Справка</h4><button class="btn" data-s="tour">Пройти экскурсию по Kinora</button></section>`;
  $$('[data-theme-set]', body).forEach(b => b.onclick = e => { setTheme(b.dataset.themeSet, e); setTimeout(renderSettings, 50); });
  const ambientButtons = $$('[data-ambient]', body);
  const paintAmbient = () => ambientButtons.forEach(b => {
    const active = b.dataset.ambient === ambient.dataset.effect;
    b.classList.toggle('on', active);
    b.setAttribute('aria-pressed', String(active));
  });
  paintAmbient();
  ambientButtons.forEach(b => b.onclick = () => {
    if (b.dataset.ambient === ambient.dataset.effect) return;
    setAmbient(b.dataset.ambient);
    keep('kc_ambient', ambient.dataset.effect);
    paintAmbient();
  });
  $('[data-s="tour"]', body).onclick = () => { closeSettings(); startTour(); };
  if (host || droid) {
    const baseMoviesCount = S.movies.filter(x => !x.custom).length;
    const verEl = $('#updVerNote', body);
    if (verEl) verEl.textContent = `Фильмов в каталоге: ${baseMoviesCount.toLocaleString('ru-RU')}`;
    fetch(host ? '../data/manifest.json' : '../manifest.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(m => {
      const el = $('#updVerNote', body);
      if (el) el.textContent = (m && m.version ? `Установлена версия сборки: v${m.version} · ` : '') + `фильмов в каталоге: ${baseMoviesCount.toLocaleString('ru-RU')}`;
    }).catch(() => { });
    const chk = $('#updCheckBtn', body), rel = $('#updReloadBtn', body);
    if (rel) rel.onclick = () => location.reload();
    if (chk) chk.onclick = async () => {
      chk.disabled = true; chk.textContent = 'Проверяю…';
      if (host) {
        const res = await call('checkUpdate');
        chk.disabled = false; chk.textContent = '🔄 Проверить обновления';
        if (!res.error) toast('✅ Установлена последняя версия');
      } else if (droid && droid.checkUpdate) {
        const doneChk = () => { if (chk.isConnected) { chk.disabled = false; chk.textContent = '🔄 Проверить обновления'; } };
        window.kinoraUpdNone = () => { doneChk(); toast('✅ Установлена последняя версия'); };
        window.kinoraUpdError = () => { doneChk(); toast('⚠ Не удалось проверить обновление — проверьте интернет', 'warn'); };
        window.kinoraUpdBusy = () => { doneChk(); toast('⬇ Обновление уже скачивается…'); };
        droid.checkUpdate();
        setTimeout(() => { if (chk.isConnected && chk.disabled) doneChk(); }, 12000);
      }
    };
  }
  $$('[data-snap]', body).forEach(b => b.onclick = () => restoreSnapshot(+b.dataset.snap));
  wireBackup(body);
  if (window.KinoraSync) KinoraSync.wire(body);
  if (window.KinoraTG) KinoraTG.wireSettings(body);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && settingsM.classList.contains('open')) closeSettings(); });
function settingsLink() {
  return `<div class="panel span4 s-link"><span>Тема, цвет оформления и резервная копия оценок — в настройках</span>
    <button class="btn" data-open-settings>⚙ Настройки</button></div>`;
}
function wireSettingsLink(root) { const b = $('[data-open-settings]', root); if (b) b.onclick = () => openSettings(); }

/* ================= резервная копия ================= */
const offlineReady = () => !host && 'caches' in window && navigator.serviceWorker && navigator.serviceWorker.controller;
// когда последний раз сохраняли копию: «сегодня», «3 дня назад», «ещё ни разу»
function backupAge() {
  const at = load('kc_backup_at', null), t = at && Date.parse(at);
  if (!t) return { days: Infinity, text: 'ещё ни разу' };
  const days = Math.floor((Date.now() - t) / 864e5);
  return { days, text: days < 1 ? 'сегодня' : days === 1 ? 'вчера' : `${days} ${plural(days, 'день', 'дня', 'дней')} назад` };
}
function backupPanel() {
  const age = backupAge(), old = !host && age.days > 14;
  return `<div class="panel span4 backup"><h3>Резервная копия</h3>
    <p class="nodata">${window.KinoraTG ? 'В Telegram оценки, списки и коллекции сохраняются в облаке Telegram и одинаковы на всех ваших устройствах. Файл копии нужен, чтобы перенести их в Kinora на компьютере или телефоне.' : 'Оценки, заметки, списки и коллекции хранятся только на этом устройстве.'} Сохраните их в файл, чтобы не потерять или перенести на другой телефон или компьютер. Загрузить можно и файл <b>ratings.json</b> из папки Kinora на компьютере.${droid ? ' Раз в неделю копия сохраняется в «Загрузки/Kinora» сама.' : ''}</p>
    ${host ? '' : `<p class="bk-age${old ? ' old' : ''}">Последняя копия: <b>${age.text}</b></p>`}
    <div class="bk-acts"><button class="btn accent" data-bk="export">Сохранить в файл</button><button class="btn" data-bk="import">Загрузить из файла</button>
    ${offlineReady() ? '<button class="btn" data-bk="offline">Скачать постеры для работы без интернета</button>' : ''}</div></div>`;
}
function wireBackup(root) {
  $$('[data-acc]', root).forEach(b => b.onclick = () => {
    keep('kc_accent', b.dataset.acc); applyAccent(b.dataset.acc);
    $$('[data-acc]', root).forEach(x => x.classList.toggle('on', x === b));
  });
  $('[data-bk="export"]', root).onclick = exportBackup;
  $('[data-bk="import"]', root).onclick = importBackup;
  const off = $('[data-bk="offline"]', root);
  if (off) off.onclick = () => cacheAllPosters(off);
}

function backupData() {
  return JSON.stringify({
    app: 'kinora', version: 1, saved: new Date().toISOString(), ratings: S.ratings,
    custom: S.movies.filter(m => m.custom).map(({ custom, _hay, ...m }) => m),
    collections: S.colls,
  }, null, 1);
}
const backupDone = () => { keep('kc_backup_at', new Date().toISOString()); if (settingsM.classList.contains('open')) renderSettings(); };

function exportBackup() {
  const data = backupData();
  const name = `kinora-оценки-${dayKey()}.json`;
  if (droid) {
    const err = droid.saveFile(name, 'application/json', data);
    toast(err ? '⚠ ' + err : '💾 Файл с оценками сохранён в «Загрузки/Kinora»');
    if (!err) backupDone();
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('💾 Файл с оценками сохранён в «Загрузки»');
  backupDone();
}

// снимки данных прямо на устройстве: по одному на день, последние 3 дня. Делаются при запуске — до того,
// как новая версия что-то изменит, — так что после любого обновления можно вернуть вчерашнее состояние
function snapshot() {
  try {
    const n = Object.keys(S.ratings).length, mine = S.movies.filter(m => m.custom);
    if (!n && !S.colls.length && !mine.length) return;   // пустое не кладём поверх хорошего
    let snaps = load('kc_snaps', []);
    if (!Array.isArray(snaps)) snaps = [];
    const day = dayKey();
    if (snaps[0] && snaps[0].day === day) return;        // сегодняшний уже есть — он самый ранний за день
    snaps.unshift({ day, at: new Date().toISOString(), n, ratings: S.ratings,
      custom: mine.map(({ custom, _hay, ...m }) => m), collections: S.colls });
    snaps = snaps.slice(0, 3);
    // места мало — оставляем хотя бы самый свежий
    try { localStorage.setItem('kc_snaps', JSON.stringify(snaps)); }
    catch { try { localStorage.setItem('kc_snaps', JSON.stringify(snaps.slice(0, 1))); } catch { } }
  } catch { }
}
function restoreSnapshot(i) {
  const s = (load('kc_snaps', []) || [])[i];
  if (!s) return;
  if (!confirm(`Вернуть оценки, списки и коллекции к состоянию на ${s.day}?\nЗаписей в снимке: ${s.n}. Изменения после этой даты пропадут.`)) return;
  S.ratings = {};
  Object.entries(s.ratings || {}).forEach(([k, r]) => { const c = cleanRating(r); if (c) S.ratings[String(k)] = c; });
  const ids = new Set(S.movies.filter(m => !m.custom).map(m => m.id));
  S.movies = S.movies.filter(m => !m.custom).concat((s.custom || []).map(fixOwnMovie).filter(m => m && !ids.has(m.id))
    .map(m => ({ ...m, title: m.title || m.orig || m.id, genres: m.genres || [], actors: m.actors || [], custom: true })));
  S.colls = (s.collections || []).filter(c => c && c.id && Array.isArray(c.ids));
  reconcileCustom(false);
  saveRatings(); saveCustom(); saveColls();
  S.movies.forEach(m => { const c = cards.get(m.id); if (c) badges(c, m); });
  tasteCache = null; recsDirty = true;
  buildGenres(); buildCountry(); buildYears(); renderMoods(); render();
  closeSettings();
  toast(`✅ Восстановлено состояние на ${s.day}`);
}

// на телефоне (APK) — тихая автокопия раз в неделю в «Загрузки/Kinora»; в браузере так нельзя — там напоминание
// раз в две недели. На компьютере оценки и так лежат файлом в папке Kinora.
function backupCheck() {
  // в Telegram оценки и так лежат в облаке Telegram
  if (host || window.KinoraTG || Object.keys(S.ratings).length < 3) return;
  const age = backupAge();
  if (droid && age.days >= 7) {
    try {
      const err = droid.saveFile(`kinora-автокопия-${dayKey()}.json`, 'application/json', backupData());
      if (!err) { backupDone(); toast('💾 Автокопия оценок сохранена в «Загрузки/Kinora»'); return; }
    } catch { }
  }
  if (age.days < 14 || load('kc_backup_nag', '') === dayKey()) return;
  keep('kc_backup_nag', dayKey());
  const t = document.createElement('div');
  t.className = 'toast warn bk-nag';
  t.innerHTML = `<span>Резервная копия оценок: <b>${esc(age.text)}</b>. Сохраните файл, чтобы не потерять оценки.</span><button class="btn accent">Сохранить</button>`;
  $('button', t).onclick = () => { exportBackup(); t.remove(); };
  $('#toasts').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 12000);
}

// принимает и свою резервную копию, и ratings.json из Windows-версии
async function importBackup() {
  const f = await pickFile('.json,application/json');
  if (!f) return;
  let d;
  try { d = JSON.parse(await f.text()); } catch { d = null; }
  return importBackupData(d);
}
// null — файл не подошёл или от загрузки отказались, иначе число загруженных записей
async function importBackupData(d) {
  const full = d && d.app === 'kinora';
  const ratings = full ? d.ratings : d;
  if (!ratings || typeof ratings !== 'object' || Array.isArray(ratings)) { toast('⚠ Это не файл с оценками Kinora'); return null; }
  // каждая запись проверяется: числа — числами, текст — текстом, лишнее отбрасывается
  const entries = Object.entries(ratings).map(([k, r]) => [String(k), cleanRating(r)]).filter(([, r]) => r);
  if (!entries.length) { toast('⚠ В файле нет оценок Kinora'); return null; }
  if (!confirm(`Загрузить записей: ${entries.length}?\nОценки к тем же фильмам на этом устройстве заменятся, остальные останутся.`)) return null;
  const ids = new Set(S.movies.map(m => m.id));
  (full && Array.isArray(d.custom) ? d.custom : []).map(cleanMovie).forEach(m => {
    if (m && !ids.has(m.id)) S.movies.push({ ...m, title: m.title || m.orig || m.id, genres: m.genres || [], actors: m.actors || [], custom: true });
  });
  entries.forEach(([k, r]) => S.ratings[k] = r);
  // коллекции из копии: с тем же id заменяются, новые добавляются
  (full && Array.isArray(d.collections) ? d.collections : []).forEach(c => {
    if (!c || !c.id || !Array.isArray(c.ids)) return;
    const v = { id: String(c.id), name: String(c.name || 'Коллекция'), desc: String(c.desc || ''), ids: c.ids.filter(x => typeof x === 'string'), created: c.created };
    const i = S.colls.findIndex(x => x.id === v.id);
    if (i >= 0) S.colls[i] = v; else S.colls.push(v);
  });
  reconcileCustom(false);
  saveRatings(); saveCustom(); saveColls();
  achSeen = achDone(); keep('kc_ach', achSeen);
  kinoraRefresh();
  toast(`✅ Загружено записей: ${entries.length}`);
  return entries.length;
}
function cloneRating(r) {
  return {
    ...r,
    scores: { ...(r.scores || {}) },
    ...(r.views ? { views: [...r.views] } : {}),
    ...(r.seasonRatings ? { seasonRatings: JSON.parse(JSON.stringify(r.seasonRatings)) } : {}),
  };
}
function mergeRatingEntry(dst, src) {
  if (!src) return dst;
  if (!dst) return { ...cloneRating(src), updated: new Date().toISOString() };
  const dScore = overall(dst) >= 0, sScore = overall(src) >= 0;
  const useSrc = !dScore ? sScore : (sScore && String(src.updated || '') > String(dst.updated || ''));
  const out = cloneRating(useSrc ? src : dst), sec = useSrc ? dst : src;
  out.favorite = !!(dst.favorite || src.favorite);
  out.watch = !!(dst.watch || src.watch);
  if (dst.done || src.done) out.done = true;
  const ms = Math.max(dst.seasons || 0, src.seasons || 0);
  if (ms) {
    out.seasons = ms;
    const me = (dst.seasons || 0) === (src.seasons || 0)
      ? Math.max(dst.ep || 0, src.ep || 0)
      : ((src.seasons || 0) > (dst.seasons || 0) ? src.ep : dst.ep);
    if (me) out.ep = me;
  }
  const views = [...new Set([...(dst.views || []), ...(src.views || [])])].sort();
  if (views.length) out.views = views;
  const cd = (dst.comment || '').trim(), cs = (src.comment || '').trim();
  out.comment = cd && cs && cd !== cs ? `${cd}\n${cs}` : (cd || cs);
  if (sec.seasonRatings) {
    out.seasonRatings = out.seasonRatings || {};
    for (const [k, sv] of Object.entries(sec.seasonRatings)) {
      if (!out.seasonRatings[k]) out.seasonRatings[k] = JSON.parse(JSON.stringify(sv));
    }
  }
  const dates = [dst.ratedAt, src.ratedAt].filter(Boolean).sort();
  if (dates.length && overall(out) >= 0) out.ratedAt = dates[0];
  out.updated = new Date().toISOString();
  return out;
}
// если пользователь добавил будущий фильм вручную раньше, а потом тот появился в общем каталоге —
// объединяем карточки без потери оценки, заметок, статуса просмотра и коллекций
function reconcileCustom(flush = false) {
  const base = S.movies.filter(m => !m.custom), custom = S.movies.filter(m => m.custom);
  if (!base.length || !custom.length) return false;
  const byId = new Map(), byImdb = new Map(), byKp = new Map(), byTitle = new Map(), byOrig = new Map();
  const push = (map, k, v) => { if (!k) return; const a = map.get(k); if (a) a.push(v); else map.set(k, [v]); };
  for (const m of base) {
    byId.set(m.id, m);
    if (m.imdbId) { const k = String(m.imdbId).trim(); if (k && !byImdb.has(k)) byImdb.set(k, m); }
    if (m.kp) { const k = String(m.kp).trim(); if (k && !byKp.has(k)) byKp.set(k, m); }
    push(byTitle, norm(m.title), m);
    push(byOrig, norm(m.orig), m);
  }
  const matchBase = cm => {
    if (byId.has(cm.id)) return byId.get(cm.id);
    const im = cm.imdbId ? String(cm.imdbId).trim() : '', kp = cm.kp ? String(cm.kp).trim() : '';
    if (im && byImdb.has(im)) return byImdb.get(im);
    if (kp && byKp.has(kp)) {
      const b = byKp.get(kp);
      if (!cm.year || !b.year || Math.abs(cm.year - b.year) <= 2) return b;
    }
    const cs = isSeries(cm), cy = Number(cm.year) || 0;
    const cands = [...(byTitle.get(norm(cm.title)) || []), ...(byOrig.get(norm(cm.orig)) || [])];
    return cands.find(b => {
      if (isSeries(b) !== cs) return false;
      const by = Number(b.year) || 0;
      if (!cy || !by || Math.abs(cy - by) > 1) return false;
      if (im && b.imdbId && im !== String(b.imdbId).trim()) return false;
      if (kp && b.kp && kp !== String(b.kp).trim()) return false;
      return true;
    }) || null;
  };
  let chCustom = false, chRatings = false, chColls = false;
  const keepCustom = [];
  for (const cm of custom) {
    const bm = matchBase(cm);
    if (!bm) { keepCustom.push(cm); continue; }
    chCustom = true;
    if (S.ratings[cm.id]) {
      S.ratings[bm.id] = mergeRatingEntry(S.ratings[bm.id], S.ratings[cm.id]);
      delete S.ratings[cm.id];
      chRatings = true;
    }
    for (const c of S.colls) {
      if (!c.ids.includes(cm.id)) continue;
      c.ids = [...new Set(c.ids.map(x => x === cm.id ? bm.id : x))];
      chColls = true;
    }
    cards.get(cm.id)?.remove(); cards.delete(cm.id);
    if (!host && localPosters[cm.id]) { delete localPosters[cm.id]; posterDB.del(cm.id).catch(() => {}); }
    if (S.cur === cm) S.cur = bm;
  }
  if (!chCustom) return false;
  S.movies = [...base, ...keepCustom];
  if (flush) {
    saveCustom();
    if (chRatings) persistRatings();
    if (chColls) persistColls();
  }
  return true;
}
// оценки, свои фильмы или коллекции поменялись целиком (загрузка копии, синхронизация) — перерисовать всё
function kinoraRefresh() {
  S.movies.forEach(m => { const c = cards.get(m.id); if (c) badges(c, m); });
  tasteCache = null; recsDirty = true;
  buildGenres(); buildCountry(); buildYears(); renderMoods(); render();
}

// постеры кэшируются по мере просмотра; эта кнопка скачивает сразу все
async function cacheAllPosters(btn) {
  btn.disabled = true;
  const c = await caches.open('kinora-posters-v1');
  const list = S.movies.map(purl).filter(u => !u.startsWith('data:'));
  let done = 0;
  for (let i = 0; i < list.length; i += 8) {
    await Promise.all(list.slice(i, i + 8).map(async u => {
      try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); } } catch { }
      done++;
    }));
    btn.textContent = `Скачиваю постеры… ${done} из ${list.length}`;
  }
  btn.textContent = 'Постеры сохранены ✓';
  toast('✅ Каталог теперь открывается и без интернета');
}

/* ================= рулетка «Что посмотреть?» ================= */
const roul = $('#roulette');
const ROUL_SRC = [['unrated', 'Неоценённые'], ['watch', 'Смотреть позже'], ['all', 'Все фильмы']];
const R_ITEM = 150, R_STEP = 164, R_WIN = 42;
let roulSrc = 'unrated', roulItems = [], spinning = false;

function roulPool() {
  return S.movies.filter(m => {
    const r = R(m.id);
    if (roulSrc === 'unrated' && ov(m) >= 0) return false;
    if (roulSrc === 'watch' && !(r && r.watch)) return false;
    if (roulSrc === 'coll' && !(curColl() || { ids: [] }).ids.includes(m.id)) return false;
    if (S.genre && !m.genres.includes(S.genre)) return false;
    if (S.country && !madeIn(m, S.country)) return false;
    if (S.mood && !moodsOf(m).includes(S.mood)) return false;
    return inYears(m) && imdbOk(m);
  });
}

function stripHTML(list) {
  return list.map(m => `<div class="r-item"><div class="poster" style="--h:${hue(m.title)}"><img src="${purl(m)}" alt=""><div class="ph">${esc(m.title)}</div></div></div>`).join('');
}

function openRoulette() {
  const cond = [S.mood && MOOD[S.mood].e + ' ' + MOOD[S.mood].name, S.genre, S.country, !yearsAll() && `${S.y1}–${S.y2}`, S.imdbMin && `IMDb ${S.imdbMin}+`].filter(Boolean);
  // внутри открытой коллекции можно крутить только её фильмы
  const inColl = S.view === 'coll' && curColl();
  const srcs = inColl ? [['coll', 'Коллекция'], ...ROUL_SRC] : ROUL_SRC;
  if (inColl) roulSrc = 'coll'; else if (roulSrc === 'coll') roulSrc = 'unrated';
  roul.innerHTML = `<div class="backdrop"></div>
    <div class="sheet roul">
      <button class="x" title="Закрыть (Esc)">✕</button>
      <h2>Что посмотреть?</h2>
      <div class="r-sub">Крутите ленту — Kinora выберет фильм за вас${cond.length ? `<br>Учитываются фильтры: <b>${esc(cond.join(' · '))}</b>` : ''}</div>
      <div class="seg">${srcs.map(([k, n]) => `<button data-k="${k}" class="${k === roulSrc ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="r-window"><div class="r-strip"></div><div class="r-mark"></div></div>
      <div class="r-result"></div>
      <div class="r-foot"><button class="btn accent r-spin">🎲 Крутить</button></div>
    </div>`;
  $('.x', roul).onclick = $('.backdrop', roul).onclick = closeRoulette;
  $$('.seg button', roul).forEach(b => b.onclick = () => {
    if (spinning) return;
    roulSrc = b.dataset.k;
    $$('.seg button', roul).forEach(x => x.classList.toggle('on', x === b));
    previewStrip();
  });
  $('.r-spin', roul).onclick = spin;
  roul.classList.add('open');
  previewStrip();
}

function closeRoulette() { if (!spinning) roul.classList.remove('open'); }

function placeStrip(index, extra = 0) {
  return $('.r-window', roul).clientWidth / 2 - (index * R_STEP + R_ITEM / 2) + extra;
}

function previewStrip() {
  const pool = roulPool(), strip = $('.r-strip', roul), res = $('.r-result', roul);
  strip.getAnimations().forEach(a => a.cancel());
  res.innerHTML = '';
  $('.r-spin', roul).disabled = !pool.length;
  $('.r-spin', roul).innerHTML = '🎲 Крутить';
  if (!pool.length) {
    roulItems = [];
    strip.innerHTML = '';
    res.innerHTML = '<div class="r-empty">Под эти условия нет ни одного фильма — смените источник или фильтры</div>';
    return;
  }
  roulItems = Array.from({ length: 9 }, () => pool[Math.random() * pool.length | 0]);
  strip.innerHTML = stripHTML(roulItems);
  strip.style.transform = `translateX(${placeStrip(4)}px)`;
}

function spin() {
  const pool = roulPool();
  if (spinning || !pool.length) return;
  spinning = true;
  const strip = $('.r-strip', roul), mark = $('.r-mark', roul), res = $('.r-result', roul), btn = $('.r-spin', roul);
  const winner = pool[Math.random() * pool.length | 0];
  // первые карточки оставляем как были, чтобы старт выглядел непрерывно
  const items = [...roulItems.slice(0, 9)];
  while (items.length < R_WIN + 5) items.push(items.length === R_WIN ? winner : pool[Math.random() * pool.length | 0]);
  strip.getAnimations().forEach(a => a.cancel());
  strip.innerHTML = stripHTML(items);
  roulItems = items;
  res.innerHTML = '';
  btn.disabled = true;
  $$('.seg button', roul).forEach(b => b.disabled = true);

  const x0 = placeStrip(4), jitter = (Math.random() - .5) * R_ITEM * .7, x1 = placeStrip(R_WIN, jitter);
  const run = strip.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }],
    { duration: calm ? 300 : 5600, easing: 'cubic-bezier(.12, .7, .1, 1)', fill: 'forwards' });

  // «щелчок» указателя, когда мимо него проезжает очередной постер
  let last = -1;
  const w = $('.r-window', roul).clientWidth;
  (function tick() {
    if (!spinning) return;
    const x = new DOMMatrix(getComputedStyle(strip).transform).m41;
    const i = Math.round((w / 2 - x - R_ITEM / 2) / R_STEP);
    if (i !== last) { last = i; mark.classList.remove('tick'); void mark.offsetWidth; mark.classList.add('tick'); }
    requestAnimationFrame(tick);
  })();

  run.finished.then(() => {
    const settle = strip.animate([{ transform: `translateX(${x1}px)` }, { transform: `translateX(${placeStrip(R_WIN)}px)` }],
      { duration: 450, easing: EASE, fill: 'forwards' });
    return settle.finished;
  }).then(() => {
    spinning = false;
    const win = strip.children[R_WIN];
    win.classList.add('win');
    btn.disabled = false;
    btn.innerHTML = '🎲 Ещё раз';
    $$('.seg button', roul).forEach(b => b.disabled = false);
    const wr = R(winner.id), watching = !!(wr && wr.watch);
    res.innerHTML = `<div class="r-title">${esc(winner.title)}</div>
      <div class="r-meta">${winner.year || ''}${winner.genres.slice(0, 3).map(g => ' · ' + esc(g)).join('')}${winner.director ? ' · реж. ' + esc(winner.director) : ''}</div>
      ${winner.desc ? `<p>${esc(winner.desc)}</p>` : ''}
      <div class="r-acts"><button class="btn accent" data-r="open">Открыть фильм</button>
        <button class="btn" data-r="watch">${watching ? '✓ В «Смотреть позже»' : '🔖 Смотреть позже'}</button></div>`;
    $('[data-r="open"]', res).onclick = () => { const p = $('.poster', win); roul.classList.remove('open'); openDetail(winner, p); };
    $('[data-r="watch"]', res).onclick = e => {
      toggleWatch(winner);
      const on = !!(R(winner.id) && R(winner.id).watch);
      e.currentTarget.innerHTML = on ? '✓ В «Смотреть позже»' : '🔖 Смотреть позже';
    };
  });
}

/* ================= рекомендации «Для вас» ================= */
// вкус считается по своим оценкам: режиссёры, актёры, жанры, настроения, страны и десятилетия,
// которые вы оцениваете выше своей средней, поднимают похожие неоценённые фильмы
const REC_MIN = 5, REC_N = 18;
// вес признака: режиссёр говорит о вкусе больше, чем жанр или десятилетие
const FW = { d: 1.2, a: .8, g: .7, m: .6, c: .4, y: .35 };
// сглаживание: признак, встреченный один-два раза, весит меньше подтверждённого многими оценками
const FK = { d: 2, a: 2, g: 4, m: 4, c: 4, y: 4 };
const featMemo = new WeakMap();
const recHidden = new Set(load('kc_rec_hide', []));
let tasteCache = null, recsDirty = true;

function featuresOf(m) {
  let f = featMemo.get(m);
  if (!f) featMemo.set(m, f = [
    ...people(m.director).map(p => 'd' + p), ...m.actors.slice(0, 5).map(p => 'a' + p),
    ...m.genres.map(g => 'g' + g), ...moodsOf(m).map(x => 'm' + x),
    ...(m.country || []).slice(0, 2).map(c => 'c' + c), ...(m.year ? ['y' + Math.floor(m.year / 10)] : []),
  ]);
  return f;
}

// false — оценок пока мало
function taste() {
  if (tasteCache !== null) return tasteCache;
  const rated = S.movies.map(m => ({ m, s: ov(m) })).filter(x => x.s >= 0);
  if (rated.length < REC_MIN) return tasteCache = false;
  const mu = rated.reduce((a, x) => a + x.s, 0) / rated.length, acc = new Map();
  for (const x of rated) for (const k of featuresOf(x.m)) {
    const a = acc.get(k) || { sum: 0, n: 0, best: null };
    a.sum += x.s - mu; a.n++;
    if (!a.best || x.s > a.best.s) a.best = x;
    acc.set(k, a);
  }
  const w = new Map();
  acc.forEach((a, k) => w.set(k, { v: a.sum / (a.n + FK[k[0]]), best: a.best }));
  return tasteCache = { mu, w, n: rated.length };
}

// признаки одной группы усредняются: у фильма с пятью жанрами нет преимущества перед фильмом с одним
function recScore(m, t) {
  const grp = {};
  let top = null;
  for (const k of featuresOf(m)) {
    const g = grp[k[0]] || (grp[k[0]] = [0, 0]), f = t.w.get(k);
    g[1]++;
    if (!f) continue;
    g[0] += f.v;
    const c = f.v * FW[k[0]];
    if (c > .05 && f.best.s > t.mu && (!top || c > top.c)) top = { k, c, f };
  }
  let s = 0;
  for (const [k, [sum, n]] of Object.entries(grp)) s += FW[k] * sum / Math.sqrt(n);
  // из равных по вкусу выше тот, что лучше принят зрителями
  s += ((m.imdb || 6.3) - 6.8) * .7 + Math.log10((m.imdbVotes || 0) + 10) * .12;
  return { s, top };
}

function recWhy(r) {
  if (!r.top) return 'Высокий рейтинг зрителей';
  const { k, f } = r.top, v = k.slice(1), b = f.best.m.title;
  if (k[0] === 'd') return `От режиссёра «${b}»`;
  if (k[0] === 'a') return `${v}, как в «${b}»`;
  if (k[0] === 'g') return `Ваш жанр: ${v.toLowerCase()}`;
  if (k[0] === 'm') return `${MOOD[v].e} ${MOOD[v].name}`;
  if (k[0] === 'c') return `Вам нравится кино: ${v}`;
  return `Ваши любимые ${v}0-е`;
}

// неоценённые и непросмотренные; не больше двух фильмов одного режиссёра — чтобы лента не стала фильмографией
function recommend(n = REC_N) {
  const t = taste();
  if (!t) return [];
  const list = [];
  for (const m of S.movies) {
    const r = R(m.id);
    if (ov(m) >= 0 || recHidden.has(m.id) || (r && ((r.views || []).length || r.done))) continue;
    list.push({ m, ...recScore(m, t) });
  }
  list.sort((a, b) => b.s - a.s);
  const out = [], per = {};
  for (const x of list) {
    const d = people(x.m.director)[0] || x.m.id;
    if ((per[d] = (per[d] || 0) + 1) > 2) continue;
    out.push(x);
    if (out.length >= n) break;
  }
  return out;
}

// для сортировки «Подходит мне»: оценённые фильмы уходят в конец
function forYouMap() {
  const t = taste(), map = new Map();
  S.movies.forEach(m => map.set(m, !t ? 0 : ov(m) >= 0 ? -99 : recScore(m, t).s));
  return map;
}

function renderRecs() {
  recsDirty = false;
  const row = $('#recsRow'), t = taste();
  $('#recsAll').classList.toggle('hidden', !t);
  if (!t) {
    const left = REC_MIN - S.movies.filter(m => ov(m) >= 0).length;
    $('#recsSub').textContent = '';
    row.innerHTML = `<div class="rec-intro"><span>🎯</span><p><b>Рекомендации под ваш вкус</b>Оцените ещё ${left} ${plural(left, 'фильм', 'фильма', 'фильмов')} — и Kinora начнёт подбирать кино по вашим оценкам: любимым режиссёрам, актёрам, жанрам и настроениям</p></div>`;
    return;
  }
  const list = recommend();
  $('#recsSub').textContent = `Подобрано по ${t.n} ${plural(t.n, 'вашей оценке', 'вашим оценкам', 'вашим оценкам')}`;
  row.innerHTML = list.map((x, i) => `<div class="sim rec" data-rec="${esc(x.m.id)}" style="animation-delay:${i * 30}ms" role="button" tabindex="0">
      <button class="rec-x" title="Не предлагать этот фильм">✕</button>
      <div class="sim-p">${posterHTML(x.m, false)}</div>
      <b>${esc(x.m.title)}</b><small>${x.m.year || ''}${x.m.imdb ? ' · IMDb ' + x.m.imdb.toFixed(1) : ''}</small><em>${esc(recWhy(x))}</em>
    </div>`).join('') || '<div class="rec-intro"><span>🎬</span><p><b>Вы посмотрели всё, что мы могли предложить</b>Верните скрытые фильмы кнопкой «Все рекомендации»</p></div>';
  const films = list.map(x => x.m);
  $$('.rec', row).forEach(el => {
    const m = S.movies.find(x => x.id === el.dataset.rec);
    el.onclick = e => {
      if (e.target.closest('.rec-x')) {
        recHidden.add(m.id); keep('kc_rec_hide', [...recHidden]);
        el.classList.add('gone');
        setTimeout(renderRecs, calm ? 0 : 260);
        return;
      }
      S.list = films;
      openDetail(m, $('.poster', el));
    };
  });
}

// весь каталог по степени совпадения со вкусом; скрытые из ленты фильмы здесь снова видны
$('#recsAll').onclick = () => {
  if (recHidden.size) { recHidden.clear(); keep('kc_rec_hide', []); renderRecs(); }
  if (S.mood) { S.mood = null; paintMoods(); }
  S.sort = 'foryou';
  keep('kc_sort', S.sort);
  buildSort();
  render();
  requestAnimationFrame(() => $('#sectHead').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
};

/* ================= карта «Кино со всего мира» ================= */
// страны из базы, которых нет на карте отдельно: СССР показывается на месте России, ФРГ — Германии
const MAP_AS = { 'СССР': 'Россия', 'ФРГ': 'Германия' };

function mapPanel(delay, rated) {
  if (typeof WORLD === 'undefined') return '';
  const by = {}, own = {};
  rated.forEach(x => new Set((x.m.country || []).map(c => MAP_AS[c] || c)).forEach(c => (by[c] = by[c] || []).push(x.s)));
  rated.forEach(x => (x.m.country || []).forEach(c => own[c] = 1));
  const keys = Object.keys(by).filter(c => WORLD.c[c] || WORLD.dots[c]), max = Math.max(1, ...keys.map(c => by[c].length));
  const lvl = n => n ? Math.max(1, Math.ceil(Math.log(n + 1) / Math.log(max + 1) * 5)) : 0;
  const tip = c => {
    const v = by[c] || [], a = v.length ? v.reduce((p, q) => p + q, 0) / v.length : 0;
    return `${c === 'Россия' && own['СССР'] ? 'Россия и СССР' : c === 'Германия' && own['ФРГ'] ? 'Германия и ФРГ' : c}|${v.length ? `${v.length} ${plural(v.length, 'фильм', 'фильма', 'фильмов')} · средняя ${a.toFixed(1)}` : 'Пока ничего не оценено'}`;
  };
  const shapes = Object.entries(WORLD.c).map(([c, d]) => `<path d="${d}" class="w-c" data-l="${lvl((by[c] || []).length)}" data-c="${esc(c)}" data-tip="${esc(tip(c))}"/>`).join('');
  const dots = Object.entries(WORLD.dots).map(([c, [x, y]]) => `<circle cx="${x}" cy="${y}" r="${by[c] ? 5 : 3}" class="w-c w-dot" data-l="${lvl((by[c] || []).length)}" data-c="${esc(c)}" data-tip="${esc(tip(c))}"/>`).join('');
  // куда «съездить» дальше: страны с хорошим кино в каталоге, из которых вы ещё ничего не оценили
  const cat = {};
  S.movies.forEach(m => (m.country || []).slice(0, 1).forEach(c => { if (!by[MAP_AS[c] || c] && m.imdb >= 7) cat[c] = (cat[c] || 0) + 1; }));
  const next = Object.entries(cat).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const total = new Set(S.movies.flatMap(m => m.country || [])).size;
  const seen = Object.keys(own).length;
  const regions = MAP_REGIONS.map(([k, n]) => `<button data-reg="${k}"${k === 'world' ? ' class="on"' : ''}>${n}</button>`).join('');
  return `<div class="panel span4 map-p" style="animation-delay:${delay}ms">
    <div class="w-head"><h3>Кино со всего мира <small>${seen} ${plural(seen, 'страна', 'страны', 'стран')} из ${total} в каталоге</small></h3>
      <div class="w-regs" role="group" aria-label="Часть света">${regions}</div></div>
    <div class="w-wrap"><svg class="w-map" viewBox="0 0 ${WORLD.w} ${WORLD.h}" role="img" aria-label="Карта: из каких стран оценённые фильмы">
      <defs><radialGradient id="wSea" cx="50%" cy="38%" r="70%"><stop offset="0" class="w-sea1"/><stop offset="1" class="w-sea2"/></radialGradient></defs>
      <rect class="w-sea" x="-500" y="-500" width="${WORLD.w + 1000}" height="${WORLD.h + 1000}" fill="url(#wSea)"/>
      <path d="${mapGrid()}" class="w-grid"/><g class="w-land"><path d="${WORLD.rest}" class="w-rest"/>${shapes}${dots}</g></svg>
      <div class="w-zoom"><button data-z="1.6" title="Приблизить" aria-label="Приблизить">+</button><button data-z="0.625" title="Отдалить" aria-label="Отдалить">−</button></div>
      <div class="w-hint">Ctrl + колесо — приблизить</div><div class="w-empty"></div><div class="w-tip"></div></div>
    <div class="w-foot"><div class="w-leg"><span>${max > 1 ? 1 : 'меньше'}</span><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="4"></i><i data-l="5"></i><span>${max > 1 ? max + ' ' + plural(max, 'фильм', 'фильма', 'фильмов') : 'больше'}</span></div>
      ${next.length ? `<div class="w-next"><span>Куда отправиться дальше:</span>${next.map(([c, n]) => `<button data-country="${esc(c)}" title="${n} ${plural(n, 'фильм', 'фильма', 'фильмов')} с IMDb 7+">${esc(c)}</button>`).join('')}</div>` : ''}</div>
  </div>`;
}

// быстрые переходы по частям света: [ключ, подпись, x, y, ширина] в координатах карты
const MAP_REGIONS = [['world', 'Весь мир', 0, 0, 1000], ['eu', 'Европа', 420, 88, 275], ['as', 'Азия', 560, 96, 440],
  ['na', 'Сев. Америка', 0, 58, 440], ['sa', 'Юж. Америка', 150, 272, 420], ['af', 'Африка', 320, 190, 480]];

// пунктирная сетка параллелей и меридианов под картой
const mapGrid = () => {
  let d = '';
  for (let x = 1000 / 12; x < 1000; x += 1000 / 12) d += `M${x.toFixed(1)} 0V${WORLD.h}`;
  for (let y = WORLD.h / 8; y < WORLD.h; y += WORLD.h / 8) d += `M0 ${y.toFixed(1)}H1000`;
  return d;
};

function wireMap(root) {
  const wrap = $('.w-wrap', root);
  if (!wrap) return;
  const svg = $('.w-map', wrap), tipEl = $('.w-tip', wrap), hint = $('.w-hint', wrap);
  const W = WORLD.w, H = WORLD.h, MAXZ = 8;
  const dots = $$('.w-dot', svg).map(c => [c, +c.getAttribute('r')]);
  let vb = { x: 0, y: 0, w: W }, anim = 0;

  // приближение: меняем viewBox, держим пропорции и не даём уехать за край карты
  const fit = v => {
    const w = Math.min(W, Math.max(W / MAXZ, v.w)), h = w * H / W;
    return { w, x: Math.min(W - w, Math.max(0, v.x)), y: Math.min(H - h, Math.max(0, v.y)) };
  };
  const apply = v => {
    vb = v;
    const z = W / v.w;
    svg.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${(v.w * H / W).toFixed(2)}`);
    dots.forEach(([c, r]) => c.setAttribute('r', (r / Math.pow(z, .65)).toFixed(2)));
    wrap.classList.toggle('zoomed', z > 1.02);
  };
  const go = (to, now) => {
    cancelAnimationFrame(anim);
    to = fit(to);
    if (now || calm) return apply(to);
    const from = vb;
    let t0 = 0;
    // отсчёт от первого кадра: время кадра бывает чуть раньше performance.now(), и тогда k уходил бы в минус
    const step = t => {
      if (!t0) t0 = t;
      const k = Math.max(0, Math.min(1, (t - t0) / 480)), e = 1 - Math.pow(1 - k, 3);
      apply(fit({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e }));
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  };
  const setReg = k => $$('.w-regs button', root).forEach(b => b.classList.toggle('on', b.dataset.reg === k));
  // приблизить в f раз вокруг точки экрана (или вокруг центра карты)
  const zoomAt = (f, cx, cy, now) => {
    const r = svg.getBoundingClientRect(), h = vb.w * H / W;
    const fx = cx == null ? .5 : (cx - r.left) / r.width, fy = cy == null ? .5 : (cy - r.top) / r.height;
    const px = vb.x + fx * vb.w, py = vb.y + fy * h;
    const w = Math.min(W, Math.max(W / MAXZ, vb.w / f));
    go({ x: px - fx * w, y: py - fy * w * H / W, w }, now);
    setReg(w >= W - 1 ? 'world' : null);
  };
  // часть света без единой оценки — не немая пустая карта, а пояснение
  const emptyEl = $('.w-empty', wrap);
  let emptyT = 0;
  const hideEmpty = () => { clearTimeout(emptyT); emptyEl.classList.remove('on'); };
  $$('.w-regs button', root).forEach(b => b.onclick = () => {
    const [k, name, x, y, w] = MAP_REGIONS.find(r => r[0] === b.dataset.reg);
    go({ x, y, w });
    setReg(k);
    hideEmpty();
    if (k === 'world') return;
    const h = w * H / W;
    // есть ли оценённая страна в кадре: рамки мало (у Франции она тянется до Гвианы) — проверяем точки самого контура
    const any = $$('.w-c:not([data-l="0"])', svg).some(el => {
      const bb = el.getBBox();
      const x0 = Math.max(bb.x, x), x1 = Math.min(bb.x + bb.width, x + w), y0 = Math.max(bb.y, y), y1 = Math.min(bb.y + bb.height, y + h);
      if (x1 <= x0 || y1 <= y0) return false;
      if (el.tagName === 'circle' || !el.isPointInFill) return true;
      for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) {
        const p = svg.createSVGPoint(); p.x = x0 + (x1 - x0) * i / 14; p.y = y0 + (y1 - y0) * j / 14;
        if (el.isPointInFill(p)) return true;
      }
      return false;
    });
    if (any) return;
    emptyEl.innerHTML = `<b>${esc(name)}: пока ни одного фильма</b>Оцените фильм отсюда — и страна загорится на карте`;
    emptyEl.classList.add('on');
    emptyT = setTimeout(hideEmpty, 4500);
  });
  svg.addEventListener('pointerdown', hideEmpty);
  $$('.w-zoom button', wrap).forEach(b => b.onclick = () => zoomAt(+b.dataset.z));

  // колесо: приближает с Ctrl или когда карта уже приближена, иначе страница прокручивается как обычно
  let hintT = 0;
  svg.addEventListener('wheel', e => {
    if (!e.ctrlKey && !e.metaKey && vb.w >= W - 1) {
      hint.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => hint.classList.remove('on'), 1400);
      return;
    }
    e.preventDefault();
    zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0022)), e.clientX, e.clientY, true);
  }, { passive: false });

  // перетаскивание мышью или пальцем (когда карта приближена) и щипок двумя пальцами
  const ptrs = new Map();
  let drag = null, moved = false;
  const startDrag = () => {
    const p = [...ptrs.values()];
    drag = { vb: { ...vb }, sx: p[0][0], sy: p[0][1], d0: 0 };
    if (p.length === 2) {
      drag.d0 = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
      drag.mx = (p[0][0] + p[1][0]) / 2; drag.my = (p[0][1] + p[1][1]) / 2;
    }
  };
  svg.addEventListener('pointerdown', e => {
    if (e.button) return;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 1) moved = false;
    startDrag();
  });
  svg.addEventListener('pointermove', e => {
    if (!drag || !ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    const r = svg.getBoundingClientRect();
    if (ptrs.size === 2 && drag.d0) {
      const [[ax, ay], [bx, by]] = [...ptrs.values()];
      const w = Math.min(W, Math.max(W / MAXZ, drag.vb.w * drag.d0 / Math.hypot(ax - bx, ay - by)));
      const fx = (drag.mx - r.left) / r.width, fy = (drag.my - r.top) / r.height;
      const px = drag.vb.x + fx * drag.vb.w, py = drag.vb.y + fy * drag.vb.w * H / W;
      const sx = ((ax + bx) / 2 - drag.mx) * w / r.width, sy = ((ay + by) / 2 - drag.my) * w / r.width;
      apply(fit({ x: px - fx * w - sx, y: py - fy * w * H / W - sy, w }));
      moved = true; tipEl.classList.remove('on'); setReg(null);
      return;
    }
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (drag.vb.w >= W - 1 || (!moved && Math.hypot(dx, dy) < 6)) return;
    if (!moved) { svg.setPointerCapture(e.pointerId); wrap.classList.add('grab'); }
    moved = true;
    tipEl.classList.remove('on');
    const s = drag.vb.w / r.width;
    apply(fit({ x: drag.vb.x - dx * s, y: drag.vb.y - dy * s, w: drag.vb.w }));
    setReg(null);
  });
  const up = e => {
    ptrs.delete(e.pointerId);
    if (ptrs.size) startDrag(); else { drag = null; wrap.classList.remove('grab'); }
  };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);

  const unhov = () => { tipEl.classList.remove('on'); $$('.w-c.hov', wrap).forEach(p => p.classList.remove('hov')); };
  const show = (el, e) => {
    const [name, sub] = el.dataset.tip.split('|'), r = wrap.getBoundingClientRect();
    tipEl.innerHTML = `<b><i data-l="${el.dataset.l}"></i>${esc(name)}</b>${esc(sub)}`;
    const x = Math.min(Math.max(e.clientX - r.left, 90), r.width - 90);
    tipEl.style.transform = `translate(${x}px, ${Math.max(e.clientY - r.top, 64)}px)`;
    tipEl.classList.add('on');
    if (el.classList.contains('hov')) return;
    $$('.w-c.hov', wrap).forEach(p => p.classList.remove('hov'));
    el.classList.add('hov');
    // наверх, чтобы обводку не перекрывали соседи; точки островов всегда остаются поверх стран
    if (!el.classList.contains('w-dot')) el.parentNode.insertBefore(el, $('.w-dot', svg));
  };
  wrap.addEventListener('pointermove', e => {
    if (drag && moved) return;
    const el = e.target.closest('.w-c');
    if (el) show(el, e); else unhov();
  });
  wrap.addEventListener('pointerleave', unhov);
  // на компьютере нажатие сразу открывает фильмы страны; на телефоне первое касание показывает подсказку
  let armed = null;
  wrap.addEventListener('click', e => {
    if (moved) { moved = false; return; }
    const el = e.target.closest('.w-c');
    if (!el) return;
    if (e.pointerType === 'touch' || matchMedia('(hover: none)').matches) {
      if (armed !== el) { armed = el; show(el, e); return; }
    }
    goCountry(el.dataset.c);
  });
  // наведение на «куда отправиться» подсвечивает страну на карте
  $$('.w-next [data-country]', root).forEach(b => {
    const c = MAP_AS[b.dataset.country] || b.dataset.country;
    const el = $$('.w-c', svg).find(p => p.dataset.c === c);
    b.onclick = () => goCountry(b.dataset.country);
    if (!el) return;
    b.onmouseenter = () => el.classList.add('pulse');
    b.onmouseleave = () => el.classList.remove('pulse');
  });
}

function goCountry(c) {
  closeProfile();
  Object.assign(S, { country: c, person: null });
  syncCountry();
  $('#tabs button[data-view="all"]').click();
}

/* ================= игры: турнир фильмов и «Угадай кадр» ================= */
const gamesM = $('#games');
// счётчики игр для достижений
const gstat = { tourn: 0, quiz: 0, quizBest: 0, quizRight: 0, ...load('kc_games', {}) };
const saveG = () => keep('kc_games', gstat);
// прошлые турниры: ids — от чемпиона к тем, кто выбыл раньше всех
let tourHist = load('kc_tourn', []);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gBody = () => $('.g-body', gamesM);
const byId = id => S.movies.find(m => m.id === id);

function openGames(start) {
  closeProfile();
  gameStop();
  gamesM.innerHTML = `<div class="backdrop"></div><div class="sheet roul games"><button class="x" title="Закрыть (Esc)">✕</button><div class="g-body"></div></div>`;
  $('.x', gamesM).onclick = $('.backdrop', gamesM).onclick = closeGames;
  gamesM.classList.add('open');
  gamesTab(true);
  if (start === 'tourn') tournSetup(); else if (start === 'quiz') quizSetup(); else if (XG[start]) xSetup(start); else gamesHub();
  // лимит игр в Telegram: строка «осталось раундов» обновляется, когда сервер ответил
  premRefresh().then(() => { const l = $('.g-lim', gamesM); if (l) { l.outerHTML = playLine(); wirePlayLine(); } });
}
function closeGames() { gameStop(); gamesM.classList.remove('open'); gamesTab(false); }
// на телефоне нижняя панель остаётся над окном игр, вкладка «Игры» подсвечена; после закрытия — снова прежняя вкладка
let tabBeforeGames = null;
function gamesTab(on) {
  document.documentElement.classList.toggle('games-open', on);
  const g = $('#tabs button[data-view="games"]');
  if (!g) return;
  if (on) {
    const cur = $('#tabs button.on');
    if (cur && cur !== g) tabBeforeGames = cur;
    $$('#tabs button').forEach(x => x.classList.toggle('on', x === g));
  } else if (g.classList.contains('on')) {
    const back = tabBeforeGames || $('#tabs button[data-view="all"]');
    $$('#tabs button').forEach(x => x.classList.toggle('on', x === back));
  }
  moveTabInd();
}
// из итогов игры — сразу в окно фильма
function gameOpenFilm(m) { closeGames(); S.list = [m]; openDetail(m); }

function gamesHub() {
  gameStop();
  const champs = tourHist.map(t => byId(t.ids[0])).filter(Boolean).filter((m, i, a) => a.indexOf(m) === i).slice(0, 8);
  gBody().innerHTML = `<h2>Игры</h2><div class="r-sub">Выберите, во что сыграть</div>
    <div class="g-hub">
      <button class="g-card" data-g="tourn" style="--c1:#ffb36b;--c2:#ff6f91"><span class="g-e">🏆</span><b>Турнир фильмов</b>
        <span>Фильмы сходятся парами — выбирайте, какой лучше, пока не останется один чемпион</span>
        <small>${gstat.tourn ? `Проведено турниров: ${gstat.tourn}` : 'Ещё не играли'}</small></button>
      <button class="g-card" data-g="quiz" style="--c1:#4fd8ff;--c2:#9d7bff"><span class="g-e">🎞️</span><b>Угадай кадр</b>
        <span>${Q_N} кадров из известных фильмов — узнайте фильм, пока не кончилось время</span>
        <small>${gstat.quiz ? `Рекорд: ${gstat.quizBest} ${plural(gstat.quizBest, 'очко', 'очка', 'очков')}` : 'Ещё не играли'}</small></button>
      ${Object.entries(XG).map(([k, G]) => `<button class="g-card" data-g="${k}" style="--c1:${G.c1};--c2:${G.c2}"><span class="g-e">${G.e}</span><b>${G.name}</b>
        <span>${G.about}</span><small>${gstat['x_' + k] ? `Рекорд: ${pts$(gstat['xb_' + k] || 0)}` : 'Ещё не играли'}</small></button>`).join('')}
      ${window.KinoraTG ? KinoraTG.hubCards() : ''}
    </div>
    ${playLine()}
    ${champs.length ? `<div class="g-champs"><h4>Прошлые чемпионы</h4><div class="g-ch-row">${champs.map(m => `<button data-id="${esc(m.id)}" title="${esc(m.title)}">${posterHTML(m, false)}</button>`).join('')}</div></div>` : ''}`;
  $$('[data-g]', gBody()).forEach(b => b.onclick = () => window.KinoraTG && KinoraTG.hubClick(b.dataset.g) ? null : b.dataset.g === 'tourn' ? tournSetup() : b.dataset.g === 'quiz' ? quizSetup() : xSetup(b.dataset.g));
  wirePlayLine();
  $$('.g-ch-row [data-id]', gBody()).forEach(b => b.onclick = () => gameOpenFilm(byId(b.dataset.id)));
}

let tn = null, qz = null;
function gameStop() {
  tn = null;
  if (qz) clearTimeout(qz.timer);
  if (xq) clearTimeout(xq.timer);
  qz = null; xq = null;
}

/* ---------- турнир ---------- */
const T_SIZES = [8, 16, 32];
let tSrc = 'top', tSize = 16;

function tournSources() {
  const rated = S.movies.filter(m => ov(m) >= 0).sort((a, b) => ov(b) - ov(a));
  const list = [
    { k: 'top', name: '⭐ Мои лучшие', sub: 'Самые высокие ваши оценки', ord: true, pool: () => rated },
    { k: 'fav', name: '❤️ Избранное', sub: 'Какой любимый фильм — самый любимый', ord: true, pool: () => rated.filter(m => R(m.id).favorite).concat(S.movies.filter(m => ov(m) < 0 && R(m.id) && R(m.id).favorite)) },
    { k: 'watch', name: '🔖 Смотреть позже', sub: 'Решите, что смотреть первым', pool: () => S.movies.filter(m => R(m.id) && R(m.id).watch) },
    { k: 'rec', name: '🎯 Для вас', sub: 'Рекомендации по вашему вкусу', ord: true, pool: () => recommend(32).map(x => x.m) },
    { k: 'imdb', name: '🥇 Шедевры IMDb', sub: 'Случайные фильмы из золотого фонда', pool: () => S.movies.filter(m => !isSeries(m) && m.imdb >= 7.8 && m.imdbVotes >= 250000) },
    ...S.colls.filter(c => c.ids.length >= 8).map(c => ({ k: 'coll:' + c.id, name: '🗂️ ' + c.name, sub: 'Ваша коллекция', pool: () => c.ids.map(byId).filter(Boolean) })),
  ];
  list.forEach(s => s.n = s.pool().length);
  return list;
}

function tournSetup() {
  gameStop();
  const srcs = tournSources();
  if (!srcs.some(s => s.k === tSrc && s.n >= 8)) tSrc = (srcs.find(s => s.n >= 8) || srcs[0]).k;
  const paint = () => {
    const s = srcs.find(x => x.k === tSrc);
    $$('.t-src button', gBody()).forEach(b => b.classList.toggle('on', b.dataset.k === tSrc));
    const ok = T_SIZES.filter(n => n <= s.n);
    if (ok.length && !ok.includes(tSize)) tSize = ok[ok.length - 1];
    $$('.t-size button', gBody()).forEach(b => { b.disabled = +b.dataset.n > s.n; b.classList.toggle('on', +b.dataset.n === tSize); });
    $('[data-start]', gBody()).disabled = s.n < 8;
  };
  gBody().innerHTML = `<h2>Турнир фильмов</h2><div class="r-sub">Из каких фильмов собрать сетку? Для турнира нужно хотя бы 8 фильмов</div>
    <div class="t-src">${srcs.map(s => `<button data-k="${esc(s.k)}" ${s.n < 8 ? 'disabled' : ''}><b>${esc(s.name)}</b><span>${s.n < 8 ? `Пока ${s.n} — нужно 8` : esc(s.sub)}</span></button>`).join('')}</div>
    <div class="t-size-row"><span>Участников</span><div class="seg t-size">${T_SIZES.map(n => `<button data-n="${n}">${n}</button>`).join('')}</div></div>
    <div class="r-foot"><button class="btn ghost" data-back>← Все игры</button><button class="btn accent" data-start>Начать турнир</button></div>`;
  $$('.t-src button', gBody()).forEach(b => b.onclick = () => { tSrc = b.dataset.k; paint(); });
  $$('.t-size button', gBody()).forEach(b => b.onclick = () => { tSize = +b.dataset.n; paint(); });
  $('[data-back]', gBody()).onclick = gamesHub;
  $('[data-start]', gBody()).onclick = () => {
    const s = srcs.find(x => x.k === tSrc), pool = s.pool();
    // в списках «по порядку» берутся лучшие, в остальных — случайные; пары всегда случайные
    const pick = shuffle((s.ord ? pool.slice(0, tSize) : shuffle([...pool]).slice(0, tSize)));
    tn = { name: s.name.replace(/^\S+\s/, ''), size: pick.length, round: pick, next: [], i: 0, hist: [], out: [] };
    tournMatch();
  };
  paint();
}

const roundName = n => n === 2 ? 'Финал' : n === 4 ? 'Полуфинал' : n === 8 ? 'Четвертьфинал' : `1/${n / 2} финала`;

function tournMatch() {
  const n = tn.round.length, a = tn.round[tn.i], b = tn.round[tn.i + 1], played = tn.hist.length;
  const side = (m, k) => {
    const s = ov(m), sub = [m.year, s >= 0 ? 'ваша оценка ' + fmt(s) : m.imdb ? 'IMDb ' + m.imdb.toFixed(1) : ''].filter(Boolean).join(' · ');
    return `<button class="t-side" data-w="${k}"><div class="t-p">${posterHTML(m, false)}</div><b>${esc(m.title)}</b><small>${esc(sub)}</small></button>`;
  };
  gBody().innerHTML = `<div class="t-top"><button class="btn sm ghost" data-quit>← Выйти</button>
      <div class="t-rn"><b>${roundName(n)}</b><span>${n > 2 ? `Матч ${tn.i / 2 + 1} из ${n / 2}` : 'Решающий выбор'}</span></div>
      <button class="btn sm ghost" data-undo ${played ? '' : 'disabled'} title="Переиграть прошлый матч">↶ Назад</button></div>
    <div class="t-prog"><i style="width:${played / (tn.size - 1) * 100}%"></i></div>
    <div class="t-duel">${side(a, 0)}<div class="t-vs">VS</div>${side(b, 1)}</div>
    <div class="t-hint">Нажмите на фильм, который нравится больше${matchMedia('(hover: hover)').matches ? ' · или стрелки ← →' : ''}</div>`;
  $$('.t-side', gBody()).forEach(el => el.onclick = () => tournPick(+el.dataset.w));
  $('[data-quit]', gBody()).onclick = () => { if (!played || confirm('Выйти из турнира? Результат не сохранится.')) tournSetup(); };
  $('[data-undo]', gBody()).onclick = tournUndo;
}

function tournPick(k) {
  if (!tn || tn.lock) return;
  tn.lock = true;
  const t = tn, win = t.round[t.i + k], lose = t.round[t.i + 1 - k];
  t.hist.push({ round: t.round, next: [...t.next], i: t.i, out: t.out.length });
  $$('.t-side', gBody()).forEach(el => el.classList.add(+el.dataset.w === k ? 'win' : 'lose'));
  setTimeout(() => {
    if (tn !== t) return;
    t.next.push(win); t.out.push(lose); t.i += 2;
    if (t.i >= t.round.length) {
      if (t.next.length === 1) return tournEnd();
      t.round = t.next; t.next = []; t.i = 0;
    }
    t.lock = false;
    tournMatch();
  }, calm ? 80 : 520);
}

function tournUndo() {
  if (!tn || tn.lock || !tn.hist.length) return;
  const h = tn.hist.pop();
  Object.assign(tn, { round: h.round, next: h.next, i: h.i });
  tn.out.length = h.out;
  tournMatch();
}

function tournEnd() {
  const t = tn, champ = t.next[0], rank = [champ, ...[...t.out].reverse()];
  gstat.tourn++; saveG();
  tourHist.unshift({ at: new Date().toISOString(), name: t.name, size: t.size, ids: rank.map(m => m.id) });
  tourHist = tourHist.slice(0, 20); keep('kc_tourn', tourHist);
  checkAch();
  const mini = (m, label) => `<button class="t-mini" data-id="${esc(m.id)}"><div class="t-mp">${posterHTML(m, false)}</div><em>${label}</em><b>${esc(m.title)}</b></button>`;
  const r = R(champ.id), watching = !!(r && r.watch);
  gBody().innerHTML = `<div class="t-end">
      <div class="t-crown">🏆</div><small class="t-eyebrow">Чемпион турнира «${esc(t.name)}» · ${t.size} ${plural(t.size, 'фильм', 'фильма', 'фильмов')}</small>
      <button class="t-champ" data-id="${esc(champ.id)}">${posterHTML(champ, false)}</button>
      <div class="r-title">${esc(champ.title)}</div>
      <div class="r-meta">${[champ.year, ...champ.genres.slice(0, 2), champ.director && 'реж. ' + champ.director].filter(Boolean).map(esc).join(' · ')}</div>
      <div class="t-podium">${mini(rank[1], '🥈 Финалист')}${rank.slice(2, 4).map(m => mini(m, '🥉 Полуфинал')).join('')}</div>
      <div class="r-acts"><button class="btn accent" data-open>Открыть фильм</button>
        ${ov(champ) < 0 ? `<button class="btn" data-watch>${watching ? '✓ В «Смотреть позже»' : '🔖 Смотреть позже'}</button>` : ''}
        <button class="btn" data-coll>🗂️ Сохранить как коллекцию</button></div>
      <div class="r-foot"><button class="btn ghost" data-back>← Все игры</button><button class="btn" data-again>🔁 Ещё турнир</button></div>
    </div>`;
  const body = gBody();
  $$('[data-id]', body).forEach(b => b.onclick = () => gameOpenFilm(byId(b.dataset.id)));
  $('[data-open]', body).onclick = () => gameOpenFilm(champ);
  const w = $('[data-watch]', body);
  if (w) w.onclick = () => { toggleWatch(champ); w.textContent = R(champ.id) && R(champ.id).watch ? '✓ В «Смотреть позже»' : '🔖 Смотреть позже'; };
  $('[data-coll]', body).onclick = e => {
    const d = new Date().toLocaleDateString('ru', { day: 'numeric', month: 'long' });
    newColl(`Турнир: ${t.name}`, `Итог турнира ${d}: от победителя к тем, кто выбыл первым`, rank.map(m => m.id));
    e.currentTarget.disabled = true; e.currentTarget.textContent = '✓ Коллекция сохранена';
    toast('🗂️ Коллекция «Турнир: ' + t.name + '» сохранена');
  };
  $('[data-again]', body).onclick = tournSetup;
  $('[data-back]', body).onclick = gamesHub;
  tn = null;
}

/* ---------- «Угадай кадр» ---------- */
// кадры лежат в папке frames; если на устройстве их нет — загружаются с сервера обновлений
const Q_N = 10, Q_SEC = 20;
const Q_SRC = [['all', 'Все фильмы'], ['foreign', 'Зарубежные'], ['ours', 'Наши'], ['mine', 'Оценённые мной']];
let qSrc = 'all';
const ours = m => isRussian(m) || isSoviet(m);
const frameSrc = m => '../frames/' + encodeURIComponent(m.id) + '.jpg';
async function loadFrame(m) {
  const img = await loadAnyImg(frameSrc(m));
  if (img) return img;
  if (remoteBase) {
    const r = await loadAnyImg(remoteBase + 'frames/' + encodeURIComponent(m.id) + '.jpg');
    if (r) return r;
  }
  if (mirrorBase && mirrorBase !== remoteBase && !location.href.startsWith(mirrorBase)) {
    return loadAnyImg(mirrorBase + 'frames/' + encodeURIComponent(m.id) + '.jpg');
  }
  return null;
}
// миниатюры кадров (data-fr): фон ставится, когда стало понятно, откуда кадр загрузился
const paintFrames = root => $$('[data-fr]', root).forEach(el => loadFrame(byId(el.dataset.fr)).then(img => { if (img) el.style.backgroundImage = `url('${img.src}')`; }));
const quizPool = k => S.movies.filter(m => m.frame && (k === 'all' || (k === 'ours' ? ours(m) : k === 'foreign' ? !ours(m) : ov(m) >= 0)));

function quizSetup() {
  gameStop();
  if (!Q_SRC.some(([k]) => k === qSrc && quizPool(k).length >= Q_N)) qSrc = 'all';
  gBody().innerHTML = `<h2>Угадай кадр</h2><div class="r-sub">${Q_N} кадров, на каждый — ${Q_SEC} секунд и четыре варианта ответа. Чем быстрее ответ, тем больше очков.
      Подсказка «50/50» убирает два неверных варианта, но делит очки пополам.${gstat.quiz ? `<br>Ваш рекорд: <b>${gstat.quizBest} ${plural(gstat.quizBest, 'очко', 'очка', 'очков')}</b>` : ''}</div>
    <div class="seg q-src">${Q_SRC.map(([k, n]) => { const c = quizPool(k).length; return `<button data-k="${k}" class="${k === qSrc ? 'on' : ''}" ${c < Q_N ? 'disabled title="Мало кадров в этой подборке"' : ''}>${n}</button>`; }).join('')}</div>
    <div class="q-intro">${shuffle(quizPool('all')).slice(0, 3).map(m => `<div class="q-ip" data-fr="${esc(m.id)}"></div>`).join('')}</div>
    <div class="r-foot"><button class="btn ghost" data-back>← Все игры</button><button class="btn accent" data-start>▶ Начать</button></div>`;
  $$('.q-src button', gBody()).forEach(b => b.onclick = () => { qSrc = b.dataset.k; $$('.q-src button', gBody()).forEach(x => x.classList.toggle('on', x === b)); });
  $('[data-back]', gBody()).onclick = gamesHub;
  $('[data-start]', gBody()).onclick = quizStart;
  paintFrames(gBody());
}

// варианты-обманки: того же происхождения (наше / зарубежное), известные, похожего жанра и времени
function quizOptions(m) {
  const g = new Set(m.genres.filter(x => x !== 'Драма')), o = ours(m), w0 = norm(m.title).split(/[\s:,.-]+/)[0];
  // к мультфильму — только мультфильмы, к игровому кино — только игровое
  const cart = x => x.genres.includes('Мультфильм'), mc = cart(m);
  const cand = S.movies.filter(x => x !== m && !isSeries(x) && ours(x) === o && cart(x) === mc && (x.imdbVotes || 0) >= (o ? 3000 : 60000)
    && x.title !== m.title && norm(x.title).split(/[\s:,.-]+/)[0] !== w0);
  const near = cand.filter(x => x.genres.some(y => g.has(y)) && Math.abs((x.year || 0) - (m.year || 0)) <= 15);
  const from = shuffle(near.length >= 3 ? near : cand);
  const picked = [];
  for (const x of from) { if (picked.length >= 3) break; if (!picked.some(p => p.title === x.title)) picked.push(x); }
  return shuffle([m, ...picked]);
}

function quizStart() {
  const pool = shuffle(quizPool(qSrc));
  qz = { pool, i: -1, score: 0, right: 0, res: [], pre: null };
  quizNext();
}

async function quizNext() {
  const z = qz;
  if (!z || z.busy) return;
  if (z.i + 1 >= Q_N) return quizEnd();
  // каждый кадр — один раунд из дневного лимита (только в Telegram)
  z.busy = true;
  const go = await playGate(quizNext);
  z.busy = false;
  if (!go || qz !== z) return;
  z.i++;
  gBody().innerHTML = `<div class="q-top"><span class="q-n">Кадр ${z.i + 1} из ${Q_N}</span><span class="q-sc">${z.score} ${plural(z.score, 'очко', 'очка', 'очков')}</span></div>
    <div class="q-frame loading"></div>`;
  let m = null, img = null;
  while (z.pool.length && !img) {
    m = z.pool.pop();
    img = await (z.pre && z.pre.m === m ? z.pre.p : loadFrame(m));
    if (qz !== z) return;
  }
  if (!img) {
    gBody().innerHTML = `<h2>Угадай кадр</h2><div class="r-empty q-err">Не удалось загрузить кадры. Проверьте подключение к интернету и попробуйте ещё раз.</div>
      <div class="r-foot"><button class="btn ghost" data-back>← Все игры</button></div>`;
    $('[data-back]', gBody()).onclick = gamesHub;
    qz = null;
    return;
  }
  // следующий кадр загружается, пока вы думаете над этим
  const nx = z.pool[z.pool.length - 1];
  z.pre = nx ? { m: nx, p: loadFrame(nx) } : null;
  const opts = quizOptions(m);
  Object.assign(z, { m, opts, hint: false, done: false, t0: performance.now() });
  gBody().innerHTML = `<div class="q-top"><span class="q-n">Кадр ${z.i + 1} из ${Q_N}</span><span class="q-sc">${z.score} ${plural(z.score, 'очко', 'очка', 'очков')}</span></div>
    <div class="q-frame"><img src="${img.src}" alt="Кадр из фильма"></div>
    <div class="q-time"><i style="animation-duration:${calm ? 0.001 : Q_SEC}s"></i></div>
    <div class="q-opts">${opts.map((o, k) => `<button class="q-opt" data-k="${k}"><em>${k + 1}</em><span>${esc(o.title)}<small>${o.year || ''}</small></span></button>`).join('')}</div>
    <div class="q-foot"><button class="btn sm ghost" data-hint>💡 50/50</button><div class="q-res"></div><button class="btn sm accent hidden" data-next>${z.i + 1 < Q_N ? 'Дальше →' : 'Итоги →'}</button></div>`;
  const body = gBody();
  if (calm) $('.q-time i', body).style.animation = 'none';
  $$('.q-opt', body).forEach(b => b.onclick = () => quizAnswer(+b.dataset.k));
  $('[data-hint]', body).onclick = e => {
    if (z.done || z.hint) return;
    z.hint = true; e.currentTarget.disabled = true;
    const wrong = shuffle($$('.q-opt', body).filter(b => opts[+b.dataset.k] !== m)).slice(0, 2);
    wrong.forEach(b => { b.disabled = true; b.classList.add('off'); });
  };
  $('[data-next]', body).onclick = quizNext;
  z.timer = setTimeout(() => quizAnswer(-1), Q_SEC * 1000);
}

function quizAnswer(k) {
  const z = qz;
  if (!z || z.done) return;
  z.done = true;
  clearTimeout(z.timer);
  const body = gBody(), left = Math.max(0, Q_SEC - (performance.now() - z.t0) / 1000);
  const ok = k >= 0 && z.opts[k] === z.m;
  const pts = ok ? Math.round((50 + 50 * left / Q_SEC) * (z.hint ? .5 : 1)) : 0;
  z.score += pts; z.right += ok;
  z.res.push({ m: z.m, ok, pts });
  $('.q-time', body).classList.add('stop');
  $$('.q-opt', body).forEach(b => {
    const o = z.opts[+b.dataset.k];
    b.disabled = true;
    b.classList.toggle('right', o === z.m);
    b.classList.toggle('wrong', +b.dataset.k === k && !ok);
  });
  $('[data-hint]', body).disabled = true;
  $('.q-sc', body).textContent = `${z.score} ${plural(z.score, 'очко', 'очка', 'очков')}`;
  $('.q-res', body).innerHTML = ok ? `<b class="ok">✓ Верно! +${pts}</b>` : `<b class="bad">${k < 0 ? '⏱ Время вышло' : '✗ Мимо'}</b><span>Это «${esc(z.m.title)}»${z.m.year ? ', ' + z.m.year : ''}</span>`;
  $('[data-next]', body).classList.remove('hidden');
  $('[data-next]', body).focus({ preventScroll: true });
}

function quizEnd() {
  const z = qz;
  const best = z.score > gstat.quizBest && gstat.quiz > 0;
  gstat.quiz++;
  gstat.quizBest = Math.max(gstat.quizBest, z.score);
  gstat.quizRight = Math.max(gstat.quizRight, z.right);
  saveG(); checkAch();
  const verdict = z.right === Q_N ? 'Ходячая энциклопедия кино!' : z.right >= 8 ? 'Настоящий киноман' : z.right >= 6 ? 'Отличная насмотренность'
    : z.right >= 4 ? 'Неплохо для начала' : 'Есть что посмотреть — и это прекрасно';
  gBody().innerHTML = `<div class="q-end">
      <div class="t-crown">${z.right >= 8 ? '🏅' : z.right >= 5 ? '🎬' : '🍿'}</div>
      <small class="t-eyebrow">${best ? '🎉 Новый рекорд!' : `Рекорд: ${gstat.quizBest}`}</small>
      <div class="q-big"><b class="v">${z.score}</b><em>${plural(z.score, 'очко', 'очка', 'очков')}</em></div>
      <div class="r-meta">Угадано ${z.right} из ${Q_N} · ${verdict}</div>
      <div class="q-list">${z.res.map(x => `<button class="q-li ${x.ok ? 'ok' : 'bad'}" data-id="${esc(x.m.id)}">
        <div class="q-lf" data-fr="${esc(x.m.id)}"></div>
        <span><b>${esc(x.m.title)}</b><small>${x.m.year || ''}</small></span><i>${x.ok ? '+' + x.pts : '✗'}</i></button>`).join('')}</div>
      <div class="r-foot"><button class="btn ghost" data-back>← Все игры</button><button class="btn accent" data-again>🔁 Ещё раз</button></div>
    </div>`;
  const body = gBody();
  paintFrames(body);
  $$('.q-li', body).forEach(b => b.onclick = () => gameOpenFilm(byId(b.dataset.id)));
  $('[data-again]', body).onclick = quizStart;
  $('[data-back]', body).onclick = gamesHub;
  qz = null;
}

/* ---------- викторины: по описанию, постер по кусочкам, по актёрам, год ---------- */
const X_N = 10;
const XG = {
  desc: { name: 'Угадай по описанию', e: '📜', c1: '#ffd36b', c2: '#ff8a5b', sec: 30,
    about: 'Сюжет без названия — узнайте фильм по описанию', rules: 'Описание сюжета, слова из названия скрыты. Четыре варианта, 30 секунд.',
    ok: m => (m.desc || '').length >= 80 },
  poster: { name: 'Постер по кусочкам', e: '🧩', c1: '#7cf29a', c2: '#2dc5ff', sec: 20,
    about: 'Постер проявляется из размытия — узнайте фильм как можно раньше', rules: 'Постер постепенно становится чётче. Чем раньше узнаете фильм, тем больше очков.',
    ok: () => true },
  actors: { name: 'Угадай по актёрам', e: '🎭', c1: '#ff9ad5', c2: '#a56bff', sec: 25,
    about: 'Актёры открываются по одному, последним — режиссёр', rules: 'Каждые 5 секунд открывается новая подсказка: актёры, потом режиссёр.',
    ok: m => m.actors.length >= 3 },
  year: { name: 'Угадай год', e: '📅', c1: '#8ab4ff', c2: '#4fe0c2', sec: 25,
    about: 'Назовите год выхода: точное попадание — 100 очков', rules: 'Выберите год на шкале. Точно — 100 очков, ошибка на год — 80, на два — 70 и так далее.',
    ok: m => m.year >= 1920 },
};
let xSrc = 'all', xq = null;
const famous = m => (m.imdbVotes || 0) >= (ours(m) ? 8000 : 150000);
const xPool = (g, k) => S.movies.filter(m => !m.custom && !isSeries(m) && XG[g].ok(m)
  && (k === 'mine' ? ov(m) >= 0 : famous(m) && (k === 'all' || (k === 'ours' ? ours(m) : !ours(m)))));
const pts$ = n => `${n} ${plural(n, 'очко', 'очка', 'очков')}`;

// слова из названия в описании прячем: сравниваем по основе, чтобы скрыть и «Матрицы», и «Матрицу»
function maskTitle(m) {
  const words = [...norm(m.title).split(/[^a-zа-я0-9]+/), ...norm(m.orig || '').split(/[^a-zа-я0-9]+/)]
    .filter(w => w.length >= 4).map(w => w.slice(0, Math.max(4, w.length - 2)));
  return String(m.desc).split(/([A-Za-zА-Яа-яЁё0-9]+)/).map((w, i) => i % 2 && words.some(st => norm(w).startsWith(st))
    ? '<i class="xq-mask">•••</i>' : esc(w)).join('');
}

function xSetup(g) {
  gameStop();
  const G = XG[g];
  if (!Q_SRC.some(([k]) => k === xSrc && xPool(g, k).length >= X_N)) xSrc = 'all';
  const best = gstat['xb_' + g] || 0, played = gstat['x_' + g] || 0;
  gBody().innerHTML = `<h2>${G.e} ${G.name}</h2><div class="r-sub">${X_N} раундов. ${G.rules}${g === 'year' ? '' : ' Подсказка «50/50» убирает два неверных варианта и делит очки пополам.'}
      ${played ? `<br>Ваш рекорд: <b>${pts$(best)}</b>` : ''}</div>
    <div class="seg q-src">${Q_SRC.map(([k, n]) => { const c = xPool(g, k).length; return `<button data-k="${k}" class="${k === xSrc ? 'on' : ''}" ${c < X_N ? 'disabled title="Мало фильмов в этой подборке"' : ''}>${n}</button>`; }).join('')}</div>
    ${playLine()}
    <div class="r-foot"><button class="btn ghost" data-back>← Все игры</button><button class="btn accent" data-start>▶ Начать</button></div>`;
  $$('.q-src button', gBody()).forEach(b => b.onclick = () => { xSrc = b.dataset.k; $$('.q-src button', gBody()).forEach(x => x.classList.toggle('on', x === b)); });
  $('[data-back]', gBody()).onclick = gamesHub;
  $('[data-start]', gBody()).onclick = () => xStart(g);
  wirePlayLine();
}

function xStart(g) {
  xq = { g, pool: shuffle(xPool(g, xSrc)), i: -1, score: 0, right: 0, res: [] };
  xNext();
}

async function xNext() {
  const z = xq;
  if (!z || z.busy) return;
  if (z.i + 1 >= X_N || !z.pool.length) return xEnd();
  z.busy = true;
  const go = await playGate(xNext);
  z.busy = false;
  if (!go || xq !== z) return;
  z.i++;
  const G = XG[z.g], m = z.pool.pop(), year = z.g === 'year';
  Object.assign(z, { m, done: false, hint: false, t0: performance.now(), opts: year ? null : quizOptions(m) });
  let q;
  if (z.g === 'desc') q = `<div class="xq-desc">${maskTitle(m)}</div>`;
  else if (z.g === 'poster') q = `<div class="xq-poster" style="animation-duration:${G.sec}s">${posterHTML(m, false)}</div>`;
  else if (z.g === 'actors') {
    const cl = [...m.actors.slice(0, 4).map(a => ['Актёр', a]), ...(m.director ? [['Режиссёр', m.director]] : [])];
    q = `<div class="xq-cast">${cl.map(([k, v], i) => `<div class="xq-a${k === 'Режиссёр' ? ' dir' : ''}" style="animation-delay:${i * 5}s"><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>`;
  } else {
    const now = new Date().getFullYear();
    q = `<div class="xq-yr"><div class="xq-yp">${posterHTML(m, false)}</div><div class="xq-yb"><b>${esc(m.title)}</b>
      ${m.director ? `<small>Режиссёр: ${esc(m.director)}</small>` : ''}<div class="xq-yv">1995</div>
      <input type="range" class="xq-range" min="1920" max="${now}" value="1995" aria-label="Год выхода">
      <div class="xq-ys"><button class="btn sm ghost" data-y="-1">−1</button><button class="btn sm ghost" data-y="1">+1</button></div></div></div>`;
  }
  gBody().innerHTML = `<div class="q-top"><span class="q-n">${G.e} Раунд ${z.i + 1} из ${X_N}</span><span class="q-sc">${pts$(z.score)}</span></div>
    ${q}
    <div class="q-time"><i style="animation-duration:${calm ? 0.001 : G.sec}s"></i></div>
    ${year ? '' : `<div class="q-opts">${z.opts.map((o, k) => `<button class="q-opt" data-k="${k}"><em>${k + 1}</em><span>${esc(o.title)}<small>${z.g === 'poster' ? '' : o.year || ''}</small></span></button>`).join('')}</div>`}
    <div class="q-foot">${year ? '<button class="btn sm accent" data-ans>Ответить</button>' : '<button class="btn sm ghost" data-hint>💡 50/50</button>'}<div class="q-res"></div><button class="btn sm accent hidden" data-next>${z.i + 1 < X_N ? 'Дальше →' : 'Итоги →'}</button></div>`;
  const body = gBody();
  if (calm) $('.q-time i', body).style.animation = 'none';
  if (year) {
    const r = $('.xq-range', body), v = $('.xq-yv', body);
    r.oninput = () => v.textContent = r.value;
    $$('[data-y]', body).forEach(b => b.onclick = () => { r.value = +r.value + +b.dataset.y; r.oninput(); });
    $('[data-ans]', body).onclick = () => xAnswer(+r.value);
  } else {
    $$('.q-opt', body).forEach(b => b.onclick = () => xAnswer(+b.dataset.k));
    $('[data-hint]', body).onclick = e => {
      if (z.done || z.hint) return;
      z.hint = true; e.currentTarget.disabled = true;
      shuffle($$('.q-opt', body).filter(b => z.opts[+b.dataset.k] !== m)).slice(0, 2).forEach(b => { b.disabled = true; b.classList.add('off'); });
    };
  }
  $('[data-next]', body).onclick = xNext;
  // время вышло: в «Году» засчитывается то, что выставлено на шкале
  z.timer = setTimeout(() => xAnswer(year ? +$('.xq-range', body).value : -1), G.sec * 1000);
}

function xAnswer(k) {
  const z = xq;
  if (!z || z.done) return;
  z.done = true;
  clearTimeout(z.timer);
  const G = XG[z.g], body = gBody(), left = Math.max(0, G.sec - (performance.now() - z.t0) / 1000);
  let ok, pts, msg;
  if (z.g === 'year') {
    const d = Math.abs(k - z.m.year);
    pts = d === 0 ? 100 : Math.max(0, 90 - d * 10); ok = d <= 2;
    msg = d === 0 ? `<b class="ok">🎯 Точно! +100</b>` : `<b class="${ok ? 'ok' : 'bad'}">${pts ? '+' + pts : 'Мимо'}</b><span>Ваш ответ ${k}, на самом деле — ${z.m.year}</span>`;
    $('.xq-range', body).disabled = true; $('[data-ans]', body).disabled = true; $$('[data-y]', body).forEach(b => b.disabled = true);
  } else {
    ok = k >= 0 && z.opts[k] === z.m;
    pts = ok ? Math.round((50 + 50 * left / G.sec) * (z.hint ? .5 : 1)) : 0;
    msg = ok ? `<b class="ok">✓ Верно! +${pts}</b>` : `<b class="bad">${k < 0 ? '⏱ Время вышло' : '✗ Мимо'}</b><span>Это «${esc(z.m.title)}»${z.m.year ? ', ' + z.m.year : ''}</span>`;
    $$('.q-opt', body).forEach(b => {
      const o = z.opts[+b.dataset.k];
      b.disabled = true;
      b.classList.toggle('right', o === z.m);
      b.classList.toggle('wrong', +b.dataset.k === k && !ok);
    });
    $('[data-hint]', body).disabled = true;
  }
  z.score += pts; z.right += ok;
  z.res.push({ m: z.m, ok, pts });
  // ответ дан — показываем всё: постер без размытия, все подсказки
  body.querySelectorAll('.xq-poster, .xq-a').forEach(el => el.classList.add('show'));
  $('.q-time', body).classList.add('stop');
  $('.q-sc', body).textContent = pts$(z.score);
  $('.q-res', body).innerHTML = msg;
  $('[data-next]', body).classList.remove('hidden');
  $('[data-next]', body).focus({ preventScroll: true });
}

function xEnd() {
  const z = xq, g = z.g, G = XG[g], n = z.res.length;
  const best = z.score > (gstat['xb_' + g] || 0) && gstat['x_' + g] > 0;
  gstat['x_' + g] = (gstat['x_' + g] || 0) + 1;
  gstat['xb_' + g] = Math.max(gstat['xb_' + g] || 0, z.score);
  saveG();
  gBody().innerHTML = `<div class="q-end">
      <div class="t-crown">${z.right >= 8 ? '🏅' : z.right >= 5 ? G.e : '🍿'}</div>
      <small class="t-eyebrow">${best ? '🎉 Новый рекорд!' : `Рекорд: ${gstat['xb_' + g]}`}</small>
      <div class="q-big"><b class="v">${z.score}</b><em>${plural(z.score, 'очко', 'очка', 'очков')}</em></div>
      <div class="r-meta">${G.name} · угадано ${z.right} из ${n}</div>
      <div class="q-list">${z.res.map(x => `<button class="q-li ${x.ok ? 'ok' : 'bad'}" data-id="${esc(x.m.id)}">
        <div class="q-lf xq-lp">${posterHTML(x.m, false)}</div>
        <span><b>${esc(x.m.title)}</b><small>${x.m.year || ''}</small></span><i>${x.pts ? '+' + x.pts : '✗'}</i></button>`).join('')}</div>
      <div class="r-foot"><button class="btn ghost" data-back>← Все игры</button><button class="btn accent" data-again>🔁 Ещё раз</button></div>
    </div>`;
  const body = gBody();
  $$('.q-li', body).forEach(b => b.onclick = () => gameOpenFilm(byId(b.dataset.id)));
  $('[data-again]', body).onclick = () => xStart(g);
  $('[data-back]', body).onclick = gamesHub;
  xq = null;
}

/* ---------- лимит игр в Telegram: 15 бесплатных раундов в день, дальше — Kinora+ или пакет раундов за звёзды ---------- */
// работает, только когда у Telegram-версии есть сервер оплаты (KinoraTG.payOn); в Kinora.exe, APK и на сайте игры без лимита
const FREE_DAY = 15;
let prem = null;   // { sub: до какого момента Kinora+, cr: купленные раунды, price } — с сервера
const tgPay = () => !!(window.KinoraTG && KinoraTG.payOn);
const premOn = () => !!(prem && prem.sub > Date.now());
const playUsed = () => { const p = load('kc_play', {}); return p.d === dayKey() ? p.n || 0 : 0; };
async function premRefresh() {
  if (!tgPay()) return prem;
  try { prem = await KinoraTG.api('status'); } catch { }
  return prem;
}
async function playGate(resume) {
  if (!tgPay()) return true;
  if (!prem) await premRefresh();
  // сервер оплаты не ответил — не наказываем игрока, играем без лимита
  if (!prem) return true;
  if (premOn()) return true;
  const n = playUsed();
  if (n < FREE_DAY) { keep('kc_play', { d: dayKey(), n: n + 1 }); return true; }
  if (prem && prem.cr > 0) {
    try { const r = await KinoraTG.api('spend'); prem = r; if (r.ok) return true; } catch { }
  }
  paywall(resume);
  return false;
}
function playLine() {
  if (!tgPay()) return '';
  if (premOn()) return `<div class="g-lim prem"><span>⭐ Kinora+ — игры без ограничений до ${new Date(prem.sub).toLocaleDateString('ru-RU')}</span></div>`;
  const left = Math.max(0, FREE_DAY - playUsed());
  return `<div class="g-lim"><span>Бесплатных раундов сегодня: <b>${left} из ${FREE_DAY}</b>${prem && prem.cr ? ` · купленных: <b>${prem.cr}</b>` : ''}</span><button class="btn sm" data-paywall>⭐ Больше</button></div>`;
}
function wirePlayLine() {
  const b = $('[data-paywall]', gBody());
  if (b) b.onclick = () => paywall(null);
}
function paywall(resume) {
  const pr = (prem && prem.price) || { sub: 75, pack: 15, packN: 15 };
  gBody().innerHTML = `<div class="pw"><div class="t-crown">⭐</div>
    <h2>${resume ? 'Бесплатные раунды на сегодня закончились' : 'Играть без ограничений'}</h2>
    <div class="r-sub">Каждый день — ${FREE_DAY} бесплатных раундов во всех викторинах, завтра будут новые. Турнир фильмов бесплатный всегда.</div>
    <div class="pw-opts">
      <button class="pw-o best" data-buy="sub"><b>Kinora+ на месяц</b><span>Все викторины без ограничений, сколько угодно комнат «Смотрим вместе» и цвета оформления Аврора, Неон и Платина. Продлевается раз в месяц, отменить можно в любой момент: Telegram → Настройки → Мои звёзды</span><em>${pr.sub} ⭐</em></button>
      <button class="pw-o" data-buy="pack"><b>+${pr.packN} раундов</b><span>Не сгорают, тратятся, когда кончатся бесплатные</span><em>${pr.pack} ⭐</em></button>
    </div>
    <div class="r-foot"><button class="btn ghost" data-back>← Все игры</button></div></div>`;
  const body = gBody();
  $('[data-back]', body).onclick = gamesHub;
  $$('[data-buy]', body).forEach(b => b.onclick = async () => {
    $$('[data-buy]', body).forEach(x => x.disabled = true);
    let st = 'failed';
    try { st = await KinoraTG.buy(b.dataset.buy); } catch { }
    if (st === 'paid') {
      // оплата доходит до сервера через Telegram за секунду-другую
      const was = JSON.stringify(prem);
      for (let i = 0; i < 6; i++) { await new Promise(r => setTimeout(r, 1200)); await premRefresh(); if (JSON.stringify(prem) !== was) break; }
      toast(b.dataset.buy === 'sub' ? '⭐ Kinora+ подключена — играйте сколько хотите!' : `⭐ Добавлено ${pr.packN} раундов`);
      if (resume && gamesM.classList.contains('open')) resume(); else gamesHub();
      return;
    }
    if (st === 'failed') toast('⚠ Не удалось открыть оплату. Проверьте интернет и попробуйте ещё раз', 'warn');
    $$('[data-buy]', body).forEach(x => x.disabled = false);
  });
}

document.addEventListener('keydown', e => {
  if (!gamesM.classList.contains('open') || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.key === 'Escape') { closeGames(); return; }
  if (tn && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); tournPick(e.key === 'ArrowLeft' ? 0 : 1); }
  if (xq && !xq.done && xq.opts && /^[1-4]$/.test(e.key)) { const b = $(`.q-opt[data-k="${+e.key - 1}"]`, gamesM); if (b && !b.disabled) xAnswer(+e.key - 1); }
  if (xq && !xq.done && !xq.opts && e.key === 'Enter') { e.preventDefault(); xAnswer(+$('.xq-range', gamesM).value); }
  if (qz && !qz.done && /^[1-4]$/.test(e.key)) { const b = $(`.q-opt[data-k="${+e.key - 1}"]`, gamesM); if (b && !b.disabled) quizAnswer(+e.key - 1); }
});

/* ================= карточка-картинка ================= */
const shareM = $('#share');
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

function cover(x, img, l, t, w, h) {
  const k = Math.max(w / img.width, h / img.height), iw = img.width * k, ih = img.height * k;
  x.drawImage(img, l + (w - iw) / 2, t + (h - ih) / 2, iw, ih);
}
function wrapText(x, text, maxW, maxLines) {
  const words = String(text).split(/\s+/), lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (x.measureText(test).width <= maxW || !line) line = test;
    else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let l = lines[maxLines - 1];
    while (l && x.measureText(l + '…').width > maxW) l = l.slice(0, -1);
    lines[maxLines - 1] = l.trimEnd() + '…';
  }
  return lines;
}

async function drawCard(m) {
  const W = 1080, H = 1350, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const F = '"Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif';
  const img = await loadImg(purl(m));
  const r = R(m.id), s = ov(m), t = s >= 0 ? TIERS[tierIdx(s)] : null;
  const grad = (x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#9d7bff'); g.addColorStop(.5, '#6f8cff'); g.addColorStop(1, '#4fd8ff'); return g; };

  // фон: размытый постер, затемнение и цветное свечение
  x.fillStyle = '#09090f'; x.fillRect(0, 0, W, H);
  if (img) { x.save(); x.filter = 'blur(70px) saturate(1.3) brightness(.5)'; cover(x, img, -120, -120, W + 240, H + 240); x.restore(); }
  let g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(9,9,15,.3)'); g.addColorStop(.5, 'rgba(9,9,15,.78)'); g.addColorStop(1, 'rgba(9,9,15,.97)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(W, 0, 0, W, 0, 700); g.addColorStop(0, 'rgba(79,216,255,.18)'); g.addColorStop(1, 'rgba(79,216,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(0, H, 0, 0, H, 800); g.addColorStop(0, 'rgba(139,123,255,.2)'); g.addColorStop(1, 'rgba(139,123,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);

  // постер
  const px = 80, py = 100, pw = 380, ph = 570;
  x.save(); x.shadowColor = 'rgba(0,0,0,.65)'; x.shadowBlur = 70; x.shadowOffsetY = 30;
  x.beginPath(); x.roundRect(px, py, pw, ph, 28); x.fillStyle = '#1b1b27'; x.fill(); x.restore();
  x.save(); x.beginPath(); x.roundRect(px, py, pw, ph, 28); x.clip();
  if (img) cover(x, img, px, py, pw, ph);
  else {
    x.fillStyle = grad(px, py, px + pw, py + ph); x.globalAlpha = .35; x.fillRect(px, py, pw, ph); x.globalAlpha = 1;
    x.fillStyle = '#eef0fa'; x.font = `800 40px ${F}`; x.textAlign = 'center';
    wrapText(x, m.title, pw - 60, 4).forEach((l, i) => x.fillText(l, px + pw / 2, py + ph / 2 - 40 + i * 48));
    x.textAlign = 'left';
  }
  x.restore();
  x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 2; x.beginPath(); x.roundRect(px, py, pw, ph, 28); x.stroke();

  // правая колонка: название и данные
  const rx = 520, rw = W - rx - 80;
  x.textBaseline = 'alphabetic';
  x.letterSpacing = '5px'; x.font = `700 22px ${F}`; x.fillStyle = grad(rx, 0, rx + 360, 0);
  x.fillText('KINORA · МОЯ ОЦЕНКА', rx, 140);
  // длинное название сначала уменьшаем, чтобы оно влезло в две строки, и только потом переносим на третью
  x.letterSpacing = '-1.5px'; x.fillStyle = '#ffffff';
  let fs = 62, tl;
  for (; ; fs -= 4) { x.font = `800 ${fs}px ${F}`; tl = wrapText(x, m.title, rw, 3); if (tl.length <= 2 || fs <= 50) break; }
  const lh = Math.round(fs * 1.1);
  tl.forEach((l, i) => x.fillText(l, rx, 215 + i * lh));
  let y = 215 + (tl.length - 1) * lh + 52;
  x.letterSpacing = '0px'; x.font = `500 27px ${F}`; x.fillStyle = '#a9abc4';
  x.fillText([m.orig && m.orig !== m.title ? m.orig : '', m.year].filter(Boolean).join(' · ').slice(0, 60), rx, y);
  if (m.director) { y += 40; wrapText(x, 'реж. ' + m.director, rw, 1).forEach(l => x.fillText(l, rx, y)); }
  if (m.genres.length) { y += 40; x.fillStyle = '#7d80a0'; wrapText(x, m.genres.slice(0, 3).join(' · '), rw, 1).forEach(l => x.fillText(l, rx, y)); }

  // кольцо общей оценки: опускается под текст, если название длинное (но не залезает на критерии)
  const rad = 95, cx = rx + 105, cy = Math.min(630, Math.max(565, y + 40 + rad));
  x.lineCap = 'round';
  x.lineWidth = 14; x.strokeStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.arc(cx, cy, rad, 0, Math.PI * 2); x.stroke();
  if (t) {
    x.save(); x.shadowColor = t.c1; x.shadowBlur = 30;
    x.strokeStyle = t.c1; x.beginPath(); x.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s / 10); x.stroke(); x.restore();
  }
  x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = `800 66px ${F}`; x.letterSpacing = '-2px';
  x.fillText(t ? fmt(s) : '—', cx, cy + 16);
  x.letterSpacing = '3px'; x.font = `700 17px ${F}`; x.fillStyle = '#7d80a0'; x.fillText('ИЗ 10', cx, cy + 48);
  x.textAlign = 'left'; x.letterSpacing = '-1px';
  x.font = `800 46px ${F}`; x.fillStyle = t ? t.c1 : '#7d80a0';
  x.fillText(t ? t.name : 'Ещё не оценён', cx + rad + 40, cy + 6);
  x.letterSpacing = '0px'; x.font = `500 24px ${F}`; x.fillStyle = '#a9abc4';
  x.fillText(t ? 'общая оценка' : 'откройте фильм и поставьте баллы', cx + rad + 40, cy + 44);

  // оценки по критериям
  const sc = effectiveScores(r);
  let cyy = 790;
  x.font = `800 30px ${F}`; x.fillStyle = '#ffffff'; x.letterSpacing = '-.5px';
  x.fillText('Оценки по критериям', 80, cyy);
  x.letterSpacing = '0px';
  CRIT.forEach((k, i) => {
    const v = sc[k] || 0, ry = cyy + 62 + i * 58, bx = 380, bw = 520;
    x.font = `500 26px ${F}`; x.fillStyle = '#cfd1e4'; x.fillText(k, 80, ry);
    x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.roundRect(bx, ry - 17, bw, 14, 7); x.fill();
    if (v) { x.fillStyle = TIERS[tierIdx(v)].c1; x.beginPath(); x.roundRect(bx, ry - 17, Math.max(14, bw * v / 10), 14, 7); x.fill(); }
    x.textAlign = 'right'; x.font = `800 28px ${F}`; x.fillStyle = v ? TIERS[tierIdx(v)].c1 : '#5b5e78';
    x.fillText(v ? String(v) : '—', 1000, ry); x.textAlign = 'left';
  });

  // подвал: логотип и дата
  const fy = 1262;
  x.beginPath(); x.roundRect(80, fy - 40, 54, 54, 16); x.fillStyle = grad(80, fy - 40, 134, fy + 14); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(99, fy - 26); x.lineTo(99, fy); x.lineTo(121, fy - 13); x.closePath(); x.fill();
  x.font = `800 36px ${F}`; x.letterSpacing = '-1.5px'; x.fillStyle = '#ffffff'; x.fillText('kinora', 150, fy - 2);
  x.letterSpacing = '0px'; x.textAlign = 'right'; x.font = `500 22px ${F}`; x.fillStyle = '#7d80a0';
  const when = r && r.updated ? new Date(r.updated) : new Date();
  x.fillText(when.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }), 1000, fy - 2);
  x.textAlign = 'left';
  return c;
}

async function openShare(m) {
  shareM.innerHTML = `<div class="backdrop"></div>
    <div class="sheet share">
      <button class="x" title="Закрыть (Esc)">✕</button>
      <h2>Карточка фильма</h2>
      <div class="r-sub">Картинка 1080 × 1350 — удобно отправить другу или выложить в сторис</div>
      <div class="sh-prev"><div class="sh-load">Рисую карточку…</div></div>
      <div class="r-foot"><button class="btn" data-s="copy" disabled>Копировать</button><button class="btn accent" data-s="save" disabled>Сохранить PNG</button></div>
    </div>`;
  $('.x', shareM).onclick = $('.backdrop', shareM).onclick = () => shareM.classList.remove('open');
  shareM.classList.add('open');
  const canvas = await drawCard(m), url = canvas.toDataURL('image/png');
  $('.sh-prev', shareM).innerHTML = `<img src="${url}" alt="">`;
  const name = `kinora — ${m.title}`;
  $$('[data-s]', shareM).forEach(b => b.disabled = false);
  if (window.KinoraTG) KinoraTG.onShare(shareM, m, canvas);
  $('[data-s="save"]', shareM).onclick = async () => {
    if (droid) { const err = droid.saveFile(name + '.png', 'image/png', url); toast(err ? '⚠ ' + err : '🖼 Карточка сохранена в галерею'); return; }
    if (!host) { const a = document.createElement('a'); a.href = url; a.download = name + '.png'; a.click(); return; }
    const res = await call('saveImage', { data: url, name });
    if (res.ok) toast('🖼 Карточка сохранена');
    else if (res.error) toast('⚠ ' + res.error);
  };
  $('[data-s="copy"]', shareM).onclick = async () => {
    try {
      if (host) { const res = await call('copyImage', { data: url }); if (!res.ok) throw new Error(res.error); }
      else { const blob = await new Promise(r => canvas.toBlob(r, 'image/png')); await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); }
      toast('📋 Картинка скопирована — вставьте её в чат (Ctrl+V)');
    } catch (e) { toast('⚠ Не удалось скопировать' + (e && e.message ? ': ' + e.message : '')); }
  };
  // на телефоне вместо копирования — системное меню «Поделиться» (Telegram, WhatsApp…)
  if (droid) {
    const b = $('[data-s="copy"]', shareM);
    b.textContent = 'Поделиться';
    b.onclick = () => { const err = droid.shareImage(name + '.png', url); if (err) toast('⚠ ' + err); };
  } else if (!host && navigator.canShare) {
    const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
    const file = new File([blob], name + '.png', { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      const b = $('[data-s="copy"]', shareM);
      b.textContent = 'Поделиться';
      b.onclick = () => navigator.share({ files: [file], title: m.title }).catch(() => { });
    }
  }
}

/* ================= фильтр по годам ================= */
const renderSoon = debounce(render, 90);
function buildYears() {
  const ys = S.movies.map(m => m.year).filter(Boolean);
  if (!ys.length) return;
  const wasAll = yearsAll();
  S.yMin = Math.min(...ys); S.yMax = Math.max(...ys);
  if (wasAll) { S.y1 = S.yMin; S.y2 = S.yMax; }
  else { S.y1 = Math.max(S.yMin, S.y1); S.y2 = Math.min(S.yMax, S.y2); }
  const a = $('#yrA'), b = $('#yrB'), box = $('#years');
  [a, b].forEach(i => { i.min = S.yMin; i.max = S.yMax; i.step = 1; });
  a.value = S.y1; b.value = S.y2;
  const sync = () => {
    const v1 = Math.min(+a.value, +b.value), v2 = Math.max(+a.value, +b.value), span = S.yMax - S.yMin || 1;
    S.y1 = v1; S.y2 = v2;
    box.style.setProperty('--a', (v1 - S.yMin) / span);
    box.style.setProperty('--b', (v2 - S.yMin) / span);
    $('#yrText').textContent = yearsAll() ? 'Все годы' : v1 === v2 ? String(v1) : `${v1} – ${v2}`;
    box.classList.toggle('set', !yearsAll());
  };
  a.oninput = b.oninput = () => { sync(); renderSoon(); };
  $('#yrReset').onclick = () => { a.value = S.yMin; b.value = S.yMax; sync(); render(); };
  sync();
}

/* ================= светлая и тёмная тема ================= */
function setTheme(theme, ev) {
  const apply = () => { document.documentElement.dataset.theme = theme; keep('kc_theme', theme); syncThemeColor(); };
  if (!document.startViewTransition || calm || !ev) { apply(); return; }
  // новая тема раскрывается кругом от кнопки
  const x = ev.clientX, y = ev.clientY, rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => document.documentElement.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
    { duration: 700, easing: 'cubic-bezier(.65, 0, .35, 1)', pseudoElement: '::view-transition-new(root)' }))
    .catch(() => { });   // повторное нажатие во время анимации прерывает её — это нормально
}
// цвет строки состояния телефона — в тон теме
function syncThemeColor() {
  const light = document.documentElement.dataset.theme === 'light';
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = light ? '#f4f5fb' : '#09090f';
  if (typeof droid !== 'undefined' && droid && droid.setTheme) droid.setTheme(light);
}
document.documentElement.dataset.theme = load('kc_theme', 'dark');
syncThemeColor();

/* ================= анимация фона ================= */
const AMBIENT = [
  { id: 'none', name: 'Обычный' },
  { id: 'snow', name: 'Снег', count: 36, duration: 10, spread: 10 },
  { id: 'rain', name: 'Дождь', count: 44, duration: 1.1, spread: .8 },
  { id: 'storm', name: 'Гроза', count: 54, duration: .8, spread: .7 },
  { id: 'stars', name: 'Падающие звёзды', count: 12, duration: 10, spread: 7 },
];
const ambient = document.createElement('div');
ambient.className = 'ambient';
ambient.setAttribute('aria-hidden', 'true');

// реалистичные сугробы у нижнего края экрана и интерактивный снеговик справа при эффекте «Снег»
const snowDrift = (() => {
  const CANVAS_H = 196, STEP = 4, MAX_PARTICLES = 260;
  const ACTIONS = ['jump', 'snowball', 'dance', 'sneeze', 'squish'];

  const canvas = document.createElement('canvas');
  canvas.className = 'snow-drift';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  const ctx = canvas.getContext('2d');

  const hitBtn = document.createElement('button');
  hitBtn.type = 'button';
  hitBtn.className = 'snow-man-hit';
  hitBtn.setAttribute('aria-label', 'Снеговик');
  hitBtn.title = 'Нажми на снеговика';
  hitBtn.hidden = true;

  const seedA = Math.random() * 6.28, seedB = Math.random() * 6.28, seedC = Math.random() * 6.28;
  let w = 0, dpr = 1, cols = 0;
  let heights = new Float32Array(0), caps = new Float32Array(0), backH = new Float32Array(0);
  let particles = [], flakes = [], snowballs = [], pops = [];
  let active = false, paused = document.hidden, raf = 0, lastT = 0, dropCarry = 0, phase = 0;
  const ptr = { x: 0, y: 0, ok: false, t: 0, clientX: 0, clientY: 0, seen: false };

  // мелкая зернистая текстура снега (создаётся один раз на скрытом canvas)
  function makeGrainPattern(light) {
    const p = document.createElement('canvas');
    p.width = 64; p.height = 64;
    const g = p.getContext('2d');
    if (!g) return null;
    for (let i = 0; i < 160; i++) {
      const x = (i * 37 + (i % 7) * 11) % 64;
      const y = (i * 53 + (i % 5) * 13) % 64;
      const bright = i % 3 !== 0;
      g.fillStyle = bright
        ? (light ? 'rgba(255, 255, 255, .45)' : 'rgba(255, 255, 255, .36)')
        : (light ? 'rgba(120, 145, 200, .14)' : 'rgba(130, 165, 225, .18)');
      g.fillRect(x, y, i % 5 === 0 ? 2 : 1, 1);
    }
    return ctx ? ctx.createPattern(p, 'repeat') : null;
  }
  const grainDark = makeGrainPattern(false);
  const grainLight = makeGrainPattern(true);

  const sm = {
    x: 0, scale: 0.96, baseH: 14, intro: 0, hover: 0, hovering: false,
    lookX: 0, lookY: 0,
    blinkTimer: 2.8, blinkLeft: 0,
    act: null, actT: 0, actDur: 1.3, nextAct: 0,
    didRelease: false,
    lastHitX: -1, lastHitB: -1, lastHitS: -1,
  };

  function currentWind() {
    return Math.sin(phase * 0.34) * 20 + Math.sin(phase * 0.87) * 9;
  }

  function buildCaps() {
    const base = w <= 1000 ? 34 : 54;
    caps = new Float32Array(cols);
    const denom = Math.max(1, cols - 1);
    for (let i = 0; i < cols; i++) {
      const u = i / denom;
      const hill = 1
        + 0.17 * Math.sin(u * Math.PI * 3 + seedA)
        + 0.11 * Math.sin(u * Math.PI * 7 + seedB)
        + 0.06 * Math.cos(u * Math.PI * 13 + seedC);
      const corners = 1 + 0.16 * Math.pow(2 * u - 1, 4);
      caps[i] = Math.max(20, Math.min(76, base * hill * corners));
    }
  }

  function initFlakes() {
    const target = Math.max(28, Math.min(64, Math.round(w / 26)));
    flakes = Array.from({ length: target }, () => ({
      x: Math.random() * w,
      y: Math.random() * CANVAS_H,
      z: 0.35 + Math.random() * 0.65,
      r: 0.9 + Math.random() * 2.1,
      speed: 20 + Math.random() * 34,
      wobble: Math.random() * 6.28,
      alpha: 0.35 + Math.random() * 0.55,
    }));
  }

  function placeSnowman() {
    sm.scale = w <= 640 ? 0.72 : w <= 1000 ? 0.85 : 0.96;
    // на ПК отступаем левее кнопки «Наверх» (.up-btn: right 24px, width 48px)
    sm.x = w <= 640 ? Math.max(46, w - 50) : w <= 1000 ? Math.max(60, w - 74) : Math.max(80, w - 126);
  }

  function syncHitbox(force) {
    if (!active) return;
    const hitW = Math.round(80 * sm.scale);
    const hitH = Math.round(124 * sm.scale);
    const left = Math.round(sm.x - hitW / 2);
    const bottom = Math.max(0, Math.round(sm.baseH * 0.72));
    if (!force && Math.abs(left - sm.lastHitX) < 2 && Math.abs(bottom - sm.lastHitB) < 2 && sm.scale === sm.lastHitS) return;
    sm.lastHitX = left; sm.lastHitB = bottom; sm.lastHitS = sm.scale;
    hitBtn.style.left = left + 'px';
    hitBtn.style.bottom = bottom + 'px';
    hitBtn.style.width = hitW + 'px';
    hitBtn.style.height = hitH + 'px';
  }

  function seedSnowmanMound() {
    if (!cols) return;
    const c = Math.round(sm.x / STEP);
    const rad = Math.round(16 * sm.scale);
    for (let j = Math.max(0, c - rad); j <= Math.min(cols - 1, c + rad); j++) {
      const d = (j - c) / (rad + 0.5);
      const h = (14 + 4 * sm.scale) * Math.exp(-d * d * 2.2);
      if (heights[j] < h) heights[j] = h;
    }
  }

  function resize() {
    const newW = Math.max(1, Math.round(document.documentElement.clientWidth || innerWidth));
    const newDpr = Math.min(window.devicePixelRatio || 1, 2);
    const newCols = Math.max(2, Math.ceil(newW / STEP) + 1);
    if (heights.length && newCols !== cols) {
      const next = new Float32Array(newCols);
      const scale = (cols - 1) / (newCols - 1);
      for (let i = 0; i < newCols; i++) {
        const pos = i * scale, idx = Math.floor(pos), frac = pos - idx;
        next[i] = heights[idx] * (1 - frac) + heights[Math.min(cols - 1, idx + 1)] * frac;
      }
      heights = next;
    } else if (!heights.length) {
      heights = new Float32Array(newCols);
    }
    w = newW; dpr = newDpr; cols = newCols;
    backH = new Float32Array(cols);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(CANVAS_H * dpr);
    buildCaps();
    placeSnowman();
    if (!flakes.length) initFlakes();
    syncHitbox(true);
  }

  function deposit(col, rad, amt, overCap) {
    for (let j = Math.max(0, col - rad); j <= Math.min(cols - 1, col + rad); j++) {
      const d = (j - col) / (rad + 0.5);
      const cap = overCap ? caps[j] * overCap : caps[j];
      const room = Math.max(0, 1 - heights[j] / cap);
      if (room > 0.005) heights[j] += amt * Math.exp(-d * d * 2.1) * room;
    }
  }

  function spawnParticle(kind, x, y, vx, vy, r, a, maxLife) {
    if (particles.length >= MAX_PARTICLES) return;
    particles.push({ kind, x, y, vx, vy, r, a, life: 0, maxLife, seed: Math.random() * 10 });
  }

  function spawnBurst(x, y, vx, vy, power) {
    // мягкое облачко снежной пыли
    if (Math.random() < 0.34) {
      spawnParticle(
        'mist',
        x + (Math.random() - 0.5) * 10,
        y,
        vx * 0.16 + (Math.random() - 0.5) * 35,
        vy * 0.08 - (18 + Math.random() * 32 + power * 14),
        6 + Math.random() * 7 + power * 3,
        0.26 + Math.random() * 0.18,
        0.55 + Math.random() * 0.45
      );
    }
    // хрустящие снежинки и комочки
    const cvx = Math.max(-460, Math.min(460, vx));
    const cvy = Math.max(-340, Math.min(180, vy));
    spawnParticle(
      'grain',
      x + (Math.random() - 0.5) * 8,
      y,
      cvx * 0.24 + (Math.random() - 0.5) * (90 + power * 45),
      cvy * 0.14 - (44 + Math.random() * 98 + power * 32),
      1.1 + Math.random() * 2.5,
      0.7 + Math.random() * 0.3,
      0.5 + Math.random() * 0.6
    );
  }

  function spawnPop(x, y, text) {
    pops.push({ x, y, vx: (Math.random() - 0.5) * 16, vy: -36 - Math.random() * 14, text, life: 0, maxLife: 1.15 });
  }

  function triggerSnowman() {
    if (!active || document.querySelector('.modal.open')) return;
    const act = ACTIONS[sm.nextAct % ACTIONS.length];
    sm.nextAct++;
    sm.act = act;
    sm.actT = 0;
    sm.didRelease = false;
    sm.actDur = act === 'dance' ? 1.55 : act === 'sneeze' ? 1.35 : act === 'snowball' ? 1.2 : 1.28;

    const sy = CANVAS_H - sm.baseH * 0.72;
    const topY = sy - 102 * sm.scale;
    const label = { jump: 'Ура! ✨', snowball: 'Лови! ❄', dance: '♪ ♫', sneeze: 'Апчхи!', squish: 'Ой! ♥' }[act];
    spawnPop(sm.x + (Math.random() - 0.5) * 14, topY, label);

    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      spawnParticle(
        'grain',
        sm.x + Math.cos(ang) * 14 * sm.scale,
        sy - 56 * sm.scale + Math.sin(ang) * 18 * sm.scale,
        Math.cos(ang) * (55 + Math.random() * 65),
        Math.sin(ang) * (45 + Math.random() * 50) - 45,
        1.4 + Math.random() * 2.2,
        0.85,
        0.55 + Math.random() * 0.45
      );
    }
  }

  function accumulate(dt) {
    const wind = currentWind();

    // падающие снежинки физически садятся в сугроб в месте касания
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.speed * (0.55 + f.z * 0.65) * dt;
      f.x += (wind * (0.35 + f.z * 0.65) + Math.sin(phase * 2.1 + f.wobble) * 14) * dt;
      if (f.x < -8) f.x += w + 16;
      else if (f.x > w + 8) f.x -= w + 16;
      const col = Math.max(0, Math.min(cols - 1, Math.round(f.x / STEP)));
      if (f.y >= CANVAS_H - heights[col]) {
        deposit(col, 2 + Math.floor(f.r), 0.28 + f.r * 0.16);
        f.y = -4 - Math.random() * 14;
        f.x = Math.random() * w;
      }
    }

    // ровное фоновое наметание по всей ширине
    dropCarry += cols * dt * 0.42;
    const count = Math.floor(dropCarry);
    dropCarry -= count;
    for (let n = 0; n < count; n++) {
      deposit(Math.floor(Math.random() * cols), 2 + Math.floor(Math.random() * 4), 0.36 + Math.random() * 0.42);
    }

    // естественное осыпание крутых склонов
    const maxSlope = 1.55;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < cols - 1; i++) {
        const diff = heights[i] - heights[i + 1];
        if (diff > maxSlope) {
          const shift = (diff - maxSlope) * 0.3;
          heights[i] -= shift; heights[i + 1] += shift;
        } else if (diff < -maxSlope) {
          const shift = (-diff - maxSlope) * 0.3;
          heights[i] += shift; heights[i + 1] -= shift;
        }
      }
    }

    // мягкий дальний слой сугроба для объёма (уходит на нет в расчищенных местах)
    for (let i = 0; i < cols; i++) {
      const l = heights[Math.max(0, i - 4)], r = heights[Math.min(cols - 1, i + 4)];
      const local = heights[i];
      backH[i] = local > 1.2 ? Math.min(caps[i] * 1.12, Math.max(local, (l + local + r) / 3 + 4.5 * Math.min(1, local / 14))) : 0;
    }
  }

  function sweep(x0, y0, x1, y1, vx, vy) {
    if (!active || !cols || document.querySelector('.modal.open')) return;
    const rect = canvas.getBoundingClientRect();
    if (y0 < rect.top && y1 < rect.top) return;
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const radius = 32 + Math.min(22, dist * 0.32);
    const steps = Math.max(1, Math.ceil(dist / 6));
    let totalRemoved = 0;

    for (let s = 1; s <= steps; s++) {
      const k = s / steps;
      const sx = x0 + (x1 - x0) * k - rect.left;
      const sy = y0 + (y1 - y0) * k;
      const ch = rect.bottom - sy;
      if (ch - radius > 95) continue;
      const iMin = Math.max(0, Math.floor((sx - radius) / STEP));
      const iMax = Math.min(cols - 1, Math.ceil((sx + radius) / STEP));
      for (let i = iMin; i <= iMax; i++) {
        const dx = i * STEP - sx;
        const r2 = radius * radius - dx * dx;
        if (r2 <= 0) continue;
        const dy = Math.sqrt(r2);
        const target = Math.max(0, ch - dy * 0.92);
        if (heights[i] > target) {
          const removed = heights[i] - target;
          heights[i] = target < 0.35 ? 0 : target;
          totalRemoved += removed;
          if (Math.random() < Math.min(0.7, removed * 0.09)) {
            const py = CANVAS_H - Math.max(2, target + Math.random() * Math.min(removed, 16));
            spawnBurst(i * STEP, py, vx, vy, Math.min(1.6, removed / 18));
          }
        } else if (dist > 10 && heights[i] > 5 && ch - heights[i] > 0 && ch - heights[i] < 24 && Math.random() < 0.025) {
          // лёгкий порыв воздуха от быстрого курсора над сугробом поднимает пару снежинок
          spawnParticle('grain', i * STEP, CANVAS_H - heights[i] - 1, vx * 0.14 + (Math.random() - 0.5) * 35, -24 - Math.random() * 36, 1.1 + Math.random() * 1.4, 0.7, 0.45 + Math.random() * 0.3);
        }
      }
    }

    if (totalRemoved > 2 && Math.abs(vx) > 25) {
      const dir = vx > 0 ? 1 : -1;
      const pushCol = Math.round((x1 - rect.left + dir * (radius * 1.05)) / STEP);
      const pushAmt = Math.min(2.8, totalRemoved * 0.016);
      deposit(pushCol, 2, pushAmt, 1.15);
    }
  }

  function updateSnowman(dt) {
    sm.intro = Math.min(1, sm.intro + dt * 1.45);
    sm.hover += ((sm.hovering ? 1 : 0) - sm.hover) * Math.min(1, dt * 10);

    // мягко следим за высотой сугроба под снеговиком
    const smCol = Math.max(0, Math.min(cols - 1, Math.round(sm.x / STEP)));
    let avgH = 0, cnt = 0;
    for (let j = Math.max(0, smCol - 5); j <= Math.min(cols - 1, smCol + 5); j++) { avgH += heights[j]; cnt++; }
    const targetBase = Math.max(6, cnt ? avgH / cnt : 10);
    sm.baseH += (targetBase - sm.baseH) * Math.min(1, dt * 6);
    syncHitbox(false);

    // взгляд снеговика плавно тянется к курсору
    let tx = 0, ty = 0;
    if (ptr.seen) {
      const rect = canvas.getBoundingClientRect();
      const headX = rect.left + sm.x;
      const headY = rect.bottom - sm.baseH * 0.72 - 82 * sm.scale;
      const dx = ptr.clientX - headX, dy = ptr.clientY - headY;
      const d = Math.hypot(dx, dy) || 1;
      const pull = Math.min(1, d / 160);
      tx = (dx / d) * 1.7 * pull;
      ty = (dy / d) * 1.1 * pull;
    }
    sm.lookX += (tx - sm.lookX) * Math.min(1, dt * 9);
    sm.lookY += (ty - sm.lookY) * Math.min(1, dt * 9);

    // естественное моргание
    if (sm.blinkLeft > 0) {
      sm.blinkLeft -= dt;
    } else {
      sm.blinkTimer -= dt;
      if (sm.blinkTimer <= 0) {
        sm.blinkLeft = 0.13;
        sm.blinkTimer = 3.2 + Math.random() * 2.8;
      }
    }

    // прогресс текущей реакции
    if (sm.act) {
      sm.actT += dt;
      const p = sm.actT / sm.actDur;
      const sy = CANVAS_H - sm.baseH * 0.72;
      if (sm.act === 'snowball' && !sm.didRelease && p >= 0.28) {
        sm.didRelease = true;
        const distLeft = Math.min(w * 0.52, 220 + Math.random() * 190);
        snowballs.push({
          x: sm.x - 24 * sm.scale,
          y: sy - 64 * sm.scale,
          vx: -distLeft * 1.25,
          vy: -135 - Math.random() * 45,
          r: 6.2 * sm.scale,
          rot: 0,
        });
      }
      if (sm.act === 'sneeze' && !sm.didRelease && p >= 0.34) {
        sm.didRelease = true;
        const noseX = sm.x - 13 * sm.scale, noseY = sy - 80 * sm.scale;
        for (let i = 0; i < 20; i++) {
          spawnBurst(noseX, noseY, -240 - Math.random() * 220, -40 + (Math.random() - 0.5) * 120, 1.2);
        }
      }
      if (sm.actT >= sm.actDur) { sm.act = null; sm.actT = 0; }
    }
  }

  function updateParticles(dt) {
    const wind = currentWind();
    if (particles.length) {
      const dragX = Math.pow(0.26, dt), dragY = Math.pow(0.68, dt);
      let write = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.y > CANVAS_H + 12) continue;
        if (p.kind === 'mist') {
          p.vx = p.vx * Math.pow(0.22, dt) + wind * 0.55 * dt;
          p.vy = p.vy * Math.pow(0.35, dt) - 8 * dt;
          p.r += 11 * dt;
        } else {
          p.vx = p.vx * dragX + (wind * 0.6 + Math.sin(p.life * 13 + p.seed) * 18) * dt;
          p.vy = p.vy * dragY + 260 * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        // падающая обратно крупинка мягко оседает в сугроб
        if (p.kind === 'grain' && p.vy > 30 && p.life > 0.16 && p.x >= 0 && p.x <= w) {
          const col = Math.max(0, Math.min(cols - 1, Math.round(p.x / STEP)));
          if (p.y >= CANVAS_H - heights[col]) {
            deposit(col, 1, 0.16, 1.05);
            continue;
          }
        }
        particles[write++] = p;
      }
      particles.length = write;
    }

    // полёт и шлепок снежков, брошенных снеговиком
    if (snowballs.length) {
      let write = 0;
      for (let i = 0; i < snowballs.length; i++) {
        const b = snowballs[i];
        b.vy += 390 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot -= 8 * dt;
        if (Math.random() < 0.6) spawnParticle('grain', b.x, b.y, -b.vx * 0.08 + (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, 1.3, 0.6, 0.25);
        const col = Math.max(0, Math.min(cols - 1, Math.round(b.x / STEP)));
        if (b.x < -20 || b.x > w + 20) continue;
        if (b.y >= CANVAS_H - heights[col] - b.r * 0.4) {
          deposit(col, 4, 5.5, 1.15);
          for (let k = 0; k < 18; k++) spawnBurst(b.x, Math.min(CANVAS_H - 4, b.y), (Math.random() - 0.5) * 260, -80 - Math.random() * 140, 1.35);
          continue;
        }
        snowballs[write++] = b;
      }
      snowballs.length = write;
    }

    if (pops.length) {
      let write = 0;
      for (let i = 0; i < pops.length; i++) {
        const p = pops[i];
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy *= Math.pow(0.45, dt);
        pops[write++] = p;
      }
      pops.length = write;
    }
  }

  function drawSnowball(cx, cy, rx, ry, light) {
    const grad = ctx.createRadialGradient(cx - rx * 0.34, cy - ry * 0.36, rx * 0.12, cx, cy, Math.max(rx, ry) * 1.08);
    if (light) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.55, '#eef4ff');
      grad.addColorStop(0.86, '#cad9f4');
      grad.addColorStop(1, '#9fb6de');
    } else {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.52, '#e6f0ff');
      grad.addColorStop(0.85, '#b8ceef');
      grad.addColorStop(1, '#8fa9d6');
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = light ? 1 : 0.85;
    ctx.strokeStyle = light ? 'rgba(89, 109, 167, .28)' : 'rgba(255, 255, 255, .45)';
    ctx.stroke();
  }

  function drawTwigArm(side, angle, light) {
    ctx.save();
    ctx.translate(side * 16.5, -55);
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#6c462c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * 12, -2, side * 23, -11);
    ctx.moveTo(side * 16, -6);
    ctx.lineTo(side * 22, -16);
    ctx.moveTo(side * 17, -7);
    ctx.lineTo(side * 26, -7);
    ctx.stroke();
    // тонкий светлый блик снега на веточке
    ctx.strokeStyle = light ? 'rgba(255,255,255,.75)' : 'rgba(235,244,255,.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(side * 4, -1.6);
    ctx.lineTo(side * 13, -5);
    ctx.stroke();
    ctx.restore();
  }

  function drawSnowman(light) {
    if (!w || sm.intro <= 0.01) return;
    // пружинистое появление при включении снега
    const tIn = sm.intro;
    const popScale = tIn < 1 ? 1 + Math.sin(tIn * Math.PI * 1.45) * 0.14 * (1 - tIn) : 1;
    const rise = (1 - Math.min(1, tIn)) * 55;

    let sx = 1, sy = 1, jumpY = 0, lean = Math.sin(phase * 1.4) * 0.028;
    let headRot = 0, headY = 0, hatX = 0, hatY = 0, hatRot = -0.11;
    let armL = Math.sin(phase * 1.7) * 0.07, armR = -Math.sin(phase * 1.7) * 0.07;
    let face = 'normal', noseWag = 0, scarfWave = 0;

    // дружелюбная реакция на наведение курсора
    if (sm.hover > 0.02 && !sm.act) {
      armR -= sm.hover * (0.48 + Math.sin(phase * 10) * 0.24);
      lean += sm.hover * 0.04;
    }

    if (sm.act) {
      const p = Math.min(1, sm.actT / sm.actDur);
      if (sm.act === 'jump') {
        face = 'happy';
        if (p < 0.16) {
          const k = p / 0.16;
          sx = 1 + 0.16 * k; sy = 1 - 0.16 * k;
        } else if (p < 0.72) {
          const k = (p - 0.16) / 0.56;
          const arc = Math.sin(k * Math.PI);
          jumpY = arc * 30;
          sx = 1 - 0.08 * arc; sy = 1 + 0.1 * arc;
          hatY = -arc * 32;
          hatRot = -0.11 + k * Math.PI * 2;
          armL = 0.65 * arc; armR = -0.65 * arc;
          scarfWave = arc * 8;
        } else {
          const k = (p - 0.72) / 0.28;
          const b = Math.sin(k * Math.PI);
          sx = 1 + 0.12 * b; sy = 1 - 0.11 * b;
        }
      } else if (sm.act === 'snowball') {
        face = p < 0.3 ? 'cheeky' : 'happy';
        if (p < 0.28) {
          const k = p / 0.28;
          lean = 0.15 * k;
          armL = -0.85 * k;
          armR = -0.25 * k;
        } else if (p < 0.52) {
          const k = (p - 0.28) / 0.24;
          lean = 0.15 - 0.32 * k;
          armL = -0.85 + 1.65 * k;
          hatRot = -0.11 - 0.15 * k;
        } else {
          const k = 1 - (p - 0.52) / 0.48;
          lean = -0.17 * k;
          armL = 0.8 * k;
        }
      } else if (sm.act === 'dance') {
        face = 'happy';
        const env = Math.sin(p * Math.PI);
        const beat = Math.sin(p * Math.PI * 6);
        lean = beat * 0.13 * env;
        headRot = -beat * 0.16 * env;
        jumpY = Math.abs(beat) * 7 * env;
        sx = 1 + Math.abs(beat) * 0.06 * env;
        sy = 1 - Math.abs(beat) * 0.05 * env;
        armL = (0.35 + beat * 0.55) * env;
        armR = (-0.35 + beat * 0.55) * env;
        hatY = -Math.abs(beat) * 6 * env;
        scarfWave = beat * 9 * env;
      } else if (sm.act === 'sneeze') {
        if (p < 0.34) {
          const k = p / 0.34;
          face = 'squeeze';
          lean = 0.16 * k;
          headRot = 0.2 * k;
          sx = 0.96; sy = 1.06 * k + (1 - k);
          armL = -0.3 * k; armR = 0.3 * k;
        } else if (p < 0.65) {
          const k = (p - 0.34) / 0.31;
          const snap = Math.sin(k * Math.PI);
          face = 'shock';
          lean = -0.24 * snap;
          headRot = -0.28 * snap;
          hatY = -20 * snap;
          hatX = 8 * snap;
          hatRot = -0.11 + 0.55 * snap;
          noseWag = Math.sin(k * Math.PI * 5) * 0.35;
          sx = 1 + 0.1 * snap; sy = 1 - 0.09 * snap;
        } else {
          face = 'cheeky';
          const k = 1 - (p - 0.65) / 0.35;
          headRot = -0.06 * k;
        }
      } else if (sm.act === 'squish') {
        if (p < 0.44) {
          const k = Math.sin((p / 0.44) * Math.PI * 0.5);
          face = 'shock';
          sx = 1 + 0.3 * k; sy = 1 - 0.27 * k;
          headY = 4 * k;
          hatY = 7 * k;
          hatRot = -0.11 + 0.22 * k;
          armL = -0.45 * k; armR = 0.45 * k;
        } else {
          const k = (p - 0.44) / 0.56;
          const spring = Math.exp(-k * 4.2) * Math.cos(k * Math.PI * 3);
          face = 'wink';
          sx = 1 + 0.24 * spring; sy = 1 - 0.22 * spring;
          hatY = -Math.max(0, -spring) * 14;
          armR = -0.5 * Math.sin(k * Math.PI);
        }
      }
    }

    const anchorY = CANVAS_H - sm.baseH * 0.72 + rise;
    ctx.save();
    ctx.translate(sm.x, anchorY);
    ctx.scale(sm.scale * popScale, sm.scale * popScale);

    // мягкая контактная тень на снегу под снеговиком
    const shadowScale = Math.max(0.45, 1 - jumpY / 65);
    ctx.fillStyle = light ? 'rgba(55, 76, 130, .18)' : 'rgba(15, 25, 55, .36)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 25 * shadowScale, 6.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -jumpY);
    ctx.rotate(lean);
    ctx.scale(sx, sy);

    // веточки-руки (задний слой, чтобы плечо мягко уходило в туловище)
    drawTwigArm(-1, armL, light);
    drawTwigArm(1, armR, light);

    // нижний ком
    drawSnowball(0, -21, 24.5, 21.5, light);
    // тень от среднего кома на нижнем
    ctx.fillStyle = light ? 'rgba(95, 118, 175, .14)' : 'rgba(72, 100, 158, .22)';
    ctx.beginPath();
    ctx.ellipse(0, -37.5, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // средний ком (туловище)
    drawSnowball(0, -52, 18.2, 16.8, light);

    // три угольных пуговки
    for (let i = 0; i < 3; i++) {
      const by = -60 + i * 7.8;
      ctx.fillStyle = '#1f2536';
      ctx.beginPath();
      ctx.arc(-1.2, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, .48)';
      ctx.beginPath();
      ctx.arc(-1.9, by - 0.7, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // тёплый вязаный шарфик на шее с развевающимися концами
    const sway = Math.sin(phase * 2.8) * 3.5 + currentWind() * 0.15 + scarfWave;
    ctx.save();
    ctx.translate(0, -67.5);
    // хвосты шарфа
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#c4273e';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.quadraticCurveTo(15 + sway * 0.5, 10, 14 + sway, 20);
    ctx.stroke();
    ctx.strokeStyle = '#e84358';
    ctx.lineWidth = 6.4;
    ctx.beginPath();
    ctx.moveTo(5, 2);
    ctx.quadraticCurveTo(10 + sway * 0.4, 12, 8 + sway * 0.85, 24);
    ctx.stroke();
    // золотистые полоски на хвосте шарфа
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(6.2 + sway * 0.55, 16.5);
    ctx.lineTo(10.5 + sway * 0.65, 16.5);
    ctx.moveTo(6.8 + sway * 0.72, 20.5);
    ctx.lineTo(10.8 + sway * 0.82, 20.5);
    ctx.stroke();
    // ободок шарфа вокруг шеи (без зависимости от roundRect)
    const scarfGrad = ctx.createLinearGradient(-15, -3, 15, 4);
    scarfGrad.addColorStop(0, '#f15568');
    scarfGrad.addColorStop(0.55, '#db344a');
    scarfGrad.addColorStop(1, '#a91e34');
    ctx.fillStyle = scarfGrad;
    ctx.beginPath();
    ctx.moveTo(-10.7, -3.5);
    ctx.lineTo(10.7, -3.5);
    ctx.arc(10.7, 0.3, 3.8, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.lineTo(-10.7, 4.1);
    ctx.arc(-10.7, 0.3, 3.8, Math.PI * 0.5, Math.PI * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 224, 138, .75)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([2.5, 3]);
    ctx.beginPath();
    ctx.moveTo(-11, 0.3);
    ctx.lineTo(11, 0.3);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // голова + лицо + шляпа
    ctx.save();
    ctx.translate(0, -80.5 + headY);
    ctx.rotate(headRot);

    drawSnowball(0, 0, 13.6, 13.1, light);

    // румянец на щёчках
    const blush = 0.34 + sm.hover * 0.16 + (sm.act ? 0.18 : 0);
    for (const side of [-1, 1]) {
      const bx = side * 7.8 - 0.6 + sm.lookX * 0.3, by = 1.6 + sm.lookY * 0.2;
      const bg = ctx.createRadialGradient(bx, by, 0.5, bx, by, 4.4);
      bg.addColorStop(0, `rgba(255, 120, 145, ${blush.toFixed(2)})`);
      bg.addColorStop(1, 'rgba(255, 120, 145, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // глазки
    const exL = -5.2 + sm.lookX, exR = 3.8 + sm.lookX, ey = -2.4 + sm.lookY;
    const blinking = sm.blinkLeft > 0 && face === 'normal';
    ctx.strokeStyle = '#1b2030';
    ctx.fillStyle = '#1b2030';
    ctx.lineCap = 'round';
    if (face === 'happy') {
      ctx.lineWidth = 1.9;
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.arc(ex, ey + 1.2, 2.6, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
    } else if (face === 'squeeze') {
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(exL - 2.2, ey - 1.5); ctx.lineTo(exL + 1.5, ey); ctx.lineTo(exL - 2.2, ey + 1.5);
      ctx.moveTo(exR + 2.2, ey - 1.5); ctx.lineTo(exR - 1.5, ey); ctx.lineTo(exR + 2.2, ey + 1.5);
      ctx.stroke();
    } else if (blinking) {
      ctx.lineWidth = 1.7;
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.moveTo(ex - 2.2, ey); ctx.lineTo(ex + 2.2, ey);
        ctx.stroke();
      }
    } else {
      const rEye = face === 'shock' ? 2.55 : 2.1;
      for (let idx = 0; idx < 2; idx++) {
        const ex = idx === 0 ? exL : exR;
        if (face === 'wink' && idx === 0) {
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.arc(ex, ey + 1, 2.5, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
          continue;
        }
        ctx.beginPath();
        ctx.arc(ex, ey, rEye, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 0.7, ey - 0.75, 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1b2030';
      }
    }

    // нос-морковка, повёрнутый влево (в сторону экрана), с объёмом и тенью
    ctx.save();
    ctx.translate(-0.8 + sm.lookX * 0.45, 0.3 + sm.lookY * 0.35);
    ctx.rotate(noseWag);
    ctx.fillStyle = 'rgba(70, 90, 145, .2)';
    ctx.beginPath();
    ctx.moveTo(0, 1.5); ctx.lineTo(-12.2, 2.8); ctx.lineTo(0, 3.6); ctx.closePath();
    ctx.fill();
    const noseGrad = ctx.createLinearGradient(0, -2.6, -12.8, 2.4);
    noseGrad.addColorStop(0, '#ffaa44');
    noseGrad.addColorStop(0.55, '#f46d22');
    noseGrad.addColorStop(1, '#cf4512');
    ctx.fillStyle = noseGrad;
    ctx.beginPath();
    ctx.moveTo(0, -2.5);
    ctx.quadraticCurveTo(-6.5, -1.6, -13, 1.1);
    ctx.quadraticCurveTo(-6.5, 2.7, 0, 2.5);
    ctx.arc(0, 0, 2.5, Math.PI * 0.5, -Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(135, 40, 8, .35)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-3.6, -1.5); ctx.lineTo(-3.4, 1.4);
    ctx.moveTo(-7.2, -0.8); ctx.lineTo(-7, 1.3);
    ctx.stroke();
    ctx.restore();

    // улыбка из угольков (меняется в реакциях)
    ctx.fillStyle = '#1f2536';
    if (face === 'shock') {
      ctx.beginPath();
      ctx.ellipse(-0.6 + sm.lookX * 0.3, 5.4, 2.2, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (face === 'happy') {
      ctx.beginPath();
      ctx.arc(-0.6 + sm.lookX * 0.3, 4.2, 4.4, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff8599';
      ctx.beginPath();
      ctx.ellipse(-0.6 + sm.lookX * 0.3, 7.2, 2.1, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const pts = [[-5.4, 4.2], [-3.1, 5.7], [-0.5, 6.2], [2.2, 5.7], [4.4, 4.2]];
      for (const [mx, my] of pts) {
        ctx.beginPath();
        ctx.arc(mx + sm.lookX * 0.35, my + sm.lookY * 0.25, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // уютный цилиндр с алой лентой, остролистом и шапочкой снега
    ctx.save();
    ctx.translate(hatX, -11.5 + hatY);
    ctx.rotate(hatRot);
    // тулья шляпы
    const hatGrad = ctx.createLinearGradient(-10, -18, 10, 0);
    hatGrad.addColorStop(0, '#363d54');
    hatGrad.addColorStop(0.55, '#1f2433');
    hatGrad.addColorStop(1, '#12151f');
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.moveTo(-10.5, 0);
    ctx.lineTo(-9, -16.5);
    ctx.quadraticCurveTo(0, -18.5, 9, -16.5);
    ctx.lineTo(10.5, 0);
    ctx.closePath();
    ctx.fill();
    // красная лента
    ctx.fillStyle = '#e23b4f';
    ctx.fillRect(-10.2, -4.5, 20.4, 3.8);
    // поля шляпы
    ctx.fillStyle = '#1b202e';
    ctx.beginPath();
    ctx.ellipse(0, 0.5, 15.8, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, .14)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // веточка остролиста с ягодками
    ctx.fillStyle = '#2fa968';
    ctx.beginPath();
    ctx.ellipse(6.5, -5.2, 3.8, 1.7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(9.5, -3.5, 3.5, 1.6, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff4b63';
    ctx.beginPath();
    ctx.arc(6.8, -3.2, 1.45, 0, Math.PI * 2);
    ctx.arc(8.8, -4.6, 1.3, 0, Math.PI * 2);
    ctx.fill();
    // снежная шапочка на верхушке шляпы
    ctx.fillStyle = '#f5f9ff';
    ctx.beginPath();
    ctx.moveTo(-8.8, -16.2);
    ctx.quadraticCurveTo(-3, -20.5, 2.5, -18.2);
    ctx.quadraticCurveTo(6.5, -19.8, 8.8, -16.2);
    ctx.quadraticCurveTo(3, -15.2, -2, -16.2);
    ctx.quadraticCurveTo(-6, -15.2, -8.8, -16.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore(); // конец головы
    ctx.restore(); // конец снеговика
  }

  function traceRun(arr, start, end) {
    const leftX = start === 0 ? 0 : Math.max(0, (start - 1) * STEP);
    const rightX = end === cols - 1 ? w : Math.min(w, (end + 1) * STEP);
    let px = leftX, py = start === 0 ? CANVAS_H - arr[0] : CANVAS_H;
    ctx.moveTo(px, py);
    for (let j = start; j <= end; j++) {
      const x = Math.min(w, j * STEP), y = CANVAS_H - arr[j];
      ctx.quadraticCurveTo(px, py, (px + x) * 0.5, (py + y) * 0.5);
      px = x; py = y;
    }
    const endY = end === cols - 1 ? CANVAS_H - arr[end] : CANVAS_H;
    ctx.quadraticCurveTo(px, py, rightX, endY);
    return { leftX, rightX };
  }

  function draw() {
    if (!ctx || !w) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, CANVAS_H);

    const light = document.documentElement.dataset.theme === 'light';
    let peak = 0;
    for (let i = 0; i < cols; i++) if (heights[i] > peak) peak = heights[i];

    // 1. Дальний слой сугробов (придаёт глубину и многослойность)
    if (peak >= 1.5) {
      const backGrad = ctx.createLinearGradient(0, Math.max(0, CANVAS_H - peak - 10), 0, CANVAS_H);
      if (light) {
        backGrad.addColorStop(0, 'rgba(210, 224, 248, .55)');
        backGrad.addColorStop(1, 'rgba(176, 196, 232, .45)');
      } else {
        backGrad.addColorStop(0, 'rgba(175, 200, 242, .42)');
        backGrad.addColorStop(1, 'rgba(128, 154, 206, .35)');
      }
      let i = 0;
      while (i < cols) {
        while (i < cols && backH[i] < 0.4) i++;
        if (i >= cols) break;
        const start = i;
        while (i < cols && backH[i] >= 0.4) i++;
        ctx.beginPath();
        const { leftX, rightX } = traceRun(backH, start, i - 1);
        ctx.lineTo(rightX, CANVAS_H);
        ctx.lineTo(leftX, CANVAS_H);
        ctx.closePath();
        ctx.fillStyle = backGrad;
        ctx.fill();
      }
    }

    // 2. Снеговик (стоит в снегу — передняя кромка сугроба мягко обнимает его снизу)
    drawSnowman(light);

    // 3. Основной реалистичный сугроб с текстурой снега и направленным светом по склонам
    if (peak >= 0.25) {
      const topY = Math.max(0, CANVAS_H - peak - 4);
      const fillGrad = ctx.createLinearGradient(0, topY, 0, CANVAS_H);
      if (light) {
        fillGrad.addColorStop(0, 'rgba(255, 255, 255, .98)');
        fillGrad.addColorStop(0.45, 'rgba(232, 240, 255, .95)');
        fillGrad.addColorStop(1, 'rgba(195, 212, 243, .92)');
      } else {
        fillGrad.addColorStop(0, 'rgba(246, 250, 255, .96)');
        fillGrad.addColorStop(0.42, 'rgba(218, 232, 254, .92)');
        fillGrad.addColorStop(1, 'rgba(168, 192, 232, .88)');
      }
      const grain = light ? grainLight : grainDark;

      let i = 0;
      while (i < cols) {
        while (i < cols && heights[i] < 0.2) i++;
        if (i >= cols) break;
        const start = i;
        while (i < cols && heights[i] >= 0.2) i++;
        const end = i - 1;

        ctx.beginPath();
        const { leftX, rightX } = traceRun(heights, start, end);
        ctx.lineTo(rightX, CANVAS_H);
        ctx.lineTo(leftX, CANVAS_H);
        ctx.closePath();
        ctx.fillStyle = fillGrad;
        ctx.fill();

        // порошковая текстура снега + мягкий объёмный перелив света по склонам
        ctx.save();
        ctx.clip();
        if (grain) {
          ctx.globalAlpha = light ? 0.42 : 0.34;
          ctx.fillStyle = grain;
          ctx.fillRect(leftX, topY, rightX - leftX, CANVAS_H - topY);
        }
        ctx.globalAlpha = 1;
        // плавная объёмная тень на подветренных (правых) склонах и мягкий блик на левых
        ctx.save();
        ctx.translate(-4, 5.5);
        ctx.beginPath();
        traceRun(heights, start, end);
        ctx.lineWidth = 11;
        ctx.strokeStyle = light ? 'rgba(110, 134, 192, .16)' : 'rgba(84, 114, 174, .22)';
        ctx.shadowColor = light ? 'rgba(110, 134, 192, .18)' : 'rgba(72, 102, 166, .24)';
        ctx.shadowBlur = 7;
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(2.5, 2.5);
        ctx.beginPath();
        traceRun(heights, start, end);
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = light ? 'rgba(255, 255, 255, .7)' : 'rgba(255, 255, 255, .52)';
        ctx.stroke();
        ctx.restore();
        ctx.restore();

        // светящийся морозный гребень
        ctx.save();
        ctx.beginPath();
        traceRun(heights, start, end);
        ctx.lineWidth = light ? 1.5 : 1.75;
        ctx.strokeStyle = light ? 'rgba(89, 109, 167, .34)' : 'rgba(255, 255, 255, .82)';
        ctx.shadowColor = light ? 'rgba(55, 76, 130, .18)' : 'rgba(155, 200, 255, .42)';
        ctx.shadowBlur = light ? 5 : 9;
        ctx.stroke();
        ctx.restore();
      }

      // искрящиеся звёздочки-кристаллики на поверхности снега
      for (let j = 3; j < cols - 3; j += 9) {
        const h = heights[j];
        if (h < 8) continue;
        const twinkle = Math.sin(phase * 2.1 + j * 1.43);
        if (twinkle < 0.62) continue;
        const a = (twinkle - 0.62) / 0.38 * (light ? 0.65 : 0.85);
        const sx = j * STEP;
        const sy = CANVAS_H - h * (0.28 + ((j * 37) % 10) * 0.055);
        const sz = 2 + (j % 3) * 0.7;
        ctx.strokeStyle = light ? `rgba(98, 128, 205, ${a.toFixed(3)})` : `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(sx - sz, sy); ctx.lineTo(sx + sz, sy);
        ctx.moveTo(sx, sy - sz); ctx.lineTo(sx, sy + sz);
        ctx.stroke();
      }
    }

    // 4. Падающие снежинки переднего плана
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      ctx.fillStyle = light
        ? `rgba(89, 109, 167, ${(f.alpha * 0.55).toFixed(3)})`
        : `rgba(238, 246, 255, ${(f.alpha * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Снежки, брошенные снеговиком
    for (let i = 0; i < snowballs.length; i++) {
      const b = snowballs[i];
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      drawSnowball(0, 0, b.r, b.r * 0.94, light);
      ctx.restore();
    }

    // 6. Снежная пыль и разлетающиеся снежинки при расчистке
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const a = (1 - p.life / p.maxLife) * p.a;
      if (a <= 0.01) continue;
      if (p.kind === 'mist') {
        const mg = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r);
        mg.addColorStop(0, light ? `rgba(170, 190, 232, ${(a * 0.65).toFixed(3)})` : `rgba(235, 245, 255, ${a.toFixed(3)})`);
        mg.addColorStop(1, 'rgba(235, 245, 255, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = light ? `rgba(89, 112, 175, ${(a * 0.72).toFixed(3)})` : `rgba(244, 249, 255, ${a.toFixed(3)})`;
        ctx.fill();
      }
    }

    // 7. Всплывающие эмоции снеговика при нажатии
    if (pops.length) {
      ctx.save();
      ctx.font = '700 13px "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      for (let i = 0; i < pops.length; i++) {
        const p = pops[i];
        const u = p.life / p.maxLife;
        const a = u < 0.18 ? u / 0.18 : 1 - (u - 0.18) / 0.82;
        ctx.globalAlpha = Math.max(0, Math.min(1, a));
        ctx.shadowColor = light ? 'rgba(255, 255, 255, .95)' : 'rgba(9, 9, 15, .85)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = light ? '#334678' : '#f2f6ff';
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.restore();
    }
  }

  function tick(now) {
    raf = 0;
    if (!active || paused) return;
    const dt = lastT ? Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)) : 0.016;
    lastT = now;
    phase += dt;
    accumulate(dt);
    updateSnowman(dt);
    updateParticles(dt);
    draw();
    raf = requestAnimationFrame(tick);
  }

  function onPointerMove(e) {
    const now = performance.now();
    const x = e.clientX, y = e.clientY;
    ptr.clientX = x; ptr.clientY = y; ptr.seen = true;
    if (ptr.ok && now - ptr.t < 240) {
      const dt = Math.max(0.004, (now - ptr.t) / 1000);
      sweep(ptr.x, ptr.y, x, y, (x - ptr.x) / dt, (y - ptr.y) / dt);
    } else {
      sweep(x, y, x, y, 0, -40);
    }
    ptr.x = x; ptr.y = y; ptr.ok = true; ptr.t = now;
  }

  function onPointerDown(e) {
    if (e.target === hitBtn) return;
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.clientX = ptr.x; ptr.clientY = ptr.y;
    ptr.ok = true; ptr.seen = true; ptr.t = performance.now();
    sweep(ptr.x, ptr.y, ptr.x, ptr.y, 0, -90);
  }

  function onPointerLeave() { ptr.ok = false; ptr.seen = false; }

  hitBtn.addEventListener('pointerenter', () => { sm.hovering = true; });
  hitBtn.addEventListener('pointerleave', () => { sm.hovering = false; });
  hitBtn.addEventListener('click', e => { e.stopPropagation(); triggerSnowman(); });

  function setEnabled(on) {
    const want = Boolean(on && ctx && !calm);
    if (want === active) return;
    active = want;
    canvas.hidden = !active;
    hitBtn.hidden = !active;
    if (active) {
      if (!canvas.isConnected) document.body.append(canvas, hitBtn);
      heights = new Float32Array(0);
      particles = []; flakes = []; snowballs = []; pops = [];
      dropCarry = 0; ptr.ok = false;
      sm.intro = 0; sm.act = null; sm.actT = 0; sm.hover = 0; sm.hovering = false;
      resize();
      seedSnowmanMound();
      window.addEventListener('resize', resize, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave, { passive: true });
      lastT = 0;
      if (!paused && !raf) raf = requestAnimationFrame(tick);
    } else {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerleave', onPointerLeave);
      heights = new Float32Array(0); backH = new Float32Array(0);
      particles = []; flakes = []; snowballs = []; pops = [];
      ptr.ok = false; sm.hovering = false;
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function setPaused(p) {
    paused = Boolean(p);
    if (!active) return;
    if (paused) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    } else {
      lastT = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    }
  }

  return { setEnabled, setPaused };
})();

function setAmbient(id) {
  const effect = AMBIENT.find(e => e.id === id) || AMBIENT[0];
  const count = effect.count || 0;
  ambient.dataset.effect = effect.id;
  ambient.hidden = !count;
  ambient.replaceChildren(...Array.from({ length: count }, (_, i) => {
    const particle = document.createElement('span');
    const duration = effect.duration + Math.random() * effect.spread;
    particle.style.setProperty('--x', `${(i + Math.random()) / count * 100}%`);
    particle.style.setProperty('--y', `${Math.random() * 62}%`);
    particle.style.setProperty('--size', Math.random().toFixed(3));
    particle.style.setProperty('--duration', `${duration}s`);
    particle.style.setProperty('--delay', `${-duration * Math.random()}s`);
    return particle;
  }));
  snowDrift.setEnabled(effect.id === 'snow');
}
setAmbient(load('kc_ambient', 'none'));
document.body.prepend(ambient);
document.addEventListener('visibilitychange', () => {
  ambient.classList.toggle('paused', document.hidden);
  snowDrift.setPaused(document.hidden);
});

/* ================= цвет оформления ================= */
// a/a2 — акцент в тёмной теме, la/la2 — в светлой (темнее, чтобы читалось на белом), g — градиент кнопок и полосок
const ACCENTS = [
  ['violet', 'Фиолетовый', null],
  ['emerald', 'Изумруд', { a: '#34d399', a2: '#7ee8c3', g: ['#2fd3a0', '#10b981', '#22d3ee'], rgb: '52, 211, 153', la: '#0e9f6e', la2: '#057a55' }],
  ['ocean', 'Океан', { a: '#3b9cff', a2: '#8cc4ff', g: ['#4f7bff', '#2d8cff', '#22e0e0'], rgb: '59, 156, 255', la: '#1d6fe0', la2: '#1659b8' }],
  ['rose', 'Розовый', { a: '#f472b6', a2: '#f9a8d4', g: ['#c084fc', '#f472b6', '#fb7185'], rgb: '244, 114, 182', la: '#d6338a', la2: '#b0206e' }],
  ['sunset', 'Закат', { a: '#ff6b6b', a2: '#ff9f9f', g: ['#ff8a5b', '#ff4f8b', '#ffb347'], rgb: '255, 107, 107', la: '#e0483f', la2: '#b8302a' }],
  ['gold', 'Золото', { a: '#f5b818', a2: '#ffd66b', g: ['#ffd34d', '#f59e0b', '#fb7f3c'], rgb: '245, 184, 24', la: '#b7791f', la2: '#975a16' }],
  ['crimson', 'Красный', { a: '#ff3d57', a2: '#ff8c9c', g: ['#ff5470', '#e50914', '#ff8a45'], rgb: '255, 61, 87', la: '#d61f3a', la2: '#b0172e' }],
];
const accentGrad = p => p ? `linear-gradient(135deg, ${p.g.join(', ')})` : 'linear-gradient(135deg, #9d7bff, #6f8cff, #4fd8ff)';
function applyAccent(k) {
  const p = (ACCENTS.find(x => x[0] === k) || ACCENTS[0])[2];
  let st = $('#accentStyle');
  if (!st) { st = document.createElement('style'); st.id = 'accentStyle'; document.head.append(st); }
  st.textContent = !p ? '' : `
    :root { --accent: ${p.a}; --accent2: ${p.a2}; --cyan: ${p.g[2]}; --accent-soft: rgba(${p.rgb}, .12); --grad: linear-gradient(115deg, ${p.g[0]} 0%, ${p.g[1]} 50%, ${p.g[2]} 100%); }
    :root[data-theme="light"] { --accent: ${p.la}; --accent2: ${p.la2}; --accent-soft: rgba(${p.rgb}, .12); }
    body::before { background: radial-gradient(800px 500px at 100% 0%, rgba(${p.rgb}, .07), transparent 70%), radial-gradient(900px 600px at 0% 100%, rgba(${p.rgb}, .08), transparent 70%); }
    .tab-ind { box-shadow: 0 0 14px rgba(${p.rgb}, .7); }
    .logo-mark { box-shadow: 0 8px 22px -8px rgba(${p.rgb}, .9), inset 0 1px 0 rgba(255, 255, 255, .3); }`;
}
applyAccent(load('kc_accent', 'violet'));
function accentPanel() {
  const cur = load('kc_accent', 'violet');
  return `<div class="panel span4 accents"><h3>Цвет оформления</h3>
    <div class="acc-list">${ACCENTS.map(([k, n, p]) => `<button class="acc ${k === cur ? 'on' : ''}" data-acc="${k}"><i style="background:${accentGrad(p)}"></i>${n}</button>`).join('')}</div></div>`;
}

/* ================= уведомления ================= */
function toast(text, cls) {
  const t = document.createElement('div');
  t.className = 'toast' + (cls ? ' ' + cls : '');
  t.textContent = text;
  $('#toasts').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, cls === 'ach' ? 4200 : cls === 'warn' ? 6000 : 2200);
}

/* ================= знакомство: плашка и экскурсия ================= */
// экскурсия подсвечивает элемент и рассказывает, что он делает; шаги без своего элемента на экране пропускаются
const TOUR = [
  { sel: '.search', t: 'Поиск', d: 'Ищет по названию, режиссёру, актёрам, стране и году. На компьютере — <b>Ctrl + K</b>.' },
  { sel: '#tabs', t: 'Разделы', d: '<b>Каталог</b> — все фильмы, <b>Мои списки</b> — избранное, «Смотреть позже» и ваши находки, <b>Коллекции</b> — свои подборки, <b>Статистика</b> — графики и достижения.' },
  { sel: '#rouletteBtn', t: 'Что посмотреть?', d: 'Не можете выбрать — крутите рулетку. Она учитывает выбранные жанр, страну и годы.' },
  { sel: '#addBtn, #moreBtn', t: 'Свой фильм', d: 'Нужного фильма нет? Вставьте ссылку на Кинопоиск, IMDb или Википедию — остальное заполнится само.' },
  { sel: '#filters .tb-row, #mBar', t: 'Фильтры', d: 'Категории по <b>вашей</b> оценке, рейтинг IMDb, страна и сортировка.' },
  { sel: '.genres-wrap, #mBar .genres-box', t: 'Жанры и годы', d: 'Лента жанров листается вбок, ползунок сужает годы выхода.' },
  { sel: '#grid .card', t: 'Окно фильма', d: 'Нажмите на постер: оценка по 7 критериям, заметки, где смотреть, отметки просмотров и кнопка <b>«В коллекцию»</b>.' },
  { sel: '#tabs [data-view="coll"]', t: 'Коллекции', d: 'Собирайте подборки: «На Новый год», «Весь Нолан», «С друзьями». Создать коллекцию можно здесь или прямо в окне фильма.' },
  { sel: '#setBtn, #moreBtn', t: 'Настройки', d: 'Тема, цвет оформления, резервная копия оценок и эта экскурсия — здесь. Приятного просмотра!' },
];
const tourEl = $('#tour'), helpTip = $('#helpTip');
let tourI = 0;
const tourTarget = s => $$(s.sel).find(el => el.getClientRects().length && el.getBoundingClientRect().width > 0 && getComputedStyle(el).visibility !== 'hidden') || null;

function startTour() {
  hideHelpTip();
  if (detail.classList.contains('open')) closeDetail();
  [roul, editor, shareM].forEach(x => x.classList.remove('open'));
  if (S.view !== 'all') $('#tabs button[data-view="all"]').click();
  tourEl.innerHTML = '<div class="tour-hole"></div><div class="tour-card" role="dialog" aria-live="polite"></div>';
  tourEl.classList.add('open');
  showTourStep(0);
}
function endTour() {
  tourEl.classList.remove('open');
  keep('kc_tour', 1);
}
function showTourStep(i) {
  tourI = Math.max(0, Math.min(TOUR.length - 1, i));
  const s = TOUR[tourI], el = tourTarget(s), card = $('.tour-card', tourEl), last = tourI === TOUR.length - 1;
  card.innerHTML = `<div class="tc-top"><span class="tc-step">${tourI + 1} из ${TOUR.length}</span>${last ? '' : '<button class="tc-skip">Пропустить</button>'}</div>
    <b>${s.t}</b><p>${s.d}</p>
    <div class="tc-acts">${tourI ? '<button class="btn sm" data-t="-1">Назад</button>' : ''}<button class="btn sm accent" data-t="1">${last ? 'Готово' : 'Далее'}</button></div>`;
  $$('[data-t]', card).forEach(b => b.onclick = () => last && +b.dataset.t > 0 ? endTour() : showTourStep(tourI + +b.dataset.t));
  const skip = $('.tc-skip', card);
  if (skip) skip.onclick = endTour;
  // элемент на странице прокручиваем к середине экрана; шапка и нижняя панель видны всегда
  if (el && !el.closest('.top')) {
    const r = el.getBoundingClientRect();
    if (r.top < 90 || r.bottom > innerHeight - 140) window.scrollTo({ top: scrollY + r.top - innerHeight / 2 + r.height / 2, behavior: 'instant' });
  }
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  requestAnimationFrame(placeTour);
}
function placeTour() {
  if (!tourEl.classList.contains('open')) return;
  const el = tourTarget(TOUR[tourI]), hole = $('.tour-hole', tourEl), card = $('.tour-card', tourEl);
  const vw = document.documentElement.clientWidth, vh = innerHeight, cw = card.offsetWidth, ch = card.offsetHeight;
  if (!el) {
    Object.assign(hole.style, { left: vw / 2 + 'px', top: vh / 2 + 'px', width: 0, height: 0 });
    Object.assign(card.style, { left: (vw - cw) / 2 + 'px', top: (vh - ch) / 2 + 'px' });
    return;
  }
  const r = el.getBoundingClientRect(), pad = 6;
  const L = Math.max(4, r.left - pad), T = Math.max(4, r.top - pad), R = Math.min(vw - 4, r.right + pad), B = Math.min(vh - 4, r.bottom + pad);
  Object.assign(hole.style, { left: L + 'px', top: T + 'px', width: R - L + 'px', height: B - T + 'px' });
  // карточка — под подсветкой, если не помещается — над ней, иначе посередине экрана
  const gap = 14;
  const top = B + gap + ch <= vh - 8 ? B + gap : T - gap - ch >= 8 ? T - gap - ch : Math.max(8, (vh - ch) / 2);
  const left = Math.min(Math.max(12, (L + R) / 2 - cw / 2), vw - cw - 12);
  Object.assign(card.style, { left: left + 'px', top: top + 'px' });
}

// плашка при первом запуске: стоит под кнопкой «?», чтобы было видно, где потом искать экскурсию
function showHelpTip() {
  helpTip.innerHTML = `<button class="ht-x" title="Скрыть">✕</button>
    <b>👋 Впервые в Kinora?</b><span>Покажу за минуту, где что находится.</span>
    <div class="ht-acts"><button class="btn sm accent" data-h="go">Показать</button><button class="btn sm" data-h="no">Не сейчас</button></div>`;
  $('[data-h="go"]', helpTip).onclick = startTour;
  $('[data-h="no"]', helpTip).onclick = $('.ht-x', helpTip).onclick = () => { hideHelpTip(); toast(phoneMQ.matches ? 'Экскурсия — в «Ещё» → «Настройки»' : 'Экскурсия — в настройках (⚙ вверху)'); };
  helpTip.classList.add('open');
  placeHelpTip();
}
function hideHelpTip() {
  helpTip.classList.remove('open');
  $('#setBtn').classList.remove('new'); $('#moreBtn').classList.remove('new');
  keep('kc_tour', 1);
}
function placeHelpTip() {
  if (!helpTip.classList.contains('open')) return;
  const b = (phoneMQ.matches ? $('#moreBtn') : $('#setBtn')).getBoundingClientRect(), vw = document.documentElement.clientWidth, w = helpTip.offsetWidth;
  const left = Math.min(Math.max(12, b.left + b.width / 2 - w / 2), vw - w - 12);
  Object.assign(helpTip.style, { top: b.bottom + 12 + 'px', left: left + 'px' });
  helpTip.style.setProperty('--ax', b.left + b.width / 2 - left + 'px');
}
// человек занялся другим — плашка уходит, не мешая; точка на «?» остаётся, а при следующем запуске плашка появится снова
document.addEventListener('click', e => {
  if (helpTip.classList.contains('open') && !e.target.closest('#helpTip, #setBtn')) helpTip.classList.remove('open');
}, true);
window.addEventListener('resize', () => { placeTour(); placeHelpTip(); });
window.addEventListener('scroll', placeTour, { passive: true });

/* ================= телефон: кнопка «Назад» и свайпы ================= */
// каждое открытое окно — шаг в истории браузера: «Назад» на Android закрывает окно, а не всё приложение
function setupBackButton() {
  const closers = new Map([
    [trailerM, () => closeTrailer()],
    [detail, () => closeDetail()], [profileM, () => closeProfile()],
    [roul, () => closeRoulette()], [gamesM, () => closeGames()],
    [editor, () => editor.classList.remove('open')], [shareM, () => shareM.classList.remove('open')],
    [tourEl, () => endTour()], [$('#settings'), () => closeSettings()],
    [$('#yearM'), () => closeYear()],
    // «Назад» на телефоне закрывает и открытое меню фильтра
    ...$$('.dd').map(d => [d, () => d.classList.remove('open')]),
    [$('#filters'), () => $('#filters').classList.remove('open')],
    [$('#moreSheet'), () => $('#moreSheet').classList.remove('open')],
  ]);
  const stack = [];
  // на все открытые окна в истории одна запись: если в одном такте закрыть окно и открыть другое
  // («Открыть фильм» в рулетке), отложенный history.back() не путается с pushState и не уводит со страницы
  let held = false, fromPop = false;
  const sync = () => {
    if (stack.length && !held) { history.pushState({ kinora: 1 }, ''); held = true; }
    else if (!stack.length && held && !fromPop) { held = false; history.back(); }
    if (window.KinoraTG) KinoraTG.back(stack.length > 0);
  };
  const mo = new MutationObserver(recs => {
    recs.forEach(r => {
      const el = r.target, open = el.classList.contains('open'), i = stack.lastIndexOf(el);
      if (open && i < 0) stack.push(el);
      else if (!open && i >= 0) stack.splice(i, 1);
    });
    sync();
  });
  closers.forEach((_, el) => mo.observe(el, { attributes: true, attributeFilter: ['class'] }));
  window.addEventListener('popstate', () => {
    // запись уже снята своим history.back() — это не нажатие «Назад»
    if (!held) return;
    held = false;
    const el = stack[stack.length - 1];
    if (!el) return;
    fromPop = true;
    closers.get(el)();
    // остались открытые окна или окно отказалось закрываться (рулетка ещё крутится) — возвращаем запись
    setTimeout(() => { fromPop = false; sync(); }, 0);
  });
}

// в окне фильма свайп влево/вправо листает фильмы
function setupSwipe() {
  let x0 = 0, y0 = 0, ok = false;
  detail.addEventListener('touchstart', e => {
    const t = e.touches[0];
    x0 = t.clientX; y0 = t.clientY;
    ok = e.touches.length === 1 && !e.target.closest('.pips, textarea, input, label, .qi, .switch, button');
  }, { passive: true });
  detail.addEventListener('touchend', e => {
    if (!ok) return;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) > 80 && Math.abs(dy) < Math.abs(dx) * .5) step(dx < 0 ? 1 : -1);
  }, { passive: true });
}

/* ================= запуск ================= */
async function init() {
  // в Telegram сначала забираем оценки из облака Telegram (tg.js), потом перечитываем то, что прочитано до этого
  if (window.KinoraTG) {
    await KinoraTG.ready;
    achSeen = load('kc_ach', null);
    recHidden.clear(); load('kc_rec_hide', []).forEach(x => recHidden.add(x));
    Object.assign(gstat, load('kc_games', {}));
    tourHist = load('kc_tourn', []);
    document.documentElement.dataset.theme = load('kc_theme', document.documentElement.dataset.theme);
  }
  const get = async (u, d) => {
    try { const r = await fetch(u, { cache: 'no-store' }); return r.ok ? await r.json() : d; } catch { return d; }
  };
  const base = await get('../data/movies.json', []);
  // адрес сервера обновлений — оттуда подгружаются постеры, которых нет на устройстве
  const upd = await get('../data/update.json', null);
  remoteBase = upd && upd.base ? upd.base.replace(/\/?$/, '/') : null;
  mirrorBase = (upd && upd.mirror ? upd.mirror : 'https://kinora.185-70-184-64.sslip.io/').replace(/\/?$/, '/');
  let custom = host ? await get('../data/my_movies.json', []) : load('kc_custom', []);
  S.ratings = host ? await get('../data/ratings.json', {}) : load('kc_ratings', {});
  const fileColls = host ? await get('../data/collections.json', null) : null;
  S.colls = (Array.isArray(fileColls) ? fileColls : load('kc_colls', []))
    .filter(c => c && c.id && Array.isArray(c.ids)).map(c => ({ desc: '', ...c, name: String(c.name || 'Коллекция') }));
  // хранилище постеров иногда недоступно (инкогнито, урезанный браузер) — не ждём его дольше 2 секунд
  if (!host) {
    try {
      const saved = await Promise.race([posterDB.all(), new Promise(r => setTimeout(() => r([]), 2000))]);
      for (const [k, v] of saved) localPosters[k] = v;
    } catch { }
  }
  // свои фильмы с устройства — ничего не выбрасываем (иначе пропало бы при следующем сохранении),
  // только числа приводим к числам и списки к спискам; строгая проверка — лишь при загрузке чужого файла
  custom = (Array.isArray(custom) ? custom : []).map(fixOwnMovie).filter(Boolean);
  custom.forEach(m => m.custom = true);
  S.movies = [...base, ...custom].filter(m => m && m.id).map(m => ({
    ...m, title: m.title || m.orig || m.id, genres: m.genres || [], actors: m.actors || [],
  }));
  reconcileCustom(true);
  S.sort = load('kc_sort', 'title');
  if (!SORTS.some(s => s[0] === S.sort) || S.sort === 'mood') S.sort = 'title';

  // демо-оценки для проверки вида в обычном браузере (в приложении не используются)
  if (!host && !window.KinoraTG && location.hash.includes('demo')) {
    S.movies.filter(m => !isSeries(m)).slice(0, 40).forEach((m, i) => {
      const v = [10, 9, 8, 7, 9, 6, 5, 4, 8, 3, 2, 9, 7, 6][i % 14];
      // даты просмотров по месяцам года — для итогов года и графиков
      const at = new Date(2026, i % 10, 1 + (i * 7) % 27, 21).toISOString();
      S.ratings[m.id] = { scores: Object.fromEntries(CRIT.map((c, k) => [c, Math.max(1, Math.min(10, v + ((k % 3) - 1)))])), manual: 0, comment: '', favorite: i % 4 === 0, updated: at, ratedAt: at };
    });
  }

  // на телефоне постеры в 2 или 3 ряда — кнопка-сетка у заголовка раздела
  document.body.classList.toggle('cols3', load('kc_cols', 2) === 3);
  $('#densBtn').onclick = () => {
    const three = document.body.classList.toggle('cols3');
    keep('kc_cols', three ? 3 : 2);
    toast(three ? 'Три постера в ряд' : 'Два постера в ряд');
  };

  if (!achSeen) { achSeen = achDone(); keep('kc_ach', achSeen); }
  buildPills(); buildGenres(); buildCountry(); buildSort(); buildImdb(); buildYears();
  renderMoods();
  render();
  moveTabInd();
  // панель вкладок меняет размер (поворот экрана, компактный режим в Telegram) — капля следует за кнопкой без задержки
  if (window.ResizeObserver) new ResizeObserver(() => {
    const ind = $('.tab-ind');
    ind.style.transition = 'none'; moveTabInd(); ind.classList.remove('stretch'); void ind.offsetWidth; ind.style.transition = '';
  }).observe($('#tabs'));
  pickHero();
  showHero(0);
  const hero = $('#hero');
  (() => {
    let hx0 = 0, hy0 = 0, hOk = false;
    hero.addEventListener('touchstart', e => {
      const t = e.touches[0];
      hx0 = t.clientX; hy0 = t.clientY;
      hOk = e.touches.length === 1 && !e.target.closest('button, a');
    }, { passive: true });
    hero.addEventListener('touchend', e => {
      if (!hOk) return;
      const t = e.changedTouches[0], dx = t.clientX - hx0, dy = t.clientY - hy0;
      if (Math.abs(dx) > 55 && Math.abs(dy) < Math.abs(dx) * .6) showHero(heroIdx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  })();
  const top = $('.top');
  // параллакс баннера: фон и текст уходят вверх с разной скоростью
  let scrollTick = false, lastSy = -1;
  window.addEventListener('scroll', () => {
    fillGrid();
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      scrollTick = false;
      const y = window.scrollY, sy = Math.min(y, 700);
      top.classList.toggle('scrolled', y > (S.view === 'all' && !S.q ? 30 : 4));
      // параллакс пересчитываем, только пока баннер виден и значение меняется
      if (!calm && sy !== lastSy) { lastSy = sy; hero.style.setProperty('--sy', sy); }
    });
  }, { passive: true });

  $$('#tabs button').forEach(b => b.onclick = () => {
    if (b.dataset.view === 'games') { if (!gamesM.classList.contains('open')) openGames(); return; }
    // игры открыты поверх каталога, а нажата другая вкладка — закрываем игры и переходим
    if (gamesM.classList.contains('open')) closeGames();
    closeProfile();
    document.documentElement.classList.remove('nav-compact', 'tg-compact');
    $$('#tabs button').forEach(x => x.classList.toggle('on', x === b));
    moveTabInd();
    S.view = b.dataset.view === 'lists' ? (isListView(listSub) ? listSub : 'fav') : b.dataset.view;
    // вкладка «Коллекции» всегда открывает их список
    if (S.view === 'coll') S.coll = null;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  const q = $('#q'), qClear = $('#qClear');
  const applySearch = (scrollTop = false) => {
    const val = q.value.trim();
    if (qClear) qClear.classList.toggle('hidden', !q.value);
    const nextQ = norm(val);
    const changed = nextQ !== S.q;
    S.q = nextQ;
    S.qWords = nextQ ? nextQ.split(' ') : [];
    S.qCompact = nextQ.replace(/ /g, '');
    if (nextQ && (S.view === 'stats' || S.view === 'rating' || (S.view === 'coll' && !curColl()))) {
      $('#tabs button[data-view="all"]').click();
    } else if (changed) {
      render();
    }
    if ((scrollTop || (nextQ && touchUI)) && window.scrollY > 30) window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const debSearch = debounce(() => applySearch(false), 140);
  q.addEventListener('input', () => {
    if (qClear) qClear.classList.toggle('hidden', !q.value);
    debSearch();
  });
  q.addEventListener('compositionend', () => applySearch(false));
  q.addEventListener('search', () => applySearch(true));
  q.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); applySearch(true); if (touchUI) q.blur(); }
  });
  if (qClear) qClear.onclick = () => { q.value = ''; applySearch(false); if (!touchUI) q.focus(); else q.blur(); };

  // нижняя панель: при прокрутке вниз сжимается, при прокрутке вверх — раскрывается (APK, сайт, Telegram)
  let navLastY = window.scrollY;
  const rootEl = document.documentElement;
  window.addEventListener('scroll', () => {
    const y = window.scrollY, dy = y - navLastY;
    if (Math.abs(dy) < 8) return;
    navLastY = y;
    const want = dy > 0 && y > 140;
    if (rootEl.classList.contains('nav-compact') !== want) {
      rootEl.classList.toggle('nav-compact', want);
      rootEl.classList.toggle('tg-compact', want);
    }
  }, { passive: true });

  // при открытой клавиатуре на телефоне/APK скрываем нижнюю панель, чтобы она не закрывала поиск
  let maxVh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  const syncKbd = () => {
    if (window.innerWidth > 1000) { rootEl.classList.remove('kbd-open'); return; }
    const ae = document.activeElement;
    const textFocus = !!(ae && ((ae.tagName === 'INPUT' && ae.type !== 'range' && ae.type !== 'checkbox' && ae.type !== 'radio') || ae.tagName === 'TEXTAREA'));
    const vv = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (vv > maxVh) maxVh = vv;
    rootEl.classList.toggle('kbd-open', textFocus || (maxVh - vv > 150));
  };
  document.addEventListener('focusin', syncKbd);
  document.addEventListener('focusout', () => setTimeout(syncKbd, 60));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', syncKbd);
  window.addEventListener('resize', syncKbd);
  $('#addBtn').onclick = () => openEditor(null);
  // кнопка «Наверх»: только когда страница пролистана далеко и вы листаете обратно вверх —
  // пока читаете вниз, она спрятана и не закрывает оценки и кнопки у правого края
  const up = $('#upBtn');
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY, dy = y - lastY;
    if (Math.abs(dy) < 6) return;
    up.classList.toggle('on', y > 1600 && dy < 0);
    lastY = y;
  }, { passive: true });
  up.onclick = () => window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  $('#rouletteBtn').onclick = openRoulette;
  $('#gamesBtn').onclick = () => openGames();
  $('#setBtn').onclick = () => openSettings();
  $('#themeBtn').onclick = e => setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light', e);
  rowNav($('#moodsRow')); rowNav($('#recsRow'));
  // колесо мыши прокручивает ленту жанров по горизонтали
  for (const gl of [$('#genres')]) gl.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || gl.scrollWidth <= gl.clientWidth) return;
    e.preventDefault(); gl.scrollLeft += e.deltaY;
  }, { passive: false });
  window.addEventListener('resize', moveTabInd);

  document.addEventListener('keydown', e => {
    if (tourEl.classList.contains('open')) {
      if (e.key === 'Escape') endTour();
      else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); tourI === TOUR.length - 1 ? endTour() : showTourStep(tourI + 1); }
      else if (e.key === 'ArrowLeft') showTourStep(tourI - 1);
      return;
    }
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.ctrlKey && e.key.toLowerCase() === 'k') || (e.ctrlKey && e.code === 'KeyK') || (e.key === '/' && !typing)) {
      e.preventDefault(); q.focus(); q.select(); return;
    }
    if (e.key === 'Escape') {
      if (trailerM && trailerM.classList.contains('open')) closeTrailer();
      else if (shareM.classList.contains('open')) shareM.classList.remove('open');
      else if (editor.classList.contains('open')) editor.classList.remove('open');
      else if (roul.classList.contains('open')) closeRoulette();
      else if (detail.classList.contains('open')) closeDetail();
      else if (profileM && profileM.classList.contains('open')) closeProfile();
      else if (typing) document.activeElement.blur();
      return;
    }
    if (detail.classList.contains('open') && !(trailerM && trailerM.classList.contains('open')) && !editor.classList.contains('open') && !shareM.classList.contains('open') && !typing) {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    }
  });

  // в узкой шапке длинная подсказка обрезается
  if (matchMedia('(max-width: 400px)').matches) q.placeholder = 'Поиск фильма';
  else if (matchMedia('(max-width: 640px)').matches) q.placeholder = 'Фильм, актёр, год…';
  if (!host) { setupBackButton(); setupSwipe(); }
  // установка на главный экран и работа без интернета (только на сайте, не в Windows-приложении)
  if (!host && !droid && 'serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });

  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('view')) {
    const v = h.get('view');
    if (isListView(v)) listSub = v;
    const b = $(`#tabs button[data-view="${isListView(v) ? 'lists' : v}"]`); if (b) b.click();
  }
  if (h.get('coll') && S.colls.some(c => c.id === h.get('coll'))) { S.coll = h.get('coll'); render(); }
  if (h.get('open')) openDetail(S.movies.find(m => m.id === h.get('open')));
  if (h.get('games')) openGames(h.get('games'));
  if (h.get('year')) { openYear(h.get('year'), +h.get('slide') || 0); if (h.get('hold')) ysPause(true); }

  // первый запуск: плашка с предложением экскурсии; потом её можно вызвать кнопкой «?»
  if (!load('kc_tour', 0)) { $('#setBtn').classList.add('new'); $('#moreBtn').classList.add('new'); setTimeout(showHelpTip, 1400); }
  snapshot();
  setTimeout(backupCheck, 5000);
  // вход через Telegram: синхронизация оценок (sync.js); в Telegram — ссылки из бота, файл от бота и т. п. (tg.js)
  if (window.KinoraSync) KinoraSync.start();
  if (window.KinoraTG) KinoraTG.started();

  // фоновая индексация поиска порциями, чтобы первый ввод на слабых телефонах не тормозил
  let idx = 0;
  const stepIdx = () => {
    const end = Math.min(idx + 350, S.movies.length);
    for (; idx < end; idx++) prepSearch(S.movies[idx]);
    if (idx < S.movies.length) setTimeout(stepIdx, 30);
  };
  setTimeout(stepIdx, 300);

  // автоматическая проверка новой версии (для открытого окна Windows, сайта и PWA)
  const manUrl = host ? '../data/manifest.json' : '../manifest.json';
  let loadedVer = 0, lastManChk = 0;
  const readManifestVer = async () => {
    try {
      const r = await fetch(manUrl + '?t=' + Date.now(), { cache: 'no-store' });
      const j = r.ok ? await r.json() : null;
      return j && j.version ? Number(j.version) : 0;
    } catch { return 0; }
  };
  readManifestVer().then(v => { loadedVer = v; });
  const watchManifest = () => {
    if (!loadedVer || Date.now() - lastManChk < 30000) return;
    lastManChk = Date.now();
    readManifestVer().then(v => { if (v > loadedVer) kinoraUpdate(v); });
  };
  setInterval(watchManifest, 120000);
  window.addEventListener('focus', watchManifest);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') watchManifest(); });
}

init();
