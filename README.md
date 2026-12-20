# Truck Sim icon pack for AJeff

76 button icons for Euro Truck Simulator 2 and American Truck Simulator, each
with a lit "on" and a grey "off" version, packaged for
[AJeff](https://github.com/ryerac/AJeff).

![Every icon in the pack](docs/contact-sheet.png)

## Install

1. Download the `.jeffpack` file from the
   [latest release](https://github.com/ryerac/ajeff-ETS2-IconPack/releases/latest).
2. In AJeff, open the **Icon Library** and choose **Import pack…**.
3. Pick the downloaded file. The pack appears in the **Pack** list as
   *Truck Sim (ETS2 / ATS)*.

Importing a newer version replaces the old one. Icons already placed on buttons
are unaffected, because AJeff keeps its own copy of each one.

## What is in the repository

| Path | Purpose |
| --- | --- |
| `icons/<category>/<name>.svg` | The artwork. One SVG per icon, drawn in its "on" colour on a 144×144 grid. |
| `icons.json` | Describes every icon: its category, what it does, and the matching input name in the game's `controls.sii`. |
| `pack.json` | The pack's id, display name and version. |
| `build.mjs` | Turns the SVGs into PNGs and zips them into a `.jeffpack`. |

`icons.json` is the quickest way to find the icon for a game function:

```json
{ "name": "high-beam", "category": "lights", "label": "High beam headlights", "function": "hblight" }
```

## Build

Requires Node 22 or later.

```
npm install
npm run build
```

This writes:

- `dist/truck-sim-<version>.jeffpack`: the file to import into AJeff
- `dist/pack/`: the same contents, unzipped
- `docs/contact-sheet.png`: the overview image above

The build stops with a list of problems if `icons.json` and the `icons` folder
disagree, for example an SVG with no entry or an entry with no SVG.

Build on Windows. Icons containing letters use Arial, and other systems
substitute a different font.

## Add or change an icon

1. Add or edit `icons/<category>/<name>.svg`. Keep the outer
   `<g fill="none" stroke="#rrggbb" …>` group: the build swaps that colour for
   grey to make the "off" version.
2. Add or update the icon's entry in `icons.json`.
3. Run `npm run build` and check `docs/contact-sheet.png`.

## Release

1. Raise `version` in `pack.json` and commit.
2. Tag the commit `v<version>`, for example `v1.1.0`, and push the tag.

GitHub Actions builds the pack and attaches the `.jeffpack` to a new release.
The build fails if the tag and `pack.json` disagree.

## The `.jeffpack` format

A `.jeffpack` is a zip file with `pack.json` at its root and one folder per
category:

```
pack.json
icons.json
lights/high-beam_on.png
lights/high-beam_off.png
…
```

AJeff reads `id` and `name` from `pack.json` and lists every PNG, JPEG or SVG
it finds in the category folders.
