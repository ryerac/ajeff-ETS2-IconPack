// Builds the icon pack from the committed SVGs.
//
//   npm install && npm run build
//
// Sources:  icons/<category>/<name>.svg   the "on" artwork, one file per icon
//           icons.json                    what each icon is for
//           pack.json                     pack id, name and version (elgatoId names the Stream Deck pack)
// Output:   dist/pack/                    the unpacked pack (PNG, on + off states)
//           dist/<id>-<version>.jeffpack  the same folder zipped, for AJeff's "Import pack"
//           dist/<id>-<version>-png.zip   just the PNGs and icons.json, for any other deck software
//           dist/<id>-<version>.streamDeckIconPack   for the Elgato Stream Deck app (double-click to install)
//           docs/contact-sheet.png        every icon at a glance, shown in the README
import { Resvg } from '@resvg/resvg-js';
import { zipSync } from 'fflate';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const packDir = join(dist, 'pack');

const PNG_SIZE = 288;
const ELGATO_SIZE = 144; // the size Elgato asks for in icon packs
const ELGATO_PACK_ICON = 'engine-start';
const OFF_COLOUR = '#5b6570';
const fonts = { loadSystemFonts: true, defaultFontFamily: 'Arial' };

const pack = JSON.parse(readFileSync(join(root, 'pack.json'), 'utf8'));
const { icons } = JSON.parse(readFileSync(join(root, 'icons.json'), 'utf8'));

if (!/^[a-z0-9][a-z0-9-]*$/.test(pack.id ?? '')) throw new Error('pack.json needs a lowercase "id" (letters, digits, hyphens)');
if (!/^[a-z0-9]+(\.[a-z0-9-]+)+$/.test(pack.elgatoId ?? '')) throw new Error('pack.json needs an "elgatoId" such as com.author.pack-name');
if (!/^\d+\.\d+\.\d+$/.test(pack.version ?? '')) throw new Error('pack.json needs a "version" such as 1.2.3');

// ---- check icons.json and the icons folder describe the same set ----
const problems = [];
const listed = new Set();
for (const icon of icons) {
  for (const field of ['name', 'category', 'label']) {
    if (!icon[field]) problems.push(`icons.json: an entry is missing "${field}": ${JSON.stringify(icon)}`);
  }
  if (listed.has(icon.name)) problems.push(`icons.json: "${icon.name}" is listed twice`);
  listed.add(icon.name);
}
const onDisk = new Map();
for (const category of readdirSync(join(root, 'icons'), { withFileTypes: true }).filter(e => e.isDirectory())) {
  for (const file of readdirSync(join(root, 'icons', category.name)).filter(f => f.endsWith('.svg'))) {
    onDisk.set(file.slice(0, -4), category.name);
  }
}
for (const icon of icons) {
  const found = onDisk.get(icon.name);
  if (!found) problems.push(`icons/${icon.category}/${icon.name}.svg is missing`);
  else if (found !== icon.category) problems.push(`${icon.name}.svg is in icons/${found} but icons.json says "${icon.category}"`);
}
for (const [name, category] of onDisk) {
  if (!listed.has(name)) problems.push(`icons/${category}/${name}.svg is not described in icons.json`);
}
if (problems.length) throw new Error(`Icon pack is inconsistent:\n  ${problems.join('\n  ')}`);

// ---- render ----
// The "off" state is the same drawing with its accent colour swapped for grey.
function offState(svg, name) {
  const accent = svg.match(/<g fill="none" stroke="(#[0-9a-fA-F]{6})"/)?.[1];
  if (!accent) throw new Error(`${name}.svg: could not find the accent colour (<g fill="none" stroke="#rrggbb" ...>)`);
  return svg.replaceAll(accent, OFF_COLOUR);
}

const render = (svg, width) => new Resvg(svg, { font: fonts, fitTo: { mode: 'width', value: width } }).render().asPng();

