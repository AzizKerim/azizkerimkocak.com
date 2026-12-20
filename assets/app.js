{
const S = window.SITE, D = window.I18N;
const view = document.getElementById('view');
let lang = 'en', filter = 'all';
try { const l = localStorage.getItem('lang'); if (D[l]) lang = l; } catch (e) {}

const t = k => (D[lang] && D[lang][k]) ?? D.en[k] ?? k;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ext = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;
const tags = a => a && a.length ? `<ul class="tags">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const note = () => t('note') ? `<p class="note">${esc(t('note'))}</p>` : '';
const yrange = e => `${esc(e.from)} <span aria-hidden="true">→</span><span class="sr"> to </span> ${e.to === 'Present' ? esc(t('exp.present')) : esc(e.to)}`;

/* blocks used by project and writing pages */
function blocks(list) {
  return list.map(b => {
    const [k, a, c, d, e] = b;
    if (k === 'p') return `<p>${esc(a)}</p>`;
    if (k === 'h') return `<h2>${esc(a)}</h2>`;
    if (k === 'quote') return `<blockquote>${esc(a)}</blockquote>`;
    if (k === 'ul') return `<ul class="list">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    if (k === 'gallery') return `<div class="gal${c === 'phone' ? ' gal-phone' : ''}" style="--n:${a.length}">${a.map(([src, cap]) => `<figure><img src="${esc(src)}" alt="${esc(cap || '')}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`).join('')}</div>`;
    if (k === 'clip') return `<figure class="fig"><video src="${esc(a)}" poster="${esc(c)}" autoplay muted loop playsinline preload="metadata"></video>${d ? `<figcaption>${esc(d)}</figcaption>` : ''}</figure>`;
    if (k === 'clips') return `<div class="gal" style="--n:${a.length}">${a.map(([src, po, cap]) => `<figure><video src="${esc(src)}" poster="${esc(po)}" autoplay muted loop playsinline preload="metadata"></video>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`).join('')}</div>`;
    if (k === 'videos') return `<div class="vids">${a.map(([src, po, t]) => `<figure><video src="${esc(src)}" poster="${esc(po)}" controls preload="none" playsinline></video><figcaption>${esc(t)}</figcaption></figure>`).join('')}</div>`;
    if (k === 'audio') return `<figure class="fig aud"><audio src="${esc(a)}" controls preload="none"></audio>${c ? `<figcaption>${esc(c)}</figcaption>` : ''}</figure>`;
    if (k === 'img') return `<figure class="fig${d === 'phone' ? ' phone' : d === 'native' ? ' native' : ''}"><img src="${esc(a)}" alt="${esc(c || '')}" loading="lazy">${c ? `<figcaption>${esc(c)}</figcaption>` : ''}</figure>`;
    if (k === 'video') return `<figure class="fig"><video src="${esc(a)}" poster="${esc(c)}" controls preload="none" playsinline></video></figure>`;
    if (k === 'link') return `<p><a class="more" href="${esc(c)}">${esc(a)}</a></p>`;
    if (k === 'links') return `<p class="linkrow">${a.map(([l, h]) => ext(h, l)).join('')}</p>`;
    if (k === 'table') return `<div class="scroll"><table class="${a.length > 2 ? '' : 'two'}"><thead><tr>${a.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${c.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${d ? `<p class="cap">${esc(d)}</p>` : ''}`;
    return '';
  }).join('');
}

function card(p) {
  const img = p.cover
    ? `<img src="${esc(p.cover)}" alt="" loading="lazy" class="${p.coverFit === 'contain' ? 'contain' : ''}${p.pixel ? ' pixel' : ''}">`
    : `<span class="ini" aria-hidden="true">${esc(p.initials || p.title[0])}</span>`;
  return `<a class="card" href="#p-${p.slug}">
    <span class="thumb">${img}</span>
    <span class="cbody"><span class="cmeta">${esc(p.year)}, ${esc(p.genre)}</span>
    <strong>${esc(p.title)}</strong><span class="cblurb">${esc(p.blurb)}</span></span></a>`;
}

