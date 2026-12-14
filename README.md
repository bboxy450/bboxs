# Chaos, modernized

Chaos magic as a working practice, built on plain readings of its sources.

Aleister Crowley's *Book of the Law* (1904) and *Book of Lies* (1913), complete, with a straight adult reading beside every verse and the Thoth Tarot tied in.

**Read it: https://bboxy450.github.io/bboxs/**

## What is here

| File | What it is |
|---|---|
| `books/law.md` | Liber AL vel Legis: 220 verses and the Comment, each with its reading |
| `books/lies.md` | Liber 333: chapters 0 to 91, each with its reading |
| `books/tarot.md` | The 78 Thoth cards in plain words |
| `books/about.md` | The front page |
| `books/chaos.md` | The practice page: deprogramming, banishing, sigils, divination, the five models, a first month, templates. Built to `docs/chaos.html` with charts and two small tools |
| `docs/current.js` | Draws The Current, a visual companion to the Chaos practice page at `docs/current.html` |
| `docs/charts.js` | Draws each ` ```mermaid ` block on a notes page as an SVG chart (flowchart, mindmap, timeline, quadrant or pie), using Pele vendored in `docs/vendor/pele/` |
| `docs/img/` | Hand-drawn SVG figures for the notes page. Each carries its own light and dark colours. Placed with `![alt](img/name.svg)` |
| `docs/oracle.js` | The two oracles on that page: a Thoth draw that links to the tarot notes, and a three-coin I Ching cast with the King Wen table |
| `docs/sigil.js` | The sigil builder on that page: sentence to letters to a path on a letter wheel or a 3 × 3 square, drawn as SVG. Written by hand, no dependencies |
| `AGENTS.md` | The rules the readings were written under. Read it before adding or changing one |
| `build.py` | Builds the site into `docs/*.html`. Python 3, no dependencies |
| `docs/void.js` | The front-page figure, three paths on the Lorenz attractor over the chaos star (three.js, vendored in `docs/vendor/`), written by hand |
| `docs/` | The built site, served by GitHub Pages. `docs/style.css` is written by hand and holds the Octarine design system, its five rules at the top; light and dark themes follow the device |

The Markdown is the source. Each entry is a heading, the original as a blockquote, the reading as ordinary paragraphs, and an optional `Tarot:` line:

```markdown
### I:3

> Every man and every woman is a star.

Each person is a star with a path of their own.

Tarot: The Star
```

## Change it

Edit a `.md` file, then:

```sh
python3 build.py
```

The build exits 1 if a verse is missing either column, if the verse counts are wrong (66, 79, 75; chapters 0 to 91), or if a `Tarot:` line names a card that is not in `books/tarot.md`.

## The readings

Claude drafted the readings from the books and Crowley’s commentaries. GPT-6.2-Astra independently reviewed every entry and revised the commentary against the sources. A further Claude pass refined all three pages against Crowley’s Old and New Comments, his Book of Lies commentary and The Book of Thoth. This edition reads magick as mental and bodily practice. Readers can compare our interpretation with the text alongside it. Riddles nobody has solved are marked as unsolved. Corrections are welcome: open an issue or a pull request against the Markdown.

## Rights

The two original texts are in the public domain. The project’s readings, code and design are CC0. The bundled fonts and three.js retain their own licences. [Sources, editions and licences](ATTRIBUTION.md)
