# Truck Sim icon pack

169 button icons for Euro Truck Simulator 2 and American Truck Simulator, each
with a lit "on" and a grey "off" version.

The icons are plain 288×288 PNGs, so they work on any macro pad or stream deck
that accepts custom button images, including AJAZZ pads. They are also packaged
for one-step install in the Elgato Stream Deck app and one-step import into
[AJeff](https://github.com/ryerac/AJeff).

![Every icon in the pack](docs/contact-sheet.png)

## Download

Each [release](https://github.com/ryerac/ajeff-ETS2-IconPack/releases/latest)
has three files containing the same icons:

| File | Use it for |
| --- | --- |
| `truck-sim-<version>.jeffpack` | AJeff |
| `truck-sim-<version>.streamDeckIconPack` | Elgato Stream Deck |
| `truck-sim-<version>-png.zip` | Any other deck software |

## Install in AJeff

1. Download the `.jeffpack` file.
2. In AJeff, open the **Icon Library** and choose **Import pack…**.
3. Pick the downloaded file. The pack appears in the **Pack** list as
   *Truck Sim (ETS2 / ATS)*.

Importing a newer version replaces the old one. Icons already placed on buttons
are unaffected, because AJeff keeps its own copy of each one.

## Install in Elgato Stream Deck

1. Download the `.streamDeckIconPack` file and double-click it.
2. The pack appears in the Stream Deck icon library as
   *Truck Sim (ETS2 / ATS)*. Search by what the icon does ("parking brake") or
   by the game's input name ("parkingbrake").

Stream Deck only installs over an existing copy when the new version number is
higher. The icons in this file are 144×144, the size Elgato asks for.

## Use with other software

1. Download the `-png.zip` file and unzip it anywhere.
2. Set a button's image to one of the PNGs, the same way as any custom icon.

The PNGs are grouped into folders by category (`lights`, `gearbox`, `cameras`
and so on). Each icon comes as `<name>_on.png` and `<name>_off.png`; for a
two-state action, use one for each state. The blank tiles in `utility` have no
"off" version.

The icons are images only. They do not set up key bindings, so assign each
button the key you use in the game.

## Finding an icon

`icons.json` lists every icon with its category, what it does, and the matching
input name in the game's `controls.sii`. It is in the AJeff and PNG downloads
and in this repository. The icons in `utility` (blank tiles, page arrows,
folder) are not game controls, so they have no input name.

```json
{ "name": "high-beam", "category": "lights", "label": "High beam headlights", "function": "hblight" }
```

## What is in the repository

| Path | Purpose |
| --- | --- |
| `icons/<category>/<name>.svg` | The artwork. One SVG per icon, drawn in its "on" colour on a 144×144 grid. |
| `icons.json` | The icon list described above. |
| `pack.json` | The pack's id, display name and version. `elgatoId` is the id the Stream Deck app knows the pack by. |
| `build.mjs` | Turns the SVGs into PNGs and packages them. |

## Build

Requires Node 22 or later.

```text
npm install
npm run build
```

This writes:

- `dist/truck-sim-<version>.jeffpack`: the file to import into AJeff
- `dist/truck-sim-<version>-png.zip`: the PNGs and `icons.json` on their own
- `dist/truck-sim-<version>.streamDeckIconPack`: the file to install in Stream Deck
- `dist/pack/`: the pack contents, unzipped
- `docs/contact-sheet.png`: the overview image above

The build stops with a list of problems if `icons.json` and the `icons` folder
disagree, for example an SVG with no entry or an entry with no SVG.

Build on Windows. Icons containing letters use Arial, and other systems
substitute a different font.

## Add or change an icon

1. Add or edit `icons/<category>/<name>.svg`. Keep the outer
   `<g fill="none" stroke="#rrggbb" …>` group: the build swaps that colour for
   grey to make the "off" version.
2. Add or update the icon's entry in `icons.json`. Add `"single": true` for an
   icon that should have no "off" version.
3. Run `npm run build` and check `docs/contact-sheet.png`.

## Release

1. Raise `version` in `pack.json` and commit.
2. Tag the commit `v<version>`, for example `v1.1.0`, and push the tag.

GitHub Actions builds the pack and attaches all three files to a new release. The
build fails if the tag and `pack.json` disagree.

## The `.jeffpack` format

A `.jeffpack` is a zip file with `pack.json` at its root and one folder per
category:

```text
pack.json
icons.json
lights/high-beam_on.png
lights/high-beam_off.png
…
```

AJeff reads `id` and `name` from `pack.json` and lists every PNG, JPEG or SVG
it finds in the category folders.