const IC = {
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'
};

const SI = {
  nodes: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.5 6h7M7.3 8.2l3.5 7.6M16.7 8.2l-3.5 7.6"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
  puzzle: '<path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4h2a2 2 0 1 0 0-4H6V6h4z"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  quest: '<path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7"/><path d="M7 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2"/><path d="M12 7v6M12 16.5v.5"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  doc: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  loop: '<path d="M20 11a8 8 0 0 0-14-4.5L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14 4.5L20 15"/><path d="M20 20v-5h-5"/>',
  flow: '<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="4" width="6" height="5" rx="1"/><rect x="9" y="15" width="6" height="5" rx="1"/><path d="M9 6.5h6M6 9v3h12V9M12 12v3"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  split: '<path d="M12 21V12M12 12L6 6M12 12l6-6"/><path d="M4 9V4h5M20 9V4h-5"/>',
  scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21L8 9l4-6 4 6z"/>',
  event: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M12 13l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 15.3l2-.3z"/>',
  store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v11H4z"/><circle cx="12" cy="14" r="2.5"/><path d="M14 16l2 2"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12L4 7.5M12 12v9"/>',
  gamepad: '<path d="M7 7h10a5 5 0 0 1 4.8 6.4l-1 3.2a2.5 2.5 0 0 1-4.3.8L14.5 15h-5l-2 2.4a2.5 2.5 0 0 1-4.3-.8l-1-3.2A5 5 0 0 1 7 7z"/><path d="M8 10v3M6.5 11.5h3M15.5 11h.01M17.5 13h.01"/>',
  pen: '<path d="M12 19l7-7 3 3-7 7z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18z"/><path d="M2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
  sticky: '<path d="M4 4h16v10l-6 6H4z"/><path d="M14 20v-6h6"/>',
  page: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8v8M8 8l8 8M16 8v8"/>',
  book: '<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
  kanban: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v7M12 7v4M16 7v9"/>',
  lines: '<path d="M4 7h16M4 12h10M4 17h13"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
  board: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="6" y="6" width="5" height="10" rx="1"/><rect x="13" y="6" width="5" height="6" rx="1"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  flame: '<path d="M12 21c4 0 7-2.8 7-6.7 0-3.6-2.6-5.5-4-8.3-.6 2-1.8 3-3 3.5C12 7 11 5 9 3c-.2 3.8-4 6.3-4 11.3C5 18.2 8 21 12 21z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  wave: '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0"/>'
};
const HI = {
  works: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 20h10M9 9l2 2-2 2M13 13h3"/>',
  ai: '<path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><rect x="6" y="6" width="12" height="12" rx="3"/><path d="M10 10h4v4h-4z"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  skills: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  langs: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  outside: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'
};
const hico = k => `<span class="hico"><svg viewBox="0 0 24 24" aria-hidden="true">${HI[k]}</svg></span>`;
const FLAG = {
  English: '<svg viewBox="0 0 60 40"><rect width="60" height="40" fill="#012169"/><path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="12"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="7"/></svg>',
  Turkish: document.querySelector('.langs [data-lang=tr] svg').outerHTML,
  French: '<svg viewBox="0 0 30 20"><rect width="10" height="20" fill="#002395"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ed2939"/></svg>'
};

function marquee(items, speed) {
  const row = items.map(([l, k]) => `<li><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${SI[k] || ''}</svg></span><span class="lbl">${esc(l)}</span></li>`).join('');
  return `<div class="marquee" style="--dur:${speed}s"><ul class="track">${row}</ul><ul class="track dup" aria-hidden="true">${row}</ul></div>`;
}

function tiles(items) {
  return `<ul class="tiles">${items.map(([l, k]) => `<li><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${SI[k] || ''}</svg></span><span class="lbl">${esc(l)}</span></li>`).join('')}</ul>`;
}

