# Mindmap

A curated map of psychology on Wikipedia, as an installable web app.

- **Trails.** Get from one idea to another by following the links in the articles themselves, in as few steps as you can. There's a new trail every day, and free trails of any length.
- **The map.** Every article is a star, grouped into realms (memory, perception, social psychology, therapies, the pioneers and more). Stars you meet light up, stars you read shine, and the links between them draw your constellations.
- **The library and reader.** Each article, pruned to its prose, with the links that lead elsewhere on the map picked out in their realm's colour. Articles can be saved for offline reading.

Live at https://updownupdown.github.io/mindmap/

## How the map is made

`data/concepts.txt` lists the articles, grouped into realms. `tools/build-graph.mjs` reads each one from Wikipedia (redirects resolved, lead, short description, picture, and the links the article's own text makes to the other listed articles) and writes `data/graph.json` and a report, `data/report.md`. Links are read from the wikitext with templates, tables, pictures and footnotes taken out, so navigation boxes and sidebars, which link everything to everything, don't count. The reader strips the same parts and opens each article at the revision the map was built from, so the links you see match the graph.

The **Build the map** workflow runs the builder when the list changes, every Monday, and by hand, then publishes. The **Deploy** workflow publishes the site on every push to `main`.

No build step and no dependencies: plain ES modules in `app/`, a service worker for offline use, and the Outfit typeface (SIL Open Font License, `fonts/`).

Article text is from Wikipedia, available under CC BY-SA 4.0.
