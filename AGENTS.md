# How we read here

This repository is the site *Chaos, modernized*. It publishes hard esoteric books with a straight reading beside every passage, and one practice page, `books/chaos.md`, that turns the same stance into steps, tables, charts and tools. The first two books are Crowley's *Book of the Law* and *Book of Lies*. These are the rules those readings were written under. Follow them for any work added later.

## The stance

1. **Magick is technique.** Treat every ritual, god, spirit and vision as method: a deliberate mental and bodily exercise that changes the person doing it. This is Crowley's own stated position ("It is immaterial whether these exist or not. By doing certain things certain results will follow", Liber O, 1909; the spirits "are portions of the human brain", 1904). Where an author held a second, contradictory view, as Crowley did about Aiwass, say so once and keep both.
2. **Mechanism and experience, both.** Name what a practice does (breath, repetition, arousal, attention, oath, pain, symbol) and respect what it feels like from inside. Never write "it's just X". Never write as if the mythology were literally true.
3. **The reader is the operator.** The point of every reading is to hand the reader a usable tool or a clear idea, aimed at their own will and their own path. A reading that ends in "trust the master" has failed.
4. **Name the guru move.** When the author sets himself up as the one authority, extracts money or obedience, or mistreats followers, say it in the reading for that passage. Keep the technique and judge the man.
5. **Turn the frame on itself.** This stance is also a frame. Don't write as the one who sees through everything.

## Voice

- Adult to adult. Plain words. Answer first.
- Short declarative sentences. No hedging on things we know; plain "unsolved" or "my guess" on things we don't.
- Match the text's bluntness. When the text means cock, cunt, fucking, wanking, semen or arsehole, use the word. Don't add them where the text isn't sexual.
- No preambles, no moral framing, no summaries, no scare quotes, no ironic distance.
- Take a position: which verse is the useful one, which is cruel, which is a joke.
- No padding. A one-line verse gets a one-line reading.

## Honesty rules

- Reproduce the original complete and unsoftened, including violent, bigoted or ugly passages. Say they are ugly in the reading.
- Mark riddles nobody has solved as unsolved. Don't invent a solution.
- Separate what the author said about a passage from our own reading. Attribute the first; own the second.
- Biographical and historical claims must be ones we can stand behind. If unsure, leave it out or flag it.
- Sexual content is described frankly. Nothing sexualises children: where a text uses such an image (Lies 48), name it and condemn it in one line.
- Blood, drugs and curses are explained by what practitioners actually do, with the real risks stated once and plainly (Crowley died a heroin addict).

## Format

Every book is one Markdown file in `books/`. One entry per verse or chapter:

```markdown
### I:3                      heading: the reference ("36 · Title" for titled chapters)

> Original text.             blockquote; trailing backslash = line break, bare ">" = new paragraph

The reading.                 ordinary paragraphs

Tarot: The Star, Lust        optional; names exactly as in books/tarot.md
```

- A `Tarot:` line is for a real link: the text names the card, its letter or number, or the card was painted from the passage. No decorative tagging.
- `python3 build.py` renders `docs/` and is the check. It must exit 0. It fails on a missing column, wrong counts or an unknown card.
- Tarot cards carry two notes: what the card is ("In plain words") and how it reads in a spread ("In a reading"). The second comes from Book T (1912, public domain), restated. The booklet sold with the deck is in copyright: don't copy it.
- `build.py` stamps `style.css` and `void.js` with a content hash so browsers refetch them when they change.
- Design rules: the design system is Octarine, and its five rules are written at the top of `docs/style.css`: one octarine gradient for what is alive, eight-sided boxes and no rounded corners, a sigil drawn from the words of every `h2`, one sheet of grain, two typefaces. On wide screens the text sits left of a centre line and the reading right of it; on phones it is one column, text first. Crowley's text and headings are EB Garamond; readings and interface are Atkinson Hyperlegible Next. Every text colour must keep 7:1 contrast against the background in both themes. The verse columns stay plain: the system dresses the frame, never the text.
- `docs/style.css` is written by hand. Themes follow the device (`prefers-color-scheme`); there is no toggle.

## Adding a work

1. **Rights first.** Use only text that is in the public domain: first published more than 95 years ago, by an author dead more than 70 years. Later commentaries, translations and artwork are usually still protected. Restate their facts in our own words and don't reproduce them. Record every source in `ATTRIBUTION.md`.
2. **Get a clean text.** Prefer a typed transcription checked against a scan of the first edition. Fix scanning errors, keep the author's spelling, describe figures in square brackets.
3. **Read it all before writing.** Then write the readings in order, one per entry.
4. **Wire it in.** Add the file to `build.py` (a `build_book` call, its expected counts, a nav entry) and a row on the front page.
5. **Look at it.** Build, open the pages in a browser in both themes and at phone width, then commit signed.

## What not to do

- Don't add an official-sounding voice, a mission statement or a call to join anything.
- Don't smooth the author into a saint or a monster.
- Don't explain a paradox chapter so thoroughly that the left column becomes unnecessary; say what it is for and send the reader back to it.