rmSync(dist, { recursive: true, force: true });
const files = {};
const add = (path, bytes) => {
  files[path] = bytes;
  const target = join(packDir, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, bytes);
};

// The Stream Deck pack holds the same icons in Elgato's layout: one flat icons folder plus a list.
const elgatoRoot = `${pack.elgatoId}.sdIconPack`;
const elgatoFiles = {};
const elgatoIcons = [];
const addElgato = (icon, state, svg) => {
  const file = `${icon.name}_${state}.png`;
  elgatoFiles[`${elgatoRoot}/icons/${file}`] = render(svg, ELGATO_SIZE);
  elgatoIcons.push({
    path: file,
    name: state === 'off' ? `${icon.label} (off)` : icon.label,
    tags: [...new Set([...icon.name.split('-'), ...icon.category.split('-'), icon.function, state, 'truck', 'ets2', 'ats'].filter(Boolean))],
  });
};

// An icon marked "single" in icons.json has no "off" version (the blank tiles).
const sources = [];
let imageCount = 0;
for (const icon of icons) {
  const on = readFileSync(join(root, 'icons', icon.category, `${icon.name}.svg`), 'utf8');
  sources.push(on);
  const states = icon.single ? [['on', on]] : [['on', on], ['off', offState(on, icon.name)]];
  for (const [state, svg] of states) {
    add(`${icon.category}/${icon.name}_${state}.png`, render(svg, PNG_SIZE));
    addElgato(icon, state, svg);
    imageCount++;
  }
}
add('pack.json', readFileSync(join(root, 'pack.json')));
add('icons.json', readFileSync(join(root, 'icons.json')));

const archive = join(dist, `${pack.id}-${pack.version}.jeffpack`);
writeFileSync(archive, zipSync(files, { level: 9 }));

const pngFiles = Object.fromEntries(Object.entries(files).filter(([path]) => path.endsWith('.png') || path === 'icons.json'));
const pngArchive = join(dist, `${pack.id}-${pack.version}-png.zip`);
writeFileSync(pngArchive, zipSync(pngFiles, { level: 9 }));

const packIcon = icons.find(i => i.name === ELGATO_PACK_ICON);
if (!packIcon) throw new Error(`icons.json has no "${ELGATO_PACK_ICON}" icon to use as the Stream Deck pack icon`);
Object.assign(elgatoFiles, Object.fromEntries(Object.entries({
  'manifest.json': JSON.stringify({ Name: pack.name, Version: pack.version, Description: pack.description, Author: pack.author, URL: pack.source, Icon: 'icon.png' }, null, 2),
  'icons.json': JSON.stringify(elgatoIcons, null, 2),
  'icon.png': render(readFileSync(join(root, 'icons', packIcon.category, `${packIcon.name}.svg`), 'utf8'), 56),
}).map(([path, content]) => [`${elgatoRoot}/${path}`, typeof content === 'string' ? new TextEncoder().encode(content) : content])));
const elgatoArchive = join(dist, `${pack.id}-${pack.version}.streamDeckIconPack`);
writeFileSync(elgatoArchive, zipSync(elgatoFiles, { level: 9 }));

// ---- contact sheet ----
const COLS = 10;
const CELL = 160;
const tiles = sources.map((svg, i) =>
  svg.replace('<svg ', `<svg x="${8 + (i % COLS) * CELL}" y="${8 + Math.floor(i / COLS) * CELL}" `));
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${COLS * CELL}" height="${Math.ceil(sources.length / COLS) * CELL}">
<rect width="100%" height="100%" fill="#2a2f36"/>${tiles.join('')}</svg>`;
mkdirSync(join(root, 'docs'), { recursive: true });
writeFileSync(join(root, 'docs', 'contact-sheet.png'), new Resvg(sheet, { font: fonts }).render().asPng());

console.log(`Built ${icons.length} icons (${imageCount} images) ->\n  ${archive}\n  ${pngArchive}\n  ${elgatoArchive}`);
