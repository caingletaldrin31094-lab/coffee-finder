# Coffee Finder

A café finder for the Philippines: search by café, city or town, tap an area, and see cafés on a map.

## What's inside

| File | What it does |
| --- | --- |
| `index.html` | The page itself: header, hero, map, areas, how it works, membership |
| `css/styles.css` | Colours, fonts and layout. Brand colours are at the top |
| `js/app.js` | Map, search, "Near me", area chips, dark mode |
| `data/cafes.js` | The list of areas and cafés. **Edit this to add or change cafés** |
| `assets/ph-outline.js` | A backup outline of the Philippines, used only if map tiles can't load |

No build step and no installs: these are plain files that any web host can serve.

## Try it on your computer

Double-click `index.html` to open it in your browser. You need internet for the fonts and the map.

## Live site

Hosted free on GitHub Pages from the `main` branch: https://caingletaldrin31094-lab.github.io/coffee-finder/ (once Pages is turned on in Settings → Pages).
Every change pushed to `main` goes live within a minute or two.

## Add or change a café

Open `data/cafes.js`, copy one café entry, change the name, city, area, latitude/longitude, tags, hours and price, and save.
To get a café's latitude and longitude, right-click it in Google Maps and click the numbers at the top of the menu.

All cafés in the file right now are **sample placeholders** (`"placeholder": true`). Replace them with real, verified cafés before launch.

## Look

White background with espresso brown, coffee bean dividers, cup icons and a loyalty stamp card. The moon button switches to a dark roast mode. Colours are at the top of `css/styles.css`.

## Map

The map uses Leaflet with free CARTO Positron basemaps built on OpenStreetMap data, so there's no Google Maps bill.
For heavy traffic later, switch to a paid tile plan (e.g. CARTO, MapTiler or Stadia) by changing `tileUrl` in `js/app.js`.

## Roadmap

- Phase 1, done in this rebuild: landing page, search, area chips, map with pins, directions, dark mode, membership teaser.
- Phase 2: real café database, real photos, café profile pages, filters, custom domain.
- Phase 3: accounts (Google and email sign-in), saved cafés, reviews.
- Phase 4: Coffee Finder Plus and an Android app with Google Play Billing.
