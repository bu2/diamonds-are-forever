import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const appUrl = new URL('./index.html', import.meta.url).href;
const output = new URL('./test-results/', import.meta.url);
await mkdir(output, { recursive: true });
const b = await chromium.launch({ headless: false });
const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto(appUrl);
await page.waitForTimeout(2000);

const R = [];
const check = (name, pass, detail) => R.push({ name, pass, detail });

// ---------- 1. boot ----------
const boot = await page.evaluate(() => ({
  fatal: document.getElementById('fatal').classList.contains('show'),
  gem: window.__diamondDebug.gem(),
  splats: window.__diamondDebug.splatDump().length,
}));
check('boot: webgl2 + no fatal', !boot.fatal, 'fatal=' + boot.fatal);
check('boot: gem geometry valid', boot.gem.issues.length === 0, JSON.stringify(boot.gem.issues));
check('boot: caustic splats present', boot.splats > 50, 'splats=' + boot.splats);
check('boot: zero console errors', errors.length === 0, JSON.stringify(errors));

// ---------- 2. true dark mode ----------
const dark = await page.evaluate(async () => {
  const d = window.__diamondDebug;
  d.setAmbient(0); d.setSpot({ on: false }); d.setLasers({ on: false });
  await new Promise(r => setTimeout(r, 400));
  const out = [];
  for (const [x, y] of [[200, 150], [720, 300], [400, 600], [1000, 700], [720, 850], [1200, 200]])
    out.push(await d.samplePixel(x, y));
  return out;
});
check('dark mode: sampled pixels pure black', dark.every(p => p[0] === 0 && p[1] === 0 && p[2] === 0), JSON.stringify(dark));

// ---------- 3. spotlight-only lighting ----------
const spot = await page.evaluate(async () => {
  const d = window.__diamondDebug;
  d.setAmbient(0); d.setSpot({ on: true, power: 60 }); d.setLasers({ on: false });
  await new Promise(r => setTimeout(r, 400));
  return {
    sky: await d.samplePixel(200, 120),
    floor: await d.samplePixel(720, 820),
    shadow: await d.samplePixel(720, 700),
  };
});
check('spot-only: sky black at ambient 0', spot.sky[0] < 6 && spot.sky[1] < 6 && spot.sky[2] < 6, JSON.stringify(spot.sky));
check('spot-only: floor pool lit', spot.floor[0] > 25, JSON.stringify(spot.floor));
check('spot-only: traced gem shadow dark', spot.shadow[0] < 12, JSON.stringify(spot.shadow));

// ---------- 4. monochromatic laser ----------
const mono = await page.evaluate(async () => {
  const d = window.__diamondDebug;
  d.setAmbient(0); d.setSpot({ on: false });
  d.setLasers({ on: true, laserR: true, laserG: false, laserB: false, power: 1.2 });
  await new Promise(r => setTimeout(r, 400));
  const sd = d.splatDump();
  let maxG = 0, maxB = 0;
  for (const s of sd) { maxG = Math.max(maxG, s.energy[1]); maxB = Math.max(maxB, s.energy[2]); }
  return { n: sd.length, maxG, maxB };
});
check('red laser: floor energy monochromatic', mono.n > 0 && mono.maxG === 0 && mono.maxB === 0, JSON.stringify(mono));

// ---------- 5. exact Fresnel at normal incidence ----------
const fres = await page.evaluate(() => {
  const d = window.__diamondDebug;
  d.setRotation(0);
  return d.probe([0.05, 3.2, 0], [0, -1, 0], [1, 1, 1]).firstEvent.F;
});
const expF = [2.407, 2.426, 2.451].map(n => ((n - 1) / (n + 1)) ** 2);
check('Fresnel normal incidence == ((n-1)/(n+1))^2',
  fres.every((v, i) => Math.abs(v - expF[i]) < 2e-3), `got=${fres.map(v => v.toFixed(4))} exp=${expF.map(v => v.toFixed(4))}`);

// ---------- 6. TIR ----------
const tir = await page.evaluate(() => {
  const d = window.__diamondDebug;
  d.setRotation(0);
  return d.probe([0, 0.55, 0], [0, 0.25, 0.9682], [1, 1, 1], true).firstEvent;
});
check('TIR: F=1 all channels, no transmission',
  tir.F.every(v => Math.abs(v - 1) < 1e-9) && tir.refrDirs.every(r => r === null), JSON.stringify(tir.F));

