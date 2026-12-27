// Run with node tests/browser.mjs. Set EDGE_PATH to override the executable.
import { createServer } from "node:http";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, extname, sep, dirname, basename } from "node:path";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";

const root = resolve(".");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".pdf": "application/pdf" };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!file.startsWith(root + sep)) throw new Error("Invalid path");
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const profile = await mkdtemp(resolve(tmpdir(), "portfolio-edge-"));
const executable = process.env.EDGE_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const edge = spawn(executable, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
let socket;
try {
  const endpoint = await new Promise((resolve, reject) => {
    let output = "";
    const timer = setTimeout(() => reject(new Error("Edge startup timed out")), 15000);
    edge.on("error", error => { clearTimeout(timer); reject(error); });
    edge.on("exit", code => { clearTimeout(timer); reject(new Error(`Edge exited ${code}`)); });
    edge.stderr.on("data", chunk => {
      output += chunk;
      const match = output.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) { clearTimeout(timer); resolve(match[1]); }
    });
  });
  const origin = new URL(endpoint);
  const targets = await (await fetch(`http://${origin.host}/json/list`)).json();
  socket = new WebSocket(targets.find(target => target.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const exceptions = [];
  const consoleErrors = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === "Runtime.exceptionThrown") exceptions.push(message.params.exceptionDetails.text);
    if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
      consoleErrors.push(message.params.args[0]?.value);
    }
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
  };
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const key = ++id;
      pending.set(key, { resolve, reject });
      socket.send(JSON.stringify({ id: key, method, params }));
    });
  }
  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  }
  async function waitFor(expression) {
    for (let i = 0; i < 100; i++) {
      try { if (await evaluate(expression)) return; } catch {}
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    throw new Error(`Timed out: ${expression}`);
  }
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: base });
  await waitFor("document.querySelectorAll('main section').length === 10");
  assert.equal(await evaluate("document.querySelectorAll('#main-menu a[href^=\"#\"]').length"), 10);
  assert.equal(await evaluate("[...document.querySelectorAll('#main-menu a')].every(a => document.getElementById(a.hash.slice(1)))"), true);
  assert.equal(await evaluate("document.querySelectorAll('.projects__grid .card').length"), 3);
  await waitFor("[...document.querySelectorAll('main img')].every(img => img.complete && img.naturalWidth > 0)");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.projects__grid')).display"), "grid");
  assert.equal(await evaluate("document.querySelector('.contact__email a').getAttribute('href')"), "mailto:hello@example.com");
  assert.equal(await evaluate("document.querySelector('#cv a').getAttribute('href')"), "assets/documents/cv.pdf");
  await evaluate("document.querySelector('#main-menu a[href=\"#projects\"]').click()");
  await waitFor("location.hash === '#projects'");
  assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true);
  await send("Emulation.setDeviceMetricsOverride", { width: 375, height: 700, deviceScaleFactor: 1, mobile: false });
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.navbar__toggle')).display"), "flex");
  await evaluate("document.querySelector('.navbar__toggle').click()");
  assert.equal(await evaluate("document.querySelector('.navbar__toggle').getAttribute('aria-expanded')"), "true");
  await evaluate("document.querySelector('#main-menu a[href=\"#cv\"]').click()");
  assert.equal(await evaluate("document.querySelector('.navbar__toggle').getAttribute('aria-expanded')"), "false");
  assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true);
  const checks = await evaluate(`(async () => {
    const { renderProjects } = await import('/js/pages/sections.js');
    const empty = renderProjects([]).textContent.includes('No projects');
    const { createLink } = await import('/js/utils/dom.js');
    const unsafe = !createLink('javascript:alert(1)', '<img>').hasAttribute('href');
    const text = createLink('https://example.com', '<img>').textContent === '<img>';
    const { DataService } = await import('/js/services/data-service.js');
    const original = DataService.getProjects;
    DataService.getProjects = async () => { throw new Error('private error'); };
    await window.refreshPortfolioContent();
    const error = !!document.querySelector('[role=alert]') && !document.querySelector('main').textContent.includes('private error');
    DataService.getProjects = original;
    document.querySelector('.error button').click();
    return { empty, unsafe, text, error };
  })()`);
  assert.deepEqual(checks, { empty: true, unsafe: true, text: true, error: true });
  await waitFor("document.querySelectorAll('main section').length === 10");
  const visibility = await evaluate(`(async () => {
    const { APP_CONFIG } = await import('/js/config/app-config.js');
    APP_CONFIG.sections.projects.visible = false;
    await window.refreshPortfolioContent();
    const hidden = !document.getElementById('projects') && !document.querySelector('#main-menu a[href="#projects"]') && !document.querySelector('.hero a[href="#projects"]');
    APP_CONFIG.sections.projects.visible = true;
    await window.refreshPortfolioContent();
    return hidden;
  })()`);
  assert.equal(visibility, true);
  const sourceCheck = await evaluate(`(async () => {
    const { DataService } = await import('/js/services/data-service.js');
    const methods = ['init', 'getPersonalInfo', 'getProjects', 'getSkills', 'getExperience', 'getEducation', 'getCourses', 'getNotes'];
    const original = Object.fromEntries(methods.map(key => [key, DataService[key]]));
    try {
      Object.assign(DataService, Object.fromEntries(methods.map(key => [key, async () => []])));
      DataService.getPersonalInfo = async () => ({ name: 'Test profile', bio: 'Test biography' });
      DataService.getProjects = async () => [{ title: 'Alternate source project', technologies: [] }];
      await window.refreshPortfolioContent();
      return document.querySelector('#projects').textContent.includes('Alternate source project')
        && document.querySelector('#about').textContent.includes('Test biography');
    } finally {
      Object.assign(DataService, original);
      await window.refreshPortfolioContent();
    }
  })()`);
  assert.equal(sourceCheck, true);
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  for (const width of [320, 375, 639, 640, 768, 1024, 1280, 1920]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 1, mobile: false });
    await waitFor("document.querySelector('.logo').complete && document.querySelector('.logo').naturalWidth > 0");
    const layout = await evaluate(`(() => {
      const logo = document.querySelector('.logo');
      const rect = logo.getBoundingClientRect();
      const header = document.querySelector('.site-header').getBoundingClientRect();
      const section = document.querySelector('#projects');
      section.scrollIntoView({ behavior: 'instant' });
      const heading = section.querySelector('h2').getBoundingClientRect();
      const menu = document.querySelector('.navbar__menu');
      const links = [...menu.querySelectorAll('a')];
      const headingsClear = [...document.querySelectorAll('main section')].every(section => {
        section.scrollIntoView({ behavior: 'instant' });
        const heading = section.querySelector('h1, h2');
        return !heading || heading.getBoundingClientRect().top >= header.bottom;
      });
      return { logoWidth: rect.width, logoHeight: rect.height, natural: logo.naturalWidth,
        headerBottom: header.bottom, headingTop: heading.top,
        headingsClear,
        overflow: document.documentElement.scrollWidth > innerWidth,
        menuDisplay: getComputedStyle(menu).display,
        linkRows: new Set(links.map(link => Math.round(link.getBoundingClientRect().top))).size };
    })()`);
    assert.equal(layout.natural, 1254, `logo at ${width}`);
    assert.equal(layout.logoWidth, layout.logoHeight, `logo proportions at ${width}`);
    assert.ok(layout.logoWidth <= 48 && layout.logoWidth >= 40, `logo size at ${width}`);
    assert.ok(layout.headingTop >= layout.headerBottom, `heading covered at ${width}`);
    assert.equal(layout.headingsClear, true, `section headings covered at ${width}`);
    assert.equal(layout.overflow, false, `overflow at ${width}`);
    assert.equal(layout.menuDisplay, width <= 960 ? "none" : "flex");
    if (width > 960) assert.equal(layout.linkRows, 1, `wrapped navigation at ${width}`);
  }
  assert.equal(await evaluate("(async () => (await fetch(document.querySelector('link[rel=icon]').href)).ok)()"), true);
  await send("Emulation.setDeviceMetricsOverride", { width: 375, height: 800, deviceScaleFactor: 1, mobile: false });
  await waitFor("getComputedStyle(document.querySelector('.navbar__toggle')).display === 'flex'");
  await evaluate("document.querySelector('.navbar__toggle').focus()");
  assert.equal(await evaluate("document.activeElement.matches('.navbar__toggle')"), true);
  async function key(key, code, windowsVirtualKeyCode) {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode, ...(key === "Enter" ? { text: "\r" } : {}) });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode });
  }
  await key("Enter", "Enter", 13);
  await waitFor("document.querySelector('.navbar__toggle').getAttribute('aria-expanded') === 'true'");
  await key("Tab", "Tab", 9);
  assert.equal(await evaluate("document.activeElement.matches('.navbar__link')"), true);
  await key("Escape", "Escape", 27);
  assert.equal(await evaluate("document.activeElement.matches('.navbar__toggle') && document.querySelector('.navbar__toggle').getAttribute('aria-expanded') === 'false'"), true);
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: base + "/design-system-preview.html" });
  await waitFor("document.readyState === 'complete' && !!document.querySelector('#main-menu a')");
  assert.equal(await evaluate("[...document.querySelectorAll('#main-menu a')].every(a => !!document.getElementById(a.hash.slice(1)))"), true);
  assert.equal(await evaluate("document.querySelector('#email').getAttribute('aria-describedby') === 'email-error' && document.querySelector('#email').getAttribute('aria-invalid') === 'true' && document.querySelector('#disabled').disabled"), true);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await evaluate("document.querySelector('#name').focus()");
  await waitFor("document.querySelector('#name').matches(':focus-visible')");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('#name')).outlineStyle"), "solid");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  assert.equal(await evaluate("getComputedStyle(document.documentElement).scrollBehavior"), "auto");
  assert.ok(await evaluate("parseFloat(getComputedStyle(document.querySelector('.btn')).transitionDuration) < 0.001"));
  const themeCheck = await evaluate(`(async () => {
    const { DataService } = await import('/js/services/data-service.js');
    const { composePage } = await import('/js/pages/compose.js');
    const { DEFAULT_THEME } = await import('/js/theme/default-theme.js');
    const { applyGlobalTheme, clearAppearance } = await import('/js/theme/css-variables.js');
    const host = document.createElement('div');
    document.body.appendChild(host);
    try {
      if (!applyGlobalTheme(host, DEFAULT_THEME).valid) throw new Error('Global theme rejected');
      await DataService.createTheme({ id: 'browser-theme', name: 'Browser test', description: 'Test preset',
        published: true, appearance: { surface: { radius: 'sm' } } });
      await DataService.createPage({ id: 'browser-page', slug: 'browser-theme-test', title: 'Test',
        published: true, theme: 'browser-theme', appearance: { typography: { align: 'center' } } });
      await DataService.createSection({ id: 'browser-section', pageId: 'browser-page', type: 'projects',
        published: true, enabled: true, contentRefs: [{ collection: 'projects', id: 'proj-1' }],
        designOverrides: { colors: { background: '#111122' }, surface: { glass: 'subtle' } } });
      const fragment = await composePage('browser-page', { container: host });
      host.appendChild(fragment);
      const section = host.querySelector('section');
      const card = section.querySelector('.card');
      const result = {
        pageAlign: getComputedStyle(host).textAlign,
        sectionBackground: getComputedStyle(section).backgroundColor,
        cardRadius: getComputedStyle(card).borderRadius,
        glass: getComputedStyle(card).backdropFilter,
        sectionGlass: section.getAttribute('data-appearance-glass'),
      };
      clearAppearance(section);
      result.cleared = !section.style.getPropertyValue('--appearance-background') && !section.hasAttribute('data-appearance-glass');
      return result;
    } finally {
      clearAppearance(host);
      host.remove();
      await DataService.deleteSection('browser-section').catch(() => {});
      await DataService.deletePage('browser-page').catch(() => {});
      await DataService.deleteTheme('browser-theme').catch(() => {});
    }
  })()`);
  assert.deepEqual(themeCheck, { pageAlign: "center", sectionBackground: "rgb(17, 17, 34)",
    cardRadius: "4px", glass: "blur(4px)", sectionGlass: "subtle", cleared: true });
  assert.ok(consoleErrors.every(message => message === "Failed to render portfolio:"), JSON.stringify(consoleErrors));
  assert.deepEqual(exceptions, []);
  console.log("Browser checks passed, including 8 viewport widths, branding, navigation, focus, reduced motion and error recovery.");
} finally {
  socket?.close();
  edge.kill();
  server.close();
  await new Promise(resolve => setTimeout(resolve, 1000));
  if (dirname(resolve(profile)) === resolve(tmpdir()) && basename(profile).startsWith("portfolio-edge-")) {
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
  }
}
