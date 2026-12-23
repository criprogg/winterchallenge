// Baut dist/winter-challenge.apk ohne Gradle und Android Studio.
// Braucht unter Ubuntu: apt install default-jdk-headless aapt apksigner zipalign dalvik-exchange
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const pfad = (p) => fileURLToPath(new URL('../' + p, import.meta.url));
const lauf = (b, ...a) => execFileSync(b, a, { stdio: ['ignore', 'inherit', 'inherit'] });
const tmp = pfad('dist/apk'),
  ziel = pfad('dist/winter-challenge.apk');

// Schnittstellen und Ressourcen von Android 12, aus Maven Central statt aus dem SDK. Neuere liest das aapt von Ubuntu nicht
const v = '12-robolectric-7732740',
  sdk = process.env.ANDROID_JAR || pfad('node_modules/.cache/android-all-12.jar');
if (!existsSync(sdk)) {
  await mkdir(pfad('node_modules/.cache'), { recursive: true });
  const r = await fetch(`https://repo1.maven.org/maven2/org/robolectric/android-all/${v}/android-all-${v}.jar`);
  if (!r.ok) throw Error('Android-Bibliothek nicht ladbar: ' + r.status);
  await pipeline(Readable.fromWeb(r.body), createWriteStream(sdk));
}

await rm(tmp, { recursive: true, force: true });
for (const d of ['assets', 'klassen', 'gen']) await mkdir(`${tmp}/${d}`, { recursive: true });

// Spiel als eine Datei, Schriften eingebettet statt von Google geladen
lauf('node', pfad('tools/build.mjs'));
let html = await readFile(pfad('dist/winter-challenge.html'), 'utf8');
const NAMEN = {
    vt323: 'VT323',
    'press-start-2p': 'Press Start 2P',
    'saira-condensed': 'Saira Condensed',
    'saira-extra-condensed': 'Saira Extra Condensed',
  },
  BEREICH = {
    latin:
      'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    'latin-ext': 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+2C60-2C7F,U+A720-A7FF',
  };
let css = '';
for (const f of (await readdir(pfad('vendor/schriften'))).filter((f) => f.endsWith('.woff2'))) {
  const [, n, z, w] = f.match(/^(.+?)-(latin-ext|latin)-(\d+)-normal/);
  const d = (await readFile(pfad('vendor/schriften/' + f))).toString('base64');
  css += `@font-face{font-family:"${NAMEN[n]}";font-weight:${w};unicode-range:${BEREICH[z]};src:url(data:font/woff2;base64,${d})}\n`;
}
const vorher = html;
html = html.replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/, () => `<style>\n${css}</style>`);
if (html === vorher) throw Error('Schriftverweis nicht gefunden');
await writeFile(`${tmp}/assets/index.html`, html);

const { version } = JSON.parse(await readFile(pfad('package.json'), 'utf8'));
const [a, b, c] = version.split('.').map(Number);
lauf(
  'aapt', 'package', '-f', '-m',
  '-J', `${tmp}/gen`,
  '-M', pfad('android/AndroidManifest.xml'),
  '-S', pfad('android/res'),
  '-A', `${tmp}/assets`,
  '-I', sdk,
  '-0', 'arsc',
  '--min-sdk-version', '24',
  '--target-sdk-version', '35',
  '--version-code', String(a * 10000 + b * 100 + c),
  '--version-name', version,
  '-F', `${tmp}/roh.apk`,
); // prettier-ignore
lauf(
  'javac',
  '--release',
  '8',
  '-Xlint:-options',
  '-cp',
  sdk,
  '-d',
  `${tmp}/klassen`,
  pfad('android/src/de/alpenchallenge/spiel/Spiel.java'),
);
lauf('dalvik-exchange', '--dex', '--min-sdk-version=24', `--output=${tmp}/classes.dex`, `${tmp}/klassen`);
execFileSync('aapt', ['add', 'roh.apk', 'classes.dex'], { cwd: tmp, stdio: 'ignore' });
lauf('zipalign', '-f', '-p', '4', `${tmp}/roh.apk`, `${tmp}/fertig.apk`);

// Ohne denselben Schlüssel lässt sich die App später nicht aktualisieren. Er gehört nicht ins Repo
const ks = process.env.APK_SCHLUESSEL || pfad('android/schluessel/alpen-challenge.jks'),
  pw = ks.replace(/\.jks$/, '.passwort.txt');
if (!existsSync(ks)) {
  await mkdir(pfad('android/schluessel'), { recursive: true });
  await writeFile(pw, randomBytes(18).toString('base64url'), { mode: 0o600 });
  lauf('keytool', '-genkeypair', '-keystore', ks, '-storetype', 'PKCS12', '-storepass:file', pw, '-alias', 'spiel', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '11000', '-dname', 'CN=Alpen Challenge'); // prettier-ignore
  console.log('Neuer Schlüssel angelegt, bitte sichern: ' + ks);
}
lauf('apksigner', 'sign', '--ks', ks, '--ks-pass', 'file:' + pw, '--min-sdk-version', '24', '--out', ziel, `${tmp}/fertig.apk`);
lauf('apksigner', 'verify', '--min-sdk-version', '24', ziel);
await rm(tmp, { recursive: true, force: true });
await rm(ziel + '.idsig', { force: true });
console.log('dist/winter-challenge.apk, Version ' + version);
