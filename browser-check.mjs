// Optional developer check. Requires Playwright available in your environment.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { films } from './public/films.js';
import { projects } from './public/content.js';
import { employers, facets } from './public/facets.js';

const TMP = process.env.SHOT_DIR || '/tmp';
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('http://127.0.0.1:4173');
  await page.locator('.project-card').first().waitFor();
  assert.equal(await page.locator('.project-card').count(), projects.length);
  assert.equal(await page.locator('#career .career-entry').count(), 7);
  for (const link of await page.locator('[data-resume-link]').all()) {
    assert.equal(await link.getAttribute('href'), 'https://simplyboys.github.io/resume/');
  }
  await page.locator('#earlier-career summary').click();
  assert.equal(await page.locator('#earlier-career').getAttribute('open'), '');
  await page.locator('#earlier-career summary').click();
  // 工程內容在前、浮世繪在後；影片捲到才載入。
  assert.equal(await page.locator('#project-grid .project-card').count(), 4);
  assert.equal(await page.locator('#ukiyoe-grid .project-card').count(), 5);
  assert.equal(await page.locator('#intro-video').getAttribute('src'), null, 'Film must not load before it is in view');
  // 主力面向的顏色各不相同，配白字都讀得清楚（WCAG AA 4.5）。
  const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  for (const facet of facets) assert.ok(1.05 / (luminance(facet.color) + .05) >= 4.5, `${facet.id} contrast`);
  assert.equal(new Set(facets.filter((facet) => facet.core).map((facet) => facet.color)).size, 4);
  // 專業範圍：每列對得上公司欄位，點開是那個面向的細節。
  assert.equal(await page.locator('.range-row').count(), facets.length);
  for (const facet of facets) {
    for (const name of facet.at) assert.ok(employers.some(([employer]) => employer === name), `${facet.id}: ${name}`);
    const row = page.locator(`.range-row[href="#facet-${facet.id}"]`);
    assert.equal(await row.locator('.done').count(), facet.at.length);
    await row.click();
    await page.waitForFunction((title) => document.querySelector('#facet-dialog').open && document.querySelector('#facet-title').textContent === title, facet.title);
    assert.equal(await page.locator('#facet-dialog .module').count(), facet.items.length);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !location.hash && !document.body.classList.contains('dialog-open'));
    assert.equal(await row.evaluate((element) => element === document.activeElement), true);
  }
  // 資料流：捲到才動、說明會換、可以暫停。
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForFunction(() => document.querySelector('#hero-flow .packets circle')?.getAttribute('cx'));
  const firstNote = await page.locator('#hero-flow .flow-note').textContent();
  await page.waitForFunction((note) => document.querySelector('#hero-flow .flow-note').textContent !== note, firstNote);
  await page.locator('#hero-flow [data-flow-toggle]').click();
  assert.equal(await page.locator('.flow.running').count(), 0);
  await page.locator('#hero-flow [data-flow-toggle]').click();
  assert.equal(await page.locator('#hero-flow.running').count(), 1);
  // 翻頁：每個頁籤翻到對應的一頁，只有那一頁可以操作、只有那張圖在動。
  const core = facets.filter((facet) => facet.core);
  assert.equal(await page.locator('.pages.flip .page').count(), core.length);
  for (const index of [...core.keys(), 0]) {
    await page.locator('.pages-nav button').nth(index).click({ force: true });
    await page.waitForFunction((i) => [...document.querySelectorAll('.page')].every((item, n) => item.inert === (n !== i) && item.classList.contains('turned') === (n < i) && item.querySelector('.flow').classList.contains('running') === (n === i)), index);
  }
  for (const [index, facet] of core.entries()) {
    await page.locator('.pages-nav button').nth(index).click();
    await page.waitForFunction((i) => !document.querySelectorAll('.page')[i].inert, index);
    await page.locator('.page').nth(index).locator('.button').click();
    await page.waitForFunction((title) => document.querySelector('#facet-title').textContent === title, facet.title);
    assert.equal(await page.locator('.flow.running').count(), 0, 'Diagrams stop behind the dialog');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('#facet-dialog').open && !location.hash);
  }
  for (const link of await page.locator('.system-map a').all()) {
    const hash = await link.getAttribute('href');
    await link.click();
    await page.waitForFunction((id) => document.querySelector(id)?.open, hash);
    await page.waitForFunction((id) => { const box = document.querySelector(id).getBoundingClientRect(); return box.top < innerHeight && box.bottom > 0; }, hash);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !location.hash);
  }
  await page.goto('http://127.0.0.1:4173/#module-eval');
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#module-eval')?.open && document.querySelector('#facet-dialog').open);
  await page.locator('#facet-tabs a').nth(3).click();
  await page.waitForFunction((title) => document.querySelector('#facet-title').textContent === title, facets[3].title);
  await page.goto('http://127.0.0.1:4173/');
  await page.screenshot({ path: `${TMP}/agent-portfolio-intro.png` });
  await page.locator('.cinema').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await page.waitForFunction(() => {
    const video = document.querySelector('#intro-video');
    return video.currentTime > 0 && !video.paused;
  });
  assert.equal(await page.locator('#intro-video').evaluate((video) => video.muted && !video.paused), true);
  const opening = await page.locator('#intro-video').getAttribute('data-film-id');
  await page.locator('#intro-video').evaluate(video => { video.currentTime = video.duration - 0.15; });
  await page.waitForFunction(id => document.querySelector('#intro-video').dataset.filmId !== id, opening);
  await page.waitForFunction(() => document.querySelector('#intro-video').currentTime > 0);
  // Full-page screenshots do not scroll lazy images into view automatically.
  await page.locator('.project-art img').evaluateAll(async (images) => {
    await Promise.all(images.map((image) => { image.loading = 'eager'; return image.decode(); }));
  });
  await page.screenshot({ path: `${TMP}/agent-portfolio-cinema-hero.png` });
  await page.screenshot({ path: `${TMP}/agent-portfolio-desktop.png`, fullPage: true });
  for (const grid of ['#project-grid', '#ukiyoe-grid']) {
    const card = page.locator(`${grid} .project-card`).first();
    await card.click();
    assert.equal(await page.locator('#project-dialog').evaluate((element) => element.open), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#project-dialog').evaluate((element) => element.open), false);
    assert.equal(await card.evaluate((element) => element === document.activeElement), true);
  }
  for (const id of ['cogito-agent', 'immerse']) {
    await page.locator(`.project-card[data-open="${id}"]`).click();
    assert.equal(await page.locator('#dialog-links a').count(), id === 'cogito-agent' ? 5 : 2);
    assert.equal(await page.locator('#dialog-links a').first().getAttribute('href'), `https://github.com/SIMPLYBOYS/${id}`);
    await page.locator('#project-dialog .dialog-close').click();
  }
  for (const id of ['kiyochika', 'tokaido', 'nakasendo', 'fugaku', 'edo']) {
    await page.locator(`.project-card[data-open="${id}"]`).click();
    assert.equal(await page.locator('#dialog-links a').count(), 3);
    await page.waitForFunction(() => document.querySelector('#dialog-image').naturalWidth > 0);
    await page.locator('#project-dialog .dialog-close').click();
  }
  const officeCard = page.locator('.project-card[data-open="pixel-office"]');
  await officeCard.hover();
  await page.waitForFunction(() => {
    const video = document.querySelector('[data-open="pixel-office"] .project-preview');
    return video.currentTime > 0 && !video.hidden && video.muted;
  });
  await officeCard.click();
  assert.equal(await officeCard.locator('.project-preview').evaluate(video => video.paused), true);
  assert.equal(await page.locator('#project-media').isVisible(), true);
  assert.equal(await page.locator('#project-video').evaluate(video => video.paused && video.muted), true);
  assert.match(await page.locator('#dialog-links').textContent(), /Source code/);
  await page.locator('#project-video').evaluate(video => video.play());
  await page.waitForFunction(() => document.querySelector('#project-video').currentTime > 0);
  await page.locator('.media-choices button').nth(1).click();
  assert.equal(await page.locator('#project-video').evaluate(video => video.paused && !video.loop), true);
  assert.match(await page.locator('#project-media-note').textContent(), /0:14.*0:19.*重建示意/);
  await page.locator('#project-video').evaluate(video => video.play());
  await page.waitForFunction(() => {
    const video = document.querySelector('#project-video');
    return video.currentTime > 0 && video.videoWidth === 1080;
  });
  await page.locator('#project-video').evaluate(video => { video.pause(); video.currentTime = 7; });
  await page.waitForFunction(() => !document.querySelector('#project-video').seeking);
  await page.locator('#project-media').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('#project-dialog .dialog-close').evaluate(button => {
    const box = button.getBoundingClientRect();
    const dialogBox = button.closest('dialog').getBoundingClientRect();
    return box.top >= dialogBox.top && box.bottom <= dialogBox.bottom;
  }), true, 'Close control stays visible while scrolling the media');
  await page.screenshot({ path: `${TMP}/agent-portfolio-pixel-office-desktop.png` });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('#project-video').hasAttribute('src')); // close 事件晚一拍
  await page.locator('[data-open="immerse"]').click();
  assert.equal(await page.locator('#project-media').isVisible(), false);
  assert.equal(await page.locator('#project-video').count(), 0);
  await page.keyboard.press('Escape');
  const cogitoCard = page.locator('[data-open="cogito-agent"]');
  await cogitoCard.hover();
  await page.waitForFunction(() => {
    const video = document.querySelector('[data-open="cogito-agent"] .project-preview');
    return video.currentTime > 0 && !video.hidden && video.muted;
  });
  await cogitoCard.click();
  assert.equal(await cogitoCard.locator('.project-preview').evaluate(video => video.paused), true);
  assert.equal(await page.locator('#project-media .credits-link').getAttribute('href'), '/credits.html#cogito-agent');
  assert.match(await page.locator('#project-media-note').textContent(), /功能示意/);
  assert.equal(await page.locator('#project-video').evaluate(video => video.paused && !video.loop), true);
  await page.locator('#project-video').evaluate(video => video.play());
  await page.waitForFunction(() => {
    const video = document.querySelector('#project-video');
    return video.currentTime > 0 && video.videoWidth === 1920;
  });
  await page.locator('#project-video').evaluate(video => { video.pause(); video.currentTime = 12; });
  await page.waitForFunction(() => !document.querySelector('#project-video').seeking);
  await page.locator('#project-media').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${TMP}/agent-portfolio-cogito-video.png` });
  for (const [i, name] of ['runs', 'metrics', 'policy'].entries()) {
    await page.locator('.gallery-choices button').nth(i).click();
    await page.locator('#gallery-image').evaluate(img => img.decode());
    assert.equal(await page.locator('.gallery-fullsize').getAttribute('href'), `/assets/cogito-agent/${name}.png`);
    assert.equal(await page.locator('.gallery-choices button[aria-pressed="true"]').count(), 1);
  }
  await page.locator('#project-gallery').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${TMP}/agent-portfolio-cogito-desktop.png` });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('#project-video').hasAttribute('src')); // close 事件晚一拍
  await officeCard.click();
  assert.equal(await page.locator('#project-gallery').isVisible(), false);
  assert.equal(await page.locator('#gallery-image').count(), 0);
  assert.equal(await page.locator('#project-media .credits-link').getAttribute('href'), '/credits.html#pixel-office');
  await page.keyboard.press('Escape');
  await page.locator('#open-film').click();
  assert.equal(await page.locator('#full-film').getAttribute('src'), await page.locator('#intro-video').getAttribute('src'));
  await page.waitForFunction(() => document.querySelector('#full-film').currentTime > 0);
  assert.equal(await page.locator('#intro-video').evaluate((video) => video.paused), true);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#full-film').paused);
  assert.equal(await page.locator('#full-film').evaluate((video) => video.paused), true);
  assert.equal(await page.locator('#open-film').evaluate((element) => element === document.activeElement), true);
  await page.locator('#motion-toggle').click();
  assert.equal(await page.locator('html').evaluate((element) => element.classList.contains('motion-paused')), true);
  await page.reload();
  assert.equal(await page.locator('#motion-toggle').getAttribute('aria-pressed'), 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.querySelector('#motion-toggle').disabled);
  assert.equal(await page.locator('#motion-toggle').isDisabled(), true);
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Overflow at ${width}px`);
    await page.goto(`http://127.0.0.1:4173/#facet-${facets[width % facets.length].id}`);
    await page.waitForFunction(() => document.querySelector('#facet-dialog').open);
    assert.equal(await page.locator('#facet-dialog').evaluate((element) => element.scrollWidth <= element.clientWidth), true, `Facet dialog overflow at ${width}px`);
    await page.waitForFunction(() => { const tab = document.querySelector('#facet-tabs [aria-current]').getBoundingClientRect(); const bar = document.querySelector('#facet-tabs').getBoundingClientRect(); return tab.left >= bar.left - 1 && tab.right <= bar.right + 1; });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !location.hash);
    await cogitoCard.click();
    await page.locator('#gallery-image').evaluate(img => img.decode());
    assert.equal(await page.locator('#project-dialog').evaluate(element => element.scrollWidth <= element.clientWidth), true, `Cogito dialog overflow at ${width}px`);
    if (width === 390) {
      await page.locator('#project-gallery').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${TMP}/agent-portfolio-cogito-mobile.png` });
    }
    await page.keyboard.press('Escape');
    if (width === 390) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator('.project-art img').evaluateAll(async (images) => {
        await Promise.all(images.map((image) => { image.loading = 'eager'; return image.decode(); }));
      });
      await page.screenshot({ path: `${TMP}/agent-portfolio-cinema-mobile-hero.png` });
      await page.screenshot({ path: `${TMP}/agent-portfolio-mobile.png`, fullPage: true });
      await page.locator('[data-open="kiyochika"]').first().click();
      assert.equal(await page.locator('#project-dialog').evaluate((element) => element.scrollWidth <= element.clientWidth), true);
      await page.locator('#project-dialog .dialog-close').click();
      await officeCard.click();
      await page.locator('.media-choices button').nth(1).click();
      assert.equal(await page.locator('#project-dialog').evaluate(element => element.scrollWidth <= element.clientWidth), true);
      await page.locator('#project-media').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${TMP}/agent-portfolio-pixel-office-mobile.png` });
      await page.keyboard.press('Escape');
    }
  }
  for (const path of ['/', '/styles.css', '/cinema.css', '/career.css', '/app.js', '/content.js', '/modules.js', '/facets.js', '/flow.js', '/pages.js', '/facets.css', '/engineering.css', '/ukiyoe.js', '/cinema.js', '/credits.html', '/favicon.svg']) {
    assert.equal((await page.request.get(`http://127.0.0.1:4173${path}`)).status(), 200);
  }
  for (const path of ['/.env', '/README.md', '/%2e%2e%2f.env']) {
    assert.notEqual((await page.request.get(`http://127.0.0.1:4173${path}`)).status(), 200);
  }
  assert.equal((await page.request.post('http://127.0.0.1:4173/')).status(), 405);
  const filmURL = 'http://127.0.0.1:4173/assets/imado-summer-moon.mp4';
  const range = await page.request.get(filmURL, { headers: { Range: 'bytes=0-99' } });
  assert.equal(range.status(), 206);
  assert.equal((await range.body()).length, 100);
  assert.equal((await page.request.get(filmURL, { headers: { Range: 'bytes=-100' } })).status(), 206);
  assert.equal((await page.request.get(filmURL, { headers: { Range: 'bytes=999999999-' } })).status(), 416);
  const reduced = await browser.newPage({ reducedMotion: 'reduce' });
  const movieRequests = [];
  reduced.on('request', (request) => { if (request.url().endsWith('.mp4')) movieRequests.push(request.url()); });
  await reduced.goto('http://127.0.0.1:4173');
  await reduced.waitForFunction(() => document.querySelector('#motion-toggle').disabled);
  assert.equal(await reduced.locator('.pages.flip').count(), 0, 'Reduced motion keeps the pages as a plain list');
  assert.equal(await reduced.locator('.page').evaluateAll((pages) => pages.every((item) => !item.inert && getComputedStyle(item).transform === 'none')), true);
  assert.equal(await reduced.locator('.flow.running').count(), 0);
  assert.equal(await reduced.locator('[data-flow-toggle]:visible').count(), 0);
  await reduced.locator('.cinema').scrollIntoViewIfNeeded();
  assert.equal(await reduced.locator('#intro-video').getAttribute('src'), null);
  assert.equal(movieRequests.length, 0);
  const seen = new Set();
  for (let i = 0; i < films.length; i++) {
    const id = await reduced.locator('#intro-video').getAttribute('data-film-id');
    const film = films.find(f => f.id === id);
    assert.ok(film);
    assert.equal(seen.has(id), false);
    seen.add(id);
    assert.equal(await reduced.locator('#hero-poster').getAttribute('src'), film.poster);
    assert.equal(await reduced.locator('#film-name').textContent(), `${film.artist}〈${film.title}〉`);
    assert.equal(await reduced.locator('#film-credit').getAttribute('href'), film.credit);
    await reduced.locator('#next-film').click();
  }
  assert.equal(movieRequests.length, 0, 'Manual scene changes under reduced motion must remain poster-only');
  await reduced.locator('[data-open="cogito-agent"]').hover();
  await reduced.locator('[data-open="cogito-agent"]').focus();
  assert.equal(await reduced.locator('[data-open="cogito-agent"] .project-preview').getAttribute('src'), null);
  await reduced.locator('[data-open="cogito-agent"]').click();
  assert.equal(await reduced.locator('#project-video').evaluate(video => video.paused), true);
  assert.equal(movieRequests.length, 0, 'Cogito showcase must not auto-fetch under reduced motion');
  await reduced.keyboard.press('Escape');
  await reduced.locator('[data-open="pixel-office"]').hover();
  await reduced.locator('[data-open="pixel-office"]').focus();
  assert.equal(await reduced.locator('[data-open="pixel-office"] .project-preview').getAttribute('src'), null);
  await reduced.locator('[data-open="pixel-office"]').click();
  assert.equal(await reduced.locator('#project-video').evaluate(video => video.paused), true);
  assert.equal(movieRequests.length, 0, 'Project media must not fetch until explicit play under reduced motion');
  await reduced.locator('#project-video').evaluate(video => video.play());
  await reduced.waitForFunction(() => document.querySelector('#project-video').currentTime > 0);
  await reduced.keyboard.press('Escape');
  // Explicit full-view playback verifies that every MP4 is decodable, not just HTTP 200.
  for (let i = 0; i < films.length; i++) {
    const id = await reduced.locator('#intro-video').getAttribute('data-film-id');
    const film = films.find(f => f.id === id);
    await reduced.locator('#open-film').click();
    await reduced.waitForFunction(() => {
      const video = document.querySelector('#full-film');
      return video.currentTime > 0 && video.videoWidth > 0;
    });
    assert.equal(await reduced.locator('#full-film').getAttribute('src'), film.video);
    assert.equal(await reduced.locator('#film-title').textContent(), film.title);
    assert.equal(await reduced.locator('#full-film-credit').getAttribute('href'), film.credit);
    await reduced.locator('#close-film').click();
    await reduced.waitForFunction(() => document.querySelector('#full-film').paused);
    await reduced.locator('#next-film').click();
  }
  await reduced.close();
  for (const film of films) {
    assert.equal((await page.request.get('http://127.0.0.1:4173' + film.video)).status(), 200);
    assert.equal((await page.request.get('http://127.0.0.1:4173' + film.poster)).status(), 200);
  }
  const failed = await browser.newPage();
  await failed.route('**/*.mp4', (route) => route.abort());
  await failed.goto('http://127.0.0.1:4173');
  await failed.locator('.cinema').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await failed.waitForFunction(() => document.querySelector('#film-status').textContent.includes('靜態預覽'));
  assert.equal(await failed.locator('#hero-poster').isVisible(), true);
  assert.equal(await failed.locator('.project-card').count(), projects.length);
  await failed.locator('[data-open="pixel-office"]').hover();
  await failed.waitForFunction(() => Boolean(document.querySelector('[data-open="pixel-office"] .project-preview').error));
  assert.equal(await failed.locator('[data-open="pixel-office"] .project-preview').isVisible(), false);
  assert.equal(await failed.locator('[data-open="pixel-office"] img').isVisible(), true);
  await failed.locator('[data-open="pixel-office"]').click();
  await failed.locator('#project-video').evaluate(video => video.play().catch(() => {}));
  await failed.locator('.media-error').waitFor({ state: 'visible' });
  assert.match(await failed.locator('.media-error').textContent(), /Source code/);
  await failed.keyboard.press('Escape');
  await failed.locator('[data-open="cogito-agent"]').click();
  await failed.locator('#project-video').evaluate(video => video.play().catch(() => {}));
  await failed.locator('.media-error').waitFor({ state: 'visible' });
  await failed.locator('#gallery-image').evaluate(img => img.decode());
  assert.equal(await failed.locator('#gallery-image').isVisible(), true);
  await failed.close();
  assert.deepEqual(errors, []);
  console.log('PASS: resume, 6 facets, data-flow animation, page turns, deep links, 9 projects, Cogito + Pixel Office media, 3 dashboard images, per-project credits, mobile layout, close cleanup, reduced-motion no-fetch, media fallback, 10 intro films, shuffle, 360–1440px, byte ranges, no page errors.');
  console.log(`Screenshots: ${TMP}/agent-portfolio-desktop.png, ${TMP}/agent-portfolio-mobile.png`);
} finally {
  await browser.close();
}
