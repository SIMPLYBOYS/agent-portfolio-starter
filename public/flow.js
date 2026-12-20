// 架構圖的資料流動畫：照劇本讓光點沿著 SVG 線段走，走到哪個節點就點亮，並換一句說明。
// 圖本身是靜態可讀的；動畫關掉、暫停或系統設定減少動態時，資訊不會少。
const NS = 'http://www.w3.org/2000/svg';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const flows = new Set();
let paused = false;
try { paused = localStorage.getItem('portfolio-flow-paused') === 'true'; } catch { /* Optional storage. */ }

const svg = (tag, attrs, ...children) => {
  const element = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  element.append(...children);
  return element;
};

// 節點 [id, x, y, w, h, 標題, 副標]；線 [id, d, 'halt'?]；線旁文字 [x, y, 文字]。
export function drawDiagram({ label, viewBox, edges, nodes, notes = [] }) {
  const id = `arrow-${Math.random().toString(36).slice(2)}`;
  const marker = (suffix, className) => svg('marker', { id: id + suffix, class: className, viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, orient: 'auto' }, svg('path', { d: 'M0 0L8 4L0 8Z' }));
  return svg('svg', { viewBox, role: 'img', 'aria-label': label },
    svg('defs', {}, marker('', 'tip'), marker('-halt', 'tip halt')),
    ...edges.map(([edge, d, kind]) => svg('path', { 'data-edge': edge, d, class: kind || '', ...(kind === 'plain' ? {} : { 'marker-end': `url(#${id}${kind === 'halt' ? '-halt' : ''})` }) })),
    ...nodes.map(([node, x, y, w, h, title, sub]) => {
      const group = svg('g', { 'data-node': node, class: `${w < 100 ? 'tight' : ''} ${node === 'stop' ? 'stop' : ''}` }, svg('rect', { x, y, width: w, height: h }));
      if (title) group.append(svg('text', { class: 'node', x: x + w / 2, y: y + h / 2 + (sub ? -2 : 6) }, title));
      if (sub) group.append(svg('text', { class: 'sub', x: x + w / 2, y: y + h / 2 + 20 }, sub));
      return group;
    }),
    ...notes.map(([x, y, text]) => svg('text', { class: 'edge', x, y }, text)));
}

// 劇本的一步：{ go: [線 或 [線, 線…], …], at: [抵達後點亮的節點], note, tone: 'bad' }
export function createFlow(figure, steps) {
  const drawing = figure.querySelector('svg');
  const note = figure.querySelector('.flow-note');
  const edge = (id) => drawing.querySelector(`[data-edge="${id}"]`);
  const node = (id) => drawing.querySelector(`[data-node="${id}"]`);
  const layer = svg('g', { class: 'packets', 'aria-hidden': 'true' });
  drawing.append(layer);
  let index = -1; let elapsed = 0; let last = 0; let frame = 0; let visible = false; let routes = []; let arrived = false;

  function begin(next) {
    index = next; elapsed = 0; arrived = false;
    const step = steps[index];
    note.textContent = step.note;
    routes = step.go.map((route) => {
      const parts = [route].flat().map(edge).map((path) => ({ path, length: path.getTotalLength() }));
      const dot = svg('circle', { r: 7, class: step.tone || '' });
      return { parts, dot, total: parts.reduce((sum, part) => sum + part.length, 0) };
    });
    layer.replaceChildren(...routes.map((route) => route.dot));
    const longest = Math.max(...routes.map((route) => route.total));
    step.travel = Math.min(2600, Math.max(700, longest * 5));
  }
  function place(route, ratio) {
    let left = route.total * ratio;
    for (const { path, length } of route.parts) {
      if (left <= length) { const point = path.getPointAtLength(left); route.dot.setAttribute('cx', point.x); route.dot.setAttribute('cy', point.y); return; }
      left -= length;
    }
  }
  function tick(now) {
    elapsed += Math.min(now - last, 60); last = now;
    const step = steps[index];
    const ratio = Math.min(1, elapsed / step.travel);
    const eased = ratio < .5 ? 2 * ratio * ratio : 1 - ((-2 * ratio + 2) ** 2) / 2;
    for (const route of routes) place(route, Math.min(eased, .9999));
    if (ratio === 1 && !arrived) {
      arrived = true;
      drawing.querySelectorAll('.on, .bad').forEach((element) => element.classList.remove('on', 'bad'));
      step.at.forEach((id) => node(id).classList.add(step.tone === 'bad' ? 'bad' : 'on'));
      layer.replaceChildren();
    }
    if (elapsed > step.travel + (step.hold || 1500)) begin((index + 1) % steps.length);
    frame = requestAnimationFrame(tick);
  }
  const flow = {
    sync() {
      const run = visible && !paused && !reduced.matches && !document.hidden && !document.querySelector('dialog[open]') && !figure.closest('[inert]');
      if (run && !frame) { if (index < 0) begin(0); last = performance.now(); frame = requestAnimationFrame(tick); }
      if (!run && frame) { cancelAnimationFrame(frame); frame = 0; }
      figure.classList.toggle('running', run);
    },
  };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; flow.sync(); }, { threshold: .35 }).observe(figure);
  flows.add(flow);
  return flow;
}

export function syncFlows() {
  for (const flow of flows) flow.sync();
  document.querySelectorAll('[data-flow-toggle]').forEach((button) => {
    button.hidden = reduced.matches;
    button.textContent = paused ? '播放動畫' : '暫停動畫';
  });
}
document.addEventListener('click', (event) => {
  if (!event.target.closest('[data-flow-toggle]')) return;
  paused = !paused;
  try { localStorage.setItem('portfolio-flow-paused', String(paused)); } catch { /* Optional storage. */ }
  syncFlows();
});
reduced.addEventListener('change', syncFlows);
document.addEventListener('visibilitychange', syncFlows);
document.addEventListener('dialogchange', syncFlows);
