// Startet das Spiel mit angehaltener Uhr. Die Tests rechnen die Bilder selbst weiter.
import { chromium } from 'playwright';

export const seite = process.env.SEITE || new URL('../index.html', import.meta.url).href;

export async function starte({ breite = 1280, hoehe = 800, touch = false, voll = false, ich = 'Cri' } = {}) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const kontext = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: touch, isMobile: touch });
  const page = await kontext.newPage();
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('ERR_') && fehler.push(m.text()));
  await page.route('**/fonts.g*/**', (r) => r.abort());
  // __hold: Schleife steht. __hard: volle Grafikstufe auch ohne Grafikkarte.
  await page.addInitScript(`window.__hold = 1; window.__hard = ${voll ? 1 : 0}`);
  await page.goto(seite);
  // Lädt das Spiel gar nicht, sofort mit der Ursache abbrechen
  if (!(await page.evaluate(() => !!window.__t))) {
    await browser.close();
    throw Error('Spiel lädt nicht: ' + fehler.join(' | '));
  }
  await page.keyboard.press('a');
  // Beim ersten Start fragt das Spiel, wer man ist
  if (ich) await page.click(`#wL [data-n=${ich}]`);
  const bilder = (n) =>
    page.evaluate((n) => {
      for (let i = 0; i < n; i++) __t.frame(1 / 60);
      __t.draw();
    }, n);
  const bisErgebnis = () =>
    page.evaluate(() => {
      let n = 0;
      while (__t.s.mode !== 'res' && n++ < 30000) __t.frame(1 / 60);
      return { ende: __t.s.mode === 'res', wert: __t.s.final, par: __t.s.cur.par, einheit: __t.s.cur.unit };
    });
  const autopilot = (an) =>
    page.evaluate((an) => {
      window.__bot = an ? 1 : 0;
    }, an);
  return { browser, page, fehler, bilder, bisErgebnis, autopilot };
}
