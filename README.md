# Mindmap

Neat ideas from every corner, one glass pebble each. Read a pearl, collect it, and light up the map.

Live at https://updownupdown.github.io/mindmap/. Every push to `main` publishes it.

## How it's put together

There's no build step for the app: plain HTML, CSS and JavaScript modules.

| Where | What |
| --- | --- |
| `data/catalog.txt` | The map: 12 categories, their groups, and one line for each pearl |
| `pearls/<id>.html` | The text of a pearl. A pearl without a file shows on the map as not written yet |
| `demos/<name>.js` | Things to try inside a pearl |
| `photos/`, `data/photos.txt` | Photos from Wikimedia Commons, with their credits |
| `data/questions.json` | Guess questions reworded for “Test me”, where they need their pearl to make sense (`null` leaves one out) |
| `data/bench.txt` | Spare ideas that didn't make the first 250 |
| `tools/build.py` | Cuts the pebbles to fit, and writes `data/pearls.json` |
| `tools/search.py` | Gathers the pearls’ text into `data/search.json` for the search. The publishing job runs it; run it yourself to try the search locally |
| `tools/icons.mjs` | Draws the logo and the app icons with the app's own glass (needs Playwright) |
| `app/` | The app itself. `app/shader.js` holds the programs that light the glass, and `app/aura.js` the faint light behind whatever is being read |

## Add or write a pearl

1. To add one, put a line in `data/catalog.txt` under its group: `Title | Wikipedia article | second category | one-line hook`.
2. To write one, add `pearls/<id>.html`. The id is the title in lower case with dashes. Two short intro paragraphs come first, then the idea in full. Links to other pearls go on the last line, in `data-near`. `app/pearl.js` lists what a pearl can hold.
3. Run `python3 tools/build.py` (needs numpy), and commit what changed.

A pebble's streaks come from its id, so they stay the same when the map grows, though its place can shift. The layout has been tried with 500 pearls: `python3 tools/build.py --copies 2`.

Pushing a change to the catalog or to `data/photos.txt` runs a job that looks up every article on Wikipedia and fetches new photos.

## Credits

Articles come from Wikipedia, under CC BY-SA 4.0. Photo credits are in `photos/credits.json` and beside each photo. The typeface is Outfit, under the SIL Open Font License.