// ---------- 7. IOR=1 straight-through + Beer ----------
const ior1 = await page.evaluate(() => {
  const d = window.__diamondDebug;
  d.setRotation(0); d.setIorScale(0);
  const c = d.probe([0.05, 3.2, 0], [0, -1, 0], [1, 1, 1]);
  d.setIorScale(1);
  return { F: c.firstEvent.F, exits: c.exits };
});
const ex = ior1.exits;
const beerOK = ex.length >= 1 && ex.every(e => Math.abs(e.pos[0] - 0.05) < 0.01 && Math.abs(e.pos[2]) < 0.01 && Math.abs(e.dir[1] + 1) < 1e-3);
check('IOR=1: zero Fresnel', ior1.F.every(v => Math.abs(v) < 1e-9), JSON.stringify(ior1.F));
check('IOR=1: straight-through exit at geometric floor point', beerOK,
  JSON.stringify(ex.map(e => ({ p: e.pos.map(v => +v.toFixed(3)), w: e.w.map(v => +v.toFixed(3)) }))));
const wsum = [0, 1, 2].map(c => ex.reduce((a, e) => a + e.w[c], 0));
const L = Math.log(1 / wsum[0]) / 0.020;
const beerExp = [Math.exp(-0.020 * L), Math.exp(-0.032 * L), Math.exp(-0.060 * L)];
check('Beer-Lambert per-channel attenuation', wsum.every((v, i) => Math.abs(v - beerExp[i]) < 0.01),
  `got=${wsum.map(v => v.toFixed(3))} exp=${beerExp.map(v => v.toFixed(3))} L=${L.toFixed(3)}`);

// ---------- 8. dispersion ----------
const disp = await page.evaluate(async () => {
  const d = window.__diamondDebug;
  d.setRotation(0.5);
  d.setAmbient(0); d.setSpot({ on: true, power: 60 }); d.setLasers({ on: false });
  await new Promise(r => setTimeout(r, 500));
  const sd = d.splatDump();
  const bySample = {};
  for (const s of sd) (bySample[s.sample] = bySample[s.sample] || []).push(s);
  // refracted branches are split per channel: find single-channel exits of the
  // same input sample that land at different floor positions (chromatic spread)
  let splitSamples = 0, maxSpread = 0;
  for (const k in bySample) {
    const mono = bySample[k].filter(s => s.energy.filter(v => v > 1e-6).length === 1);
    for (let i = 0; i < mono.length; i++) for (let j = i + 1; j < mono.length; j++) {
      const chI = mono[i].energy.findIndex(v => v > 1e-6), chJ = mono[j].energy.findIndex(v => v > 1e-6);
      if (chI !== chJ) {
        const d2 = Math.hypot(mono[i].pos[0] - mono[j].pos[0], mono[i].pos[2] - mono[j].pos[2]);
        if (d2 > 0.002) splitSamples++;
        maxSpread = Math.max(maxSpread, d2);
      }
    }
  }
  return { n: sd.length, splitSamples, maxSpread };
});
check('dispersion: per-channel exits diverge (chromatic spread)', disp.n > 3 && disp.splitSamples > 0,
  JSON.stringify(disp));

// ---------- 9. UI: pause / reset / slider / chips / settings (real clicks) ----------
await page.evaluate(() => {
  // restore light defaults so the UI toggles below start from a known state
  const d = window.__diamondDebug;
  d.setAmbient(0.25); d.setSpot({ on: true, power: 60, color: '#ffffff' });
  d.setLasers({ on: true, laserR: true, laserG: true, laserB: true, power: 1 });
});
await page.click('button[aria-label="Pause rotation"]');
const pausedState = await page.evaluate(() => window.__diamondDebug.state().paused);
check('UI: pause button toggles', pausedState === true, 'paused=' + pausedState);
await page.click('[aria-label="Reset view and rotation"]');
const afterReset = await page.evaluate(() => {
  const s = window.__diamondDebug.state();
  return { paused: s.paused, cam: s.cam };
});
check('UI: reset restores camera + resumes', !afterReset.paused &&
  Math.abs(afterReset.cam.yaw - 0.72) < 1e-6 && Math.abs(afterReset.cam.dist - 7.2) < 1e-6, JSON.stringify(afterReset));
await page.click('[aria-label="Rotation speed"]');
for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
const speedUI = await page.evaluate(() => ({
  speed: window.__diamondDebug.state().speed, val: document.getElementById('speed').value,
  out: document.getElementById('speedVal').textContent }));
check('UI: speed slider keyboard updates state + labels',
  Math.abs(speedUI.speed - Number(speedUI.val)) < 1e-9 && speedUI.out.includes(String(speedUI.speed.toFixed(2))), JSON.stringify(speedUI));