function feature(p) {
  return `<a class="feat" href="#p-${p.slug}">
    <span class="feat-img"><img src="${esc(p.wide || p.cover)}" alt=""></span>
    <span class="feat-body">
      <span class="cmeta">${esc(p.year)}, ${esc(p.studio || p.genre)}</span>
      <strong>${esc(p.headline || p.title)}</strong>
      ${p.metric ? `<span class="metric"><b>${esc(p.metric[0])}</b> ${esc(p.metric[1])}</span>` : ''}
      <span class="cblurb">${esc(p.blurb)}</span>
      ${tags(p.tags.slice(0, 4))}
    </span></a>`;
}

function contact(extra) {
  return `<div class="cta${extra ? ' ' + extra : ''}">
    <button type="button" class="btn main" data-reveal="mail">${IC.mail}<span>${esc(t('btn.email'))}</span></button>
    <button type="button" class="btn" data-reveal="phone">${IC.phone}<span>${esc(t('btn.phone'))}</span></button>
    <a class="btn" href="${esc(S.linkedin)}" target="_blank" rel="noopener">${IC.linkedin}<span>${esc(t('btn.linkedin'))}</span></a>
    <a class="btn" href="${esc(S.resume)}" target="_blank" rel="noopener">${IC.doc}<span>${esc(t('btn.resume'))}</span></a>
  </div>`;
}

