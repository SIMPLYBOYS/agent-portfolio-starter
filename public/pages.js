// 日曆式翻頁：捲動帶動頁面從上緣掀起，露出下一頁。只讀捲動位置，不攔截滾輪或觸控。
// 每頁都放得進一個畫面才啟用；放不下、或系統設定減少動態時，就是一般的上下排列。
import { syncFlows } from './flow.js';

export function setupPages(container) {
  const stage = container.querySelector('.pages-stage');
  const pages = [...container.querySelectorAll('.page')];
  const tabs = [...container.querySelectorAll('.pages-nav button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let flip = false; let current = -1; let queued = false;

  const span = () => (container.offsetHeight - stage.offsetHeight) / (pages.length - 1);
  function update() {
    queued = false;
    if (!flip) return;
    const progress = -container.getBoundingClientRect().top / span();
    pages.forEach((page, index) => {
      // 每段捲動的前半停住讓人讀，後半才翻。
      const turn = index === pages.length - 1 ? 0 : Math.min(1, Math.max(0, (progress - index - .5) * 2));
      page.style.setProperty('--turn', turn.toFixed(4));
      page.classList.toggle('turned', turn === 1);
    });
    select(Math.min(pages.length - 1, Math.max(0, Math.round(progress - .25))));
  }
  function select(index) {
    if (index === current) return;
    current = index;
    container.style.setProperty('--gold', pages[index].style.getPropertyValue('--gold')); // 頁籤列跟著換色
    pages.forEach((page, i) => { page.inert = flip && i !== index; });
    tabs.forEach((tab, i) => { if (i === index) tab.setAttribute('aria-current', 'true'); else tab.removeAttribute('aria-current'); });
    syncFlows();
  }
  function measure() {
    container.classList.remove('flip');
    flip = !reduced.matches && pages.every((page) => page.firstElementChild.offsetHeight <= innerHeight - parseInt(getComputedStyle(container).getPropertyValue('--bar'), 10));
    container.classList.toggle('flip', flip);
    current = -1;
    if (flip) update();
    else { pages.forEach((page) => { page.inert = false; page.classList.remove('turned'); page.style.removeProperty('--turn'); }); syncFlows(); }
  }
  tabs.forEach((tab, index) => tab.addEventListener('click', () => {
    scrollTo({ top: scrollY + container.getBoundingClientRect().top + index * span() + 2 });
  }));
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  let width = innerWidth; let height = innerHeight;
  addEventListener('resize', () => {
    // 手機網址列收合只會小幅改變高度，不重新量，免得頁面跳動。
    if (innerWidth === width && Math.abs(innerHeight - height) < 120) return;
    width = innerWidth; height = innerHeight; measure();
  });
  reduced.addEventListener('change', measure);
  document.fonts.ready.then(measure);
  measure();
}