await page.click('#chipG');
await page.click('#chipB');
const chips = await page.evaluate(() => {
  const s = window.__diamondDebug.state();
  return { r: s.laserR, g: s.laserG, b: s.laserB };
});
check('UI: per-beam chips toggle', chips.r && !chips.g && !chips.b, JSON.stringify(chips));
await page.click('[aria-label="Toggle settings"]');
const panelHidden = await page.evaluate(() => document.getElementById('panel').classList.contains('hidden'));
check('UI: settings toggle collapses panel', panelHidden === true, 'hidden=' + panelHidden);
await page.click('[aria-label="Toggle settings"]');

// ---------- 10. orbit drag + wheel zoom ----------
const camBefore = await page.evaluate(() => window.__diamondDebug.state().cam);
await page.mouse.move(640, 420); await page.mouse.down();
await page.mouse.move(800, 380); await page.mouse.up();
await page.mouse.move(720, 450); await page.mouse.wheel(0, -300);
await page.waitForTimeout(150);
const camAfter = await page.evaluate(() => window.__diamondDebug.state().cam);
check('controls: drag orbits + wheel zooms', camAfter.yaw < camBefore.yaw - 0.3 && camAfter.dist < camBefore.dist - 0.5,
  JSON.stringify({ camBefore, camAfter }));

// ---------- 11. keyboard ----------
await page.keyboard.press('Space');
const kbPaused = await page.evaluate(() => window.__diamondDebug.state().paused);
await page.keyboard.press('r');
const kbReset = await page.evaluate(() => {
  const s = window.__diamondDebug.state();
  return { paused: s.paused, yaw: s.cam.yaw };
});
check('keyboard: Space pauses, R resets', kbPaused === true && kbReset.paused === false && Math.abs(kbReset.yaw - 0.72) < 1e-6, JSON.stringify({ kbPaused, kbReset }));

// ---------- 12. stale-state: lighting live while paused ----------
const stale = await page.evaluate(async () => {
  const d = window.__diamondDebug;
  d.setPaused(true);
  const r0 = d.state().rotAngle;
  const a = await d.samplePixel(200, 120);
  d.setAmbient(0);
  await new Promise(r => setTimeout(r, 350));
  const b = await d.samplePixel(200, 120);
  const r1 = d.state().rotAngle;
  d.setAmbient(0.25); d.setPaused(false);
  return { a, b, frozen: Math.abs(r1 - r0) < 1e-9 };
});
check('stale state: lighting live while paused, rotation frozen',
  stale.a[0] > 20 && stale.b[0] < 8 && stale.frozen, JSON.stringify(stale));

// ---------- 13. perf ----------
await page.waitForTimeout(1500);
const perf = await page.evaluate(() => window.__diamondDebug.perf());
check('perf: realtime (>=45 fps median) at 1440x900', perf.medianFps >= 45, JSON.stringify(perf));

// ---------- 14. narrow viewport (fresh phone load) ----------
const phone = await b.newPage({ viewport: { width: 390, height: 844 } });
await phone.goto(appUrl);
await phone.waitForTimeout(1500);
const narrow = await phone.evaluate(() => {
  const panel = document.getElementById('panel');
  const hiddenAtLoad = panel.classList.contains('hidden');
  panel.classList.remove('hidden');               // simulate the user opening settings
  const r = panel.getBoundingClientRect();
  const slidersOk = [...document.querySelectorAll('input[type=range]')].every(el => {
    const b = el.getBoundingClientRect();
    return b.left >= 0 && b.right <= window.innerWidth;
  });
  const controls = document.querySelector('.controls').getBoundingClientRect();
  return {
    hiddenAtLoad,
    panel: { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) },
    slidersOk, controlsRight: Math.round(controls.right), vw: window.innerWidth, vh: window.innerHeight,
  };
});
check('narrow viewport: panel auto-collapses at load, fits when opened',
  narrow.hiddenAtLoad && narrow.slidersOk && narrow.panel.r <= narrow.vw && narrow.panel.b <= narrow.vh &&
  narrow.controlsRight <= narrow.vw, JSON.stringify(narrow));
await phone.evaluate(() => { document.getElementById('panel').classList.add('hidden'); window.__diamondDebug.setPaused(false); });
await phone.screenshot({ path: fileURLToPath(new URL('mobile.png', output)) });
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(500);
await page.screenshot({ path: fileURLToPath(new URL('desktop.png', output)) });

await b.close();
console.log(R.map(r => `${r.pass ? 'PASS' : 'FAIL'}  ${r.name}  ${r.detail ?? ''}`).join('\n'));
const failed = R.filter(r => !r.pass).length;
console.log(`\n${R.length - failed}/${R.length} checks passed`);
process.exit(failed ? 1 : 0);
