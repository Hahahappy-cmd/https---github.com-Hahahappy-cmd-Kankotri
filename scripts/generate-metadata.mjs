import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
import sharp from 'sharp';

async function importTypeScript(file) {
  const source = await readFile(file, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}
const { weddingConfig: config } = await importTypeScript('src/config/weddingConfig.ts');
const { en } = await importTypeScript('src/locales/en.ts');
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char],
  );
const language = config.defaultLanguage;
const people = config.brideFirst ? [config.bride, config.groom] : [config.groom, config.bride];
const title = config.sharing.title[language];
// Link previews are seen before the scratch card, so reuse date-free invitation copy.
const description = `${people.map((person) => person.name[language]).join(' & ')} ${config.invitation.message[language]}`;
const origin =
  config.sharing.url ||
  process.env.SITE_URL ||
  process.env.CF_PAGES_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : '');
await mkdir('dist/images', { recursive: true });
const { maroon, ivory, gold } = config.palette;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${escape(maroon)}"/><rect x="23" y="23" width="1154" height="584" fill="none" stroke="${escape(gold)}"/><rect x="31" y="31" width="1138" height="568" fill="none" stroke="${escape(gold)}" opacity=".4"/>
<path d="M150 599V290c0-110 210-120 450-243 240 123 450 133 450 243v309M162 599V290c0-100 208-111 438-231 230 120 438 131 438 231v309" fill="none" stroke="${escape(gold)}" opacity=".4"/>
<g fill="none" stroke="${escape(gold)}" stroke-width="1.5" transform="translate(570 85)"><path d="M30 40C9 24 17 8 30 0c13 8 21 24 0 40Zm0 0C5 42-1 27 1 15c17 0 27 10 29 25Zm0 0c25 2 31-13 29-25-17 0-27 10-29 25ZM12 48h36"/></g>
<text x="600" y="190" fill="${escape(gold)}" text-anchor="middle" font-size="16" font-family="Georgia,serif" letter-spacing="5">WITH LOVE, YOU ARE INVITED</text>
<text x="600" y="292" fill="${escape(ivory)}" text-anchor="middle" font-family="Georgia,serif" font-size="52" font-style="italic">${escape(people[0].name.en)} &amp; ${escape(people[1].name.en)}</text>
<path d="M430 340h135m70 0h135m-170-7 7 7-7 7-7-7Z" stroke="${escape(gold)}" fill="none"/>
<text x="600" y="398" fill="${escape(gold)}" text-anchor="middle" font-family="Georgia,serif" font-size="21" letter-spacing="3">${escape(en.weddingInvitation)}</text>
<text x="600" y="475" fill="${escape(ivory)}" text-anchor="middle" font-family="Georgia,serif" font-size="18" opacity=".8">A sacred beginning. A lifetime of togetherness.</text>
<text x="600" y="550" fill="${escape(gold)}" text-anchor="middle" font-family="Georgia,serif" font-size="29">${escape(people[0].initial)} &amp; ${escape(people[1].initial)}</text></svg>`;
await sharp(Buffer.from(svg)).png().toFile('dist/images/social-preview.png');
await writeFile(
  'dist/images/monogram.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="${escape(maroon)}"/><circle cx="50" cy="50" r="44" stroke="${escape(gold)}" fill="none"/><text x="50" y="62" text-anchor="middle" font-size="35" font-family="Georgia,serif" fill="${escape(gold)}">${escape(people[0].initial)}&amp;${escape(people[1].initial)}</text></svg>`,
);
let html = await readFile('dist/index.html', 'utf8');
html = html
  .replace(/<html lang="[^"]*"/, `<html lang="${language}"`)
  .replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`);
html = html.replace(
  /<meta\b(?=[^>]*(?:name="(?:description|theme-color|twitter:[^"]*)"|property="og:[^"]*"))[^>]*>/g,
  '',
);
const image = origin
  ? new URL(config.sharing.image.replace(/^\//, ''), origin.endsWith('/') ? origin : `${origin}/`)
      .href
  : `.${config.sharing.image}`;
const tags = [
  ['name', 'description', description],
  ['name', 'theme-color', maroon],
  ['property', 'og:type', 'website'],
  ['property', 'og:locale', language === 'gu' ? 'gu_IN' : 'en_IN'],
  ['property', 'og:title', title],
  ['property', 'og:description', description],
  ['property', 'og:image', image],
  ['property', 'og:image:width', '1200'],
  ['property', 'og:image:height', '630'],
  ['name', 'twitter:card', 'summary_large_image'],
  ['name', 'twitter:title', title],
  ['name', 'twitter:description', description],
  ['name', 'twitter:image', image],
];
if (origin) tags.push(['property', 'og:url', origin]);
html = html.replace(
  '</head>',
  `${tags.map(([attr, key, value]) => `<meta ${attr}="${key}" content="${escape(value)}">`).join('\n')}${origin ? `\n<link rel="canonical" href="${escape(origin)}">` : ''}</head>`,
);
await writeFile(path.join('dist', 'index.html'), html);
console.log(
  `Generated initial HTML metadata, monogram, and 1200 × 630 social preview.${origin ? '' : ' Set sharing.url or SITE_URL before deployment for absolute social image URLs.'}`,
);