const pages = {
  about() {
    const feat = S.projects.filter(p => p.featured).sort((x, y) => x.featured - y.featured);
    const hl = (h, i) => D[lang]['hl.' + i] || h.text;
    return `<section class="hero"><div class="hero-in">
        <div class="hero-text">
          <p class="who"><img class="face" src="assets/img/profile.webp" alt="" width="96" height="96"><span><b>${esc(S.name)}</b><span class="loc">${IC.pin}${esc(t('about.loc'))}</span></span></p>
          <h1 class="title motto">${t('about.sign')}</h1>
          <p class="role">${esc(t('about.role'))}</p>
          <p class="lede">${esc(t('about.lede'))}</p>
          ${contact()}
        </div>
        <div class="mosaic">
          ${S.mosaic.map(([src, name, year, link], i) => `<a class="m m${i}" href="#${link}"><img src="${esc(src)}" alt=""><span class="mtag">${esc(name)} <i>${esc(year)}</i></span></a>`).join('')}
        </div>
      </div></section>
      <section class="proof"><ol class="ledger wrap-w">${S.highlights.map((h, i) => `<li>
          <span class="big">${esc(h.big)}</span>
          <span class="what">${h.link ? `<a href="#${h.link}">${esc(hl(h, i))}</a>` : esc(hl(h, i))}</span></li>`).join('')}</ol></section>
      <div class="wrap-w">
      <section class="sec"><h2 class="h2">${hico('works')}${esc(t('about.selected'))}</h2>
        <div class="feats">${feat.map(feature).join('')}</div>
        <p class="after"><a class="more" href="#projects">${esc(t('about.all'))}</a></p>
      </section>
      <section class="sec"><h2 class="h2">${hico('ai')}${esc(t('ai.title'))}</h2><div class="ai">
        <div><p class="lede">${esc(t('ai.lede'))}</p></div>
        <ul class="ai-list">${[1, 2, 3].map(i => `<li><strong>${esc(t('ai.h' + i))}</strong><span>${esc(t('ai.p' + i))}</span></li>`).join('')}</ul>
      </div></section>
      <section class="sec story">
        <h2 class="h2">${hico('me')}${esc(t('about.me'))}</h2>
        <div class="story-body"><p>${esc(t('about.p2'))}</p><p>${esc(t('about.p3'))}</p></div>
      </section>
      <section class="sec"><h2 class="h2">${hico('skills')}${esc(t('about.skills'))}</h2>${tiles(S.skills)}</section>
      <section class="sec"><h2 class="h2 with-note"><span class="hh">${hico('tools')}${esc(t('about.tools'))}</span><span class="quiet">${esc(t('about.quick'))}</span></h2>${tiles(S.tools)}</section>
      <section class="sec two-col">
        <div><h2 class="h2">${hico('langs')}${esc(t('about.langs'))}</h2><ul class="plain langlist">${S.languages.map(([l, v]) => `<li><span class="flag" aria-hidden="true">${FLAG[l] || ''}</span><span><strong>${esc(t('lang.' + l))}</strong>, ${esc(t('lv.' + v))}</span></li>`).join('')}</ul></div>
        <div><h2 class="h2">${hico('outside')}${esc(t('about.outside'))}</h2><p>${esc(t('about.outsideText'))}</p></div>
      </section>
      </div>`;
  },

  experience() {
    return `<div class="wrap">
      <h1 class="title">${esc(t('exp.title'))}</h1>
      <p class="lede">${esc(t('exp.lede'))}</p>${note()}
      <ol class="path">${S.experience.map(e => `<li class="job">
        <h2>${esc(e.company)}</h2>
        <p class="when">${yrange(e)}</p>
        <p class="jrole"><strong>${esc(e.role)}</strong>, ${esc(e.type)}. ${esc(e.where)}.</p>
        <p>${esc(e.summary)}</p>
        <p class="lbl">${esc(t('exp.achievements'))}</p>
        <ul class="list">${e.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        ${tags(e.tags)}
        ${e.project ? `<p class="after"><a class="more" href="#${e.project}">${esc(t('exp.project'))}</a></p>` : ''}
      </li>`).join('')}</ol>
    </div>`;
  },

  projects() {
    const list = S.projects.filter(p => filter === 'all' || p.kind.includes(filter));
    return `<div class="wrap-w">
      <h1 class="title">${esc(t('proj.title'))}</h1>
      <p class="lede">${esc(t('proj.lede'))}</p>
      <div class="chips" role="group" aria-label="Filter projects">${S.filters.map(f =>
        `<button type="button" data-f="${f.id}" aria-pressed="${f.id === filter}">${esc(t('f.' + f.id))}</button>`).join('')}</div>
      ${filter === 'all' ? `<div class="feats">${list.filter(p => p.featured).sort((x, y) => x.featured - y.featured).map(feature).join('')}</div><div class="grid">${list.filter(p => !p.featured).map(card).join('')}</div>`
        : `<div class="grid">${list.map(card).join('')}</div>`}
    </div>`;
  },

  writing() {
    return `<div class="wrap">
      <h1 class="title">${esc(t('w.title'))}</h1>
      <p class="lede">${esc(t('w.lede'))}</p>${note()}
      <ul class="wlist">${S.writing.map(w => `<li><a href="#w-${w.slug}">
        ${w.cover ? `<span class="wthumb"><img src="${esc(w.cover)}" alt="" loading="lazy"></span>` : ''}
        <span class="cbody"><span class="cmeta">${esc(w.kind)}, ${esc(w.year)}</span>
        <strong>${esc(w.title)}</strong><span class="cblurb">${esc(w.blurb)}</span></span></a></li>`).join('')}</ul>
    </div>`;
  },

  project(slug) {
    const p = S.projects.find(x => x.slug === slug);
    if (!p) return null;
    const meta = [[t('proj.role'), p.role], [t('proj.studio'), p.studio], [t('proj.year'), p.year], [t('proj.genre'), p.genre]].filter(m => m[1]);
    return `<article class="wrap doc">
      <p class="crumb"><a href="#projects">← ${esc(t('proj.back'))}</a></p>
      <h1 class="title">${esc(p.title)}</h1>
      <p class="lede">${esc(p.blurb)}</p>
      <dl class="meta">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${p.links ? `<p class="linkrow">${p.links.map(([l, h]) => ext(h, l)).join('')}</p>` : ''}
      ${p.cover && !p.body.some(b => b[1] === p.cover) && p.body[0][0] !== 'video' ? `<figure class="fig lead${p.coverFit === 'contain' ? ' small' : ''}"><img src="${esc(p.cover)}" alt="" class="${p.pixel ? 'pixel' : ''}"></figure>` : ''}
      ${p.stats ? `<ol class="ledger mini">${p.stats.map(([b, w]) => `<li><span class="big">${esc(b)}</span><span class="what">${esc(w)}</span></li>`).join('')}</ol>` : ''}
      ${note()}
      <div class="prose">${blocks(p.body)}</div>
      ${tags(p.tags)}
      ${nextLinks(S.projects, p, 'p-')}
    </article>`;
  },

  write(slug) {
    const w = S.writing.find(x => x.slug === slug);
    if (!w) return null;
    return `<article class="wrap doc">
      <p class="crumb"><a href="#writing">← ${esc(t('w.back'))}</a></p>
      <p class="cmeta">${esc(w.kind)}, ${esc(w.year)}</p>
      <h1 class="title">${esc(w.title)}</h1>
      <p class="lede">${esc(w.sub)}</p>${note()}
      <div class="prose">${blocks(w.body)}</div>
      ${nextLinks(S.writing, w, 'w-')}
    </article>`;
  }
};

function nextLinks(arr, cur, pre) {
  const i = arr.indexOf(cur), n = arr[(i + 1) % arr.length];
  return `<nav class="next" aria-label="Next"><a href="#${pre}${n.slug}"><span class="cmeta">Next</span><strong>${esc(n.title)}</strong></a></nav>`;
}

function render() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'about';
  let html = null, nav = h;
  if (h.startsWith('p-')) { html = pages.project(h.slice(2)); nav = 'projects'; }
  else if (h.startsWith('w-')) { html = pages.write(h.slice(2)); nav = 'writing'; }
  else if (pages[h] && !['project', 'write'].includes(h)) html = pages[h]();
  if (html === null) { html = pages.about(); nav = 'about'; }
  view.innerHTML = html;
  const fc = document.getElementById('foot-cta'); if (fc) fc.innerHTML = contact('foot-btns');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) view.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  document.querySelectorAll('.nav [data-route]').forEach(a => {
    if (a.dataset.route === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const h1 = view.querySelector('h1');
  document.title = h === 'about' || !h1 ? `${S.name}, game designer` : `${h1.textContent} | ${S.name}`;
}

function themeLabel() {
  const dark = document.documentElement.dataset.mode !== 'light';
  document.getElementById('theme').setAttribute('aria-label', t(dark ? 'theme.light' : 'theme.dark'));
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('.langs [data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  themeLabel();
}

document.addEventListener('click', e => {
  const lb = e.target.closest('.langs [data-lang]');
  if (lb) {
    lang = lb.dataset.lang;
    try { localStorage.setItem('lang', lang); } catch (err) {}
    applyLang(); render();
    return;
  }
  const rv = e.target.closest('[data-reveal]');
  if (rv) {
    const mail = rv.dataset.reveal === 'mail', val = mail ? S.email : S.phone;
    const el = document.createElement('a');
    el.className = rv.className; el.href = (mail ? 'mailto:' : 'tel:') + val.replace(/\s/g, '');
    el.classList.add('shown'); el.title = val;
    el.innerHTML = mail ? `<span class="rv two">${esc(val.split('@')[0])}<br>@${esc(val.split('@')[1])}</span>` : `<span class="rv">${esc(val)}</span>`;
    rv.replaceWith(el); el.focus();
    return;
  }
  if (e.target.closest('#theme')) {
    const r = document.documentElement, next = r.dataset.mode === 'light' ? 'dark' : 'light';
    r.dataset.mode = next;
    try { localStorage.setItem('mode', next); } catch (err) {}
    themeLabel();
    return;
  }
  const fb = e.target.closest('.chips [data-f]');
  if (fb) { filter = fb.dataset.f; render(); view.querySelector(`.chips [data-f="${filter}"]`)?.focus(); }
});

addEventListener('hashchange', () => { render(); scrollTo(0, 0); view.focus({ preventScroll: true }); });
document.getElementById('year').textContent = Math.max(2027, new Date().getFullYear());
applyLang();
render();
}

/* Wireframe d20 in the nav */
(function(){
  const c=document.getElementById('d20'); if(!c) return;
  const x=c.getContext('2d'), P=(1+Math.sqrt(5))/2, V=[];
  for(const a of [-1,1]) for(const b of [-1,1]){V.push([0,a,b*P],[a,b*P,0],[b*P,0,a]);}
  const E=[]; for(let i=0;i<12;i++) for(let j=i+1;j<12;j++){const d=V[i].map((v,k)=>v-V[j][k]); if(Math.abs(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]-4)<1e-6) E.push([i,j]);}
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t=0.6, speed=1, target=1, last=0, size=0, col='';
  const link=c.parentElement;
  let rolling=0;
  link.addEventListener('click',e=>{
    const h=decodeURIComponent(location.hash.slice(1))||'about';
    if(h!=='about') return;
    e.preventDefault(); e.stopPropagation();
    if(scrollY>40) scrollTo({top:0,behavior:'smooth'});
    if(!still){speed=26; requestAnimationFrame(draw);}
    const n=1+Math.floor(Math.random()*20), id=++rolling;
    setTimeout(()=>{
      if(id!==rolling) return;
      const r=c.getBoundingClientRect(), el=document.createElement('span');
      el.className='roll'+(n===20?' crit':''); el.textContent=n===20?'20!':String(n);
      el.style.left=(r.left-4)+'px'; el.style.top=(r.top+r.height/2)+'px';
      if(r.left<28){el.style.left=(r.left+r.width/2)+'px'; el.style.top=(r.bottom+2)+'px'; el.classList.add('below');}
      document.body.appendChild(el); setTimeout(()=>el.remove(),1100);
    },still?0:320);
  });
  link.addEventListener('mouseenter',()=>target=7); link.addEventListener('mouseleave',()=>target=1);
  link.addEventListener('focus',()=>target=7); link.addEventListener('blur',()=>target=1);
  function draw(now){
    const dt=last?Math.min(now-last,50)/1000:0; last=now;
    speed+=(target-speed)*Math.min(1,dt*4); t+=dt*0.45*speed;
    const w=c.clientWidth||36, dpr=Math.min(devicePixelRatio||1,3), px=Math.round(w*dpr);
    if(px!==size){c.width=c.height=px; size=px;}
    col=getComputedStyle(link).color;
    x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,w);
    const ay=t, ax=0.5+Math.sin(t*0.37)*0.25, cy=Math.cos(ay), sy=Math.sin(ay), cx=Math.cos(ax), sx=Math.sin(ax);
    const s=w/2/1.95, R=V.map(([a,b,d])=>{const X=a*cy+d*sy, Z=-a*sy+d*cy, Y=b*cx-Z*sx, Z2=b*sx+Z*cx; return [w/2+X*s,w/2+Y*s,Z2];});
    x.strokeStyle=col; x.lineWidth=1.1; x.lineJoin='round';
    for(const [i,j] of E){const z=(R[i][2]+R[j][2])/2; x.globalAlpha=0.28+0.72*(z+P)/(2*P); x.beginPath(); x.moveTo(R[i][0],R[i][1]); x.lineTo(R[j][0],R[j][1]); x.stroke();}
    x.globalAlpha=1;
    if(!still||speed>1.05||target>1) requestAnimationFrame(draw); else last=0;
  }
  requestAnimationFrame(draw);
  if(still){link.addEventListener('mouseenter',()=>requestAnimationFrame(draw));}
  new MutationObserver(()=>{if(still) requestAnimationFrame(draw);}).observe(document.documentElement,{attributes:true});
})();
