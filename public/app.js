import { profile, projects } from './content.js';
import { employers, facets } from './facets.js';
import { createFlow, drawDiagram, syncFlows } from './flow.js';
import { setupPages } from './pages.js';
import { setupCinema } from './cinema.js';
import { attachPreview, renderProjectMedia, renderProjectGallery, stopProjectMedia } from './project-media.js';

const $ = (selector) => document.querySelector(selector);
const create = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};

function safeURL(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const url = new URL(value, location.origin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

function addLink(container, label, value) {
  const href = safeURL(value);
  if (!href) return false;
  const link = create('a', '', `${label} ↗`);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  container.append(link);
  return true;
}

function makeArt(project) {
  const art = create('div', `project-art ${project.visual}`);
  art.setAttribute('aria-hidden', 'true');
  art.append(create('span', 'art-number', project.number));
  if (safeURL(project.image)) {
    const img = create('img');
    img.src = safeURL(project.image);
    img.alt = project.imageAlt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    art.append(img);
  } else if (project.visual === 'office') {
    const terminal = create('div', 'mini-terminal');
    terminal.append(create('span', '', project.terminalLabel || '> authorize(intent)'), create('i'), create('i'), create('i'));
    art.append(terminal);
  } else if (project.visual === 'gallery') {
    art.append(create('div', 'mini-door'));
  } else {
    const paper = create('div', 'mini-paper');
    paper.append(create('b', '', project.paperTitle || 'Field notes.'), create('i'), create('i'), create('i'));
    art.append(paper);
  }
  art.append(create('span', 'art-category', project.artLabel || (project.category === 'ukiyoe' ? 'COLLECTION ARTWORK / 原畫封面' : project.category.toUpperCase())));
  return art;
}

function renderProjects(grid, selected) {
  grid.replaceChildren(...selected.map((project) => {
    const card = create('button', 'project-card');
    card.type = 'button';
    card.dataset.open = project.id;
    card.setAttribute('aria-label', `查看 ${project.subtitle}：${project.status}`);
    const meta = create('div', 'project-meta');
    meta.append(create('span', '', project.subtitle), create('b', '', '↗'));
    const tags = create('div', 'project-tags');
    tags.append(...project.tags.map((tag) => create('span', '', tag)));
    card.append(makeArt(project), meta, create('h3', '', project.title), create('p', '', project.description), tags, create('span', 'card-status', project.status));
    if (safeURL(project.preview)) attachPreview(card, safeURL(project.preview));
    return card;
  }));
}

function renderRange() {
  const head = create('div', 'range-head');
  head.setAttribute('aria-hidden', 'true');
  head.append(create('span'), ...employers.map(([name, years]) => {
    const column = create('span', '', name);
    const [from, to] = years.split('–');
    const period = create('small', '', from);
    if (to) period.append(create('span', 'range-to', `–${to}`));
    column.append(period);
    return column;
  }));
  $('#range-chart').replaceChildren(head, ...facets.map((facet) => {
    const row = create('a', facet.core ? 'range-row core' : 'range-row');
    row.href = `#facet-${facet.id}`;
    row.style.setProperty('--gold', facet.color);
    const name = create('span', 'range-name');
    name.append(create('b', '', facet.title), create('small', '', facet.claim), create('span', 'visually-hidden', `，做過的地方：${facet.at.join('、')}`));
    row.append(name, ...employers.map(([employer]) => {
      const cell = create('i', facet.at.includes(employer) ? 'done' : '');
      cell.setAttribute('aria-hidden', 'true');
      return cell;
    }));
    return row;
  }));
}

function renderPages() {
  const container = $('#pages');
  const core = facets.filter((facet) => facet.core);
  const nav = create('div', 'pages-nav');
  nav.append(...core.map((facet) => Object.assign(create('button', '', facet.title), { type: 'button' })));
  const stage = create('div', 'pages-stage');
  stage.append(nav, ...core.map((facet, index) => {
    const page = create('article', 'page');
    page.style.zIndex = core.length - index;
    page.style.setProperty('--gold', facet.color);
    const inner = create('div', 'page-inner');
    const copy = create('div', 'page-copy');
    const points = create('ul');
    points.append(...facet.points.map((point) => create('li', '', point)));
    const more = create('a', 'button', `看 ${facet.items.length} 項細節`);
    more.href = `#facet-${facet.id}`;
    more.setAttribute('aria-label', `看${facet.title}的 ${facet.items.length} 項細節`);
    const headline = create('h3');
    headline.append(...facet.headline.split(/(?<=，)/).map((phrase) => create('span', '', phrase)));
    copy.append(headline, create('p', '', facet.lead), points, more);
    const figure = create('figure', 'flow');
    const caption = create('figcaption');
    const toggle = create('button', 'flow-toggle');
    toggle.type = 'button';
    toggle.dataset.flowToggle = '';
    caption.append(create('p', 'flow-note', facet.steps[0].note), toggle);
    figure.append(drawDiagram(facet.diagram), caption);
    inner.append(copy, figure);
    page.append(inner);
    createFlow(figure, facet.steps);
    return page;
  }));
  container.replaceChildren(stage);
  setupPages(container);
}

function renderItem(item) {
  const details = create('details', item.planned ? 'module planned' : 'module');
  details.id = `module-${item.id}`;
  const summary = create('summary');
  const name = create('div');
  name.append(create('h3', '', item.title), create('p', 'module-problem', item.problem), create('p', 'module-where', item.where || 'cogito-agent，開源專案'));
  const key = create('div', 'module-key', item.key);
  key.append(create('small', '', item.keyNote));
  summary.append(name, key);
  const body = create('div', 'module-body');
  for (const [label, text] of item.fields || [[item.planned ? '計畫' : '設計', item.design], ['證據', item.evidence], ['限制', item.limits]]) {
    const field = create('div');
    field.append(create('h4', '', label), create('p', '', text));
    body.append(field);
  }
  if (item.links) {
    const code = create('div', 'module-code');
    for (const link of item.links) addLink(code, link.label, link.href);
    body.append(code);
  }
  details.append(summary, body);
  return details;
}

// 深度視窗由網址決定：#facet-<面向> 開一個面向，#module-<項目> 開到那一項，所以每一項都能直接分享。
const facetDialog = $('#facet-dialog');
let facetFocus;
let shownFacet;
function route() {
  const [, kind, id] = /^#(facet|module)-(.+)$/.exec(location.hash) || [];
  const facet = kind && facets.find((item) => (kind === 'facet' ? item.id === id : item.items.some((entry) => entry.id === id)));
  if (!facet) { if (facetDialog.open) facetDialog.close(); return; }
  if (facet !== shownFacet) {
    shownFacet = facet;
    facetDialog.style.setProperty('--gold', facet.color);
    $('#facet-title').textContent = facet.title;
    $('#facet-lead').textContent = facet.lead;
    $('#facet-stack').textContent = `用過的技術：${facet.stack}`;
    $('#facet-items').replaceChildren(...facet.items.map(renderItem));
    $('#facet-items').firstElementChild.open = kind === 'facet';
    $('#facet-tabs').replaceChildren(...facets.map((item) => {
      const tab = create('a', '', item.title);
      tab.href = `#facet-${item.id}`;
      if (item === facet) tab.setAttribute('aria-current', 'true');
      return tab;
    }));
  }
  if (!facetDialog.open) {
    facetFocus = document.activeElement;
    facetDialog.showModal();
    document.body.classList.add('dialog-open');
    document.dispatchEvent(new Event('dialogchange'));
  }
  const tab = $('#facet-tabs [aria-current]');
  tab.scrollIntoView({ block: 'nearest', inline: 'center' }); // 手機上頁籤列會橫向捲動
  if (kind === 'facet') { facetDialog.scrollTop = 0; tab.focus({ preventScroll: true }); return; }
  const target = document.getElementById(`module-${id}`);
  target.open = true;
  target.scrollIntoView({ block: 'start' });
  target.querySelector('summary').focus({ preventScroll: true });
}
$('.facet-close').addEventListener('click', () => facetDialog.close());
facetDialog.addEventListener('click', (event) => { if (event.target === facetDialog) facetDialog.close(); });
facetDialog.addEventListener('close', () => {
  shownFacet = undefined;
  if (/^#(facet|module)-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  document.body.classList.remove('dialog-open');
  document.dispatchEvent(new Event('dialogchange'));
  if (facetFocus?.isConnected) facetFocus.focus({ preventScroll: true });
});

const dialog = $('#project-dialog');
let previousFocus;
function openProject(id) {
  const project = projects.find((item) => item.id === id);
  if (!project) return;
  previousFocus = document.activeElement;
  $('#dialog-kicker').textContent = `EXHIBIT ${project.number} / ${project.category.toUpperCase()}`;
  $('#dialog-title').textContent = project.subtitle;
  $('#dialog-status').textContent = project.status;
  const preview = $('#dialog-image');
  preview.hidden = !safeURL(project.image);
  if (!preview.hidden) {
    preview.src = safeURL(project.image);
    preview.alt = project.imageAlt || '';
  } else preview.removeAttribute('src');
  renderProjectMedia(project.media || [], project.mediaCredit);
  renderProjectGallery(project.gallery || []);
  $('#dialog-question').textContent = project.question;
  $('#dialog-approach').textContent = project.approach;
  $('#dialog-evidence').textContent = project.evidence;
  $('#dialog-decisions').replaceChildren(...project.decisions.map((decision) => create('li', '', decision)));
  const links = $('#dialog-links');
  links.replaceChildren();
  addLink(links, project.category === 'ukiyoe' ? '開始遊玩' : '開啟 Demo', project.demo);
  addLink(links, 'Source code', project.repo);
  addLink(links, project.caseStudyLabel || (project.category === 'ukiyoe' ? '專案 README' : '閱讀 Case study'), project.caseStudy);
  for (const reference of project.references || []) addLink(links, reference.label, reference.href);
  $('#dialog-link-note').hidden = links.childElementCount > 0;
  dialog.showModal();
  document.body.classList.add('dialog-open');
  document.dispatchEvent(new Event('dialogchange'));
  $('.dialog-close').focus();
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-open]');
  if (trigger) openProject(trigger.dataset.open);
});
$('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});
dialog.addEventListener('close', () => {
  stopProjectMedia();
  document.body.classList.remove('dialog-open');
  document.dispatchEvent(new Event('dialogchange'));
  if (previousFocus?.isConnected) previousFocus.focus();
});
$('#year').textContent = new Date().getFullYear();
document.querySelectorAll('[data-profile-name]').forEach((element) => { element.textContent = profile.name; });
document.querySelectorAll('[data-profile-role]').forEach((element) => { element.textContent = profile.role; });
document.querySelectorAll('[data-resume-link]').forEach((element) => {
  const url = safeURL(profile.resume);
  if (url) element.href = url;
  else element.hidden = true;
});
const contacts = $('#contact-links');
if (profile.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
  const email = create('a', '', 'Email ↗');
  email.href = `mailto:${encodeURIComponent(profile.email)}`;
  contacts.append(email);
}
addLink(contacts, 'GitHub', profile.github);
addLink(contacts, 'LinkedIn', profile.linkedin);
addLink(contacts, '履歷', profile.resume);
addLink(contacts, 'Cake', profile.careerProfile);
$('#contact-placeholder').hidden = contacts.childElementCount > 0;

renderProjects($('#project-grid'), projects.filter((project) => project.category !== 'ukiyoe'));
renderProjects($('#ukiyoe-grid'), projects.filter((project) => project.category === 'ukiyoe'));
renderRange();
renderPages();
createFlow($('#hero-flow'), [
  { go: ['in'], at: ['bound'], note: '每個回合開始前，先檢查回合數和花費。' },
  { go: ['ctx'], at: ['memory'], note: '沒超過上限，才組裝這一輪要給模型的內容。' },
  { go: ['gen'], at: ['model'], note: '模型決定下一步：直接回覆，或呼叫工具。' },
  { go: ['call'], at: ['policy'], note: '要用工具，先過政策守衛。' },
  { go: ['run'], at: ['tools'], note: '放行後才執行，檔案和指令都有邊界。' },
  { go: ['obs'], at: ['observe'], note: '結果寫回去，進入下一回合。' },
  { go: [['next', 'ctx', 'gen']], at: ['model'], note: '再走一輪。' },
  { go: ['call'], at: ['policy'], tone: 'bad', note: '這次想執行危險指令，政策拒絕。' },
  { go: ['deny'], at: ['stop'], tone: 'bad', note: '留下紀錄，任務終止。', hold: 2200 },
  { go: ['in'], at: ['bound'], note: '另一個任務，一直做不完。' },
  { go: ['fuse'], at: ['stop'], tone: 'bad', note: '超過 40 回合或 US$1，直接停止。', hold: 2200 },
]);
syncFlows();
route();
addEventListener('hashchange', route);
setupCinema({ films: profile.introFilms.filter((film) => safeURL(film.video) && safeURL(film.poster)) });
