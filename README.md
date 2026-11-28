# Thelema, decoded

Aleister Crowley's *Book of the Law* (1904) and *Book of Lies* (1913), complete, with a straight adult reading beside every verse and the Thoth Tarot tied in.

**Read it: https://bboxy450.github.io/bboxs/**

## What is here

| File | What it is |
|---|---|
| `books/law.md` | Liber AL vel Legis: 220 verses and the Comment, each with its reading |
| `books/lies.md` | Liber 333: chapters 0 to 91, each with its reading |
| `books/tarot.md` | The 78 Thoth cards in plain words |
| `books/about.md` | The front page |
| `AGENTS.md` | The rules the readings were written under. Read it before adding or changing one |
| `build.py` | Turns the four files above into `docs/*.html`. Python 3, no dependencies |
| `docs/void.js` | The front-page animation (three.js, vendored in `docs/vendor/`), written by hand |
| `docs/` | The built site, served by GitHub Pages. `docs/style.css` is written by hand; light and dark themes follow the device |

The Markdown is the source. Each entry is a heading, the original as a blockquote, the reading as ordinary paragraphs, and an optional `Tarot:` line:

```markdown
### I:3

> Every man and every woman is a star.

The core claim of Thelema in eight words. ...

Tarot: The Star
```

## Change it

Edit a `.md` file, then:

```sh
python3 build.py
```

The build exits 1 if a verse is missing either column, if the verse counts are wrong (66, 79, 75; chapters 0 to 91), or if a `Tarot:` line names a card that is not in `books/tarot.md`.

## The readings

They were written with an AI model (Claude) from the public-domain texts and from Crowley's own commentaries and autobiography. They are one reading, not an official one. Riddles nobody has solved are marked as unsolved. Corrections are welcome: open an issue or a pull request against the Markdown.

## Rights

The two original texts are in the public domain. Everything else here is CC0. See [ATTRIBUTION.md](ATTRIBUTION.md).
