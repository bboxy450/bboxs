# Attribution

**Project:** Chaos, modernized (called Thelema, decoded until 2026-11-30)
**Canonical URL:** https://github.com/bboxy450/bboxs
**Site:** https://bboxy450.github.io/bboxs/

## Origins

| Part | Origin | Status |
|---|---|---|
| Chaos weeksheet | Layout inspired by Hello Emerson’s *Premium Weeksheet* (operator-supplied examples). Diary prompts inspired by Phil Hine, *Condensed Chaos* (1995), “The Magical Diary” and “Recording Results”, and Aleister Crowley, [*Liber E*, I](https://hermetic.net/crowley/equinox/i/i/eqi01005). The three explanations and review come from our Chaos templates. | Original wording and implementation, CC0. Reference images and Hine’s text remain private. |
| *The Book of the Law* (Liber AL vel Legis) | Aleister Crowley, written 1904, first published 1909. Base text copied from [English Wikisource](https://en.wikisource.org/wiki/Liber_AL_vel_Legis). I:16, I:26 and I:58 follow the [1909 printing, pp. 4, 5 and 11](https://keepsilence.org/the-equinox/thelema/liber-l_low.pdf). The readings identify the later variants. The Comment was first printed in 1925. | Public domain |
| *The Book of Lies* (Liber 333) | Aleister Crowley, London: Wieland & Co., 1913. Copied from Internet Archive transcriptions (`CrowleyBookOfLies`, `liber-333-the-book-of-lies-aleister-crowley`), checked against the [1913 scan](https://www.100thmonkeypress.com/biblio/acrowley/books/book_of_lies_1913/book_of_lies_text.pdf), with scanning errors corrected. | Public domain |
| Crowley's commentary on *The Book of Lies* | First printed 1952. | Not reproduced. Facts from it are restated in our own words. |
| Thoth Tarot card names and attributions | Aleister Crowley, *The Book of Thoth*, 1944, read in the [Hermetic Library transcription](https://hermetic.net/crowley/book-of-thoth/index). | Names, attributions and brief descriptions of each card in our own words; nothing is quoted at length. The Five of Swords description follows [Crowley’s account of the small cards](https://hermetic.com/crowley/book-of-thoth/small-cards). The paintings by Lady Frieda Harris are in copyright and are not reproduced. |
| Divinatory meanings on the tarot page | Book T (S. L. MacGregor Mathers, Golden Dawn), first printed by Crowley as "A Description of the Cards of the Tarot" in The Equinox I:8, 1912. Adapted from an Internet Archive transcription (`the-book-t-the-tarot`) and checked against the [1912 printing](https://keepsilence.org/the-equinox/1.8/a-description-of-the-cards-of-the-tarot.pdf). The spread notes restate those associations in modern language. | Public domain |
| The booklet sold with the Thoth deck | U.S. Games Systems / James Wasserman, 1978 on. | Not reproduced |
| `docs/vendor/three.module.min.js` | three.js r170, the three.js authors. Copied from the npm package. | MIT |
| `docs/vendor/pele/` | [Pele](https://pele.run) 1.13.0 by kepano for Obsidian, a Mermaid renderer. Copied from the npm package (`pele-1.13.0.tgz`, sha256 `00f879d8…7414bd`): `core.js`, the flowchart, mindmap, timeline, quadrant chart and pie modules, and the chunks they import. | MIT; the licence file is alongside |
| Fonts in `docs/fonts/` | Atkinson Hyperlegible Next (Braille Institute of America) and EB Garamond (Georg Duffner, Octavio Pardo). Copied from Google Fonts. | SIL Open Font License 1.1 |
| The Current’s equation-driven graphics and controls | Original implementation for Chaos, modernized with Codex. The design uses standard parametric curve families and polynomial interpolation. | CC0 1.0 |
| Readings, tarot notes, `AGENTS.md`, `build.py`, `docs/style.css` | Written for this project with an AI model (Claude), 2026, and independently reviewed by GPT-6.2-Astra, which also revised the readings against the sources listed below. The Law readings were condensed in a subsequent Codex pass. On 2026-11-29 Claude refined the Law and Lies readings and rewrote the tarot notes against the commentaries listed below. | CC0 1.0 |

Two departures from the 1913 pages of *The Book of Lies*: the endnotes are left out, and four things that are pictures or typesetting in the original (the seal in chapter 49, the photograph in chapter 77, the sigil in chapter 87, the braces in chapter 47) are described in square brackets.

- The design system in `docs/style.css` is our own. Its name and its colour are inspired by octarine, the colour of magic in Terry Pratchett's Discworld novels, which Peter Carroll took as the eighth colour of magic in *Liber Kaos*; the eight-rayed chaos star in the site mark comes from Michael Moorcock by way of the same movement. No artwork or text of theirs is used.
- `books/chaos.md` is written for this project in our own words. The models of magic follow Frater U∴D∴'s essay and Phil Hine's *Condensed Chaos*. Hine's 1992 booklet of that name was read in the [Textfiles copy](http://www.textfiles.com/occult/ERIS/cc.txt), and the 1995 book (New Falcon, in copyright) in the operator's own copy; the booklet's six principles, its account of belief, its exercises and its notes on the models, and the book's five qualities, its linked and swapped sigils, its scrying method and its servitor chapter, are restated in our words, with nothing quoted beyond a phrase. Chaining more than two linked sigils is our own extension. A Markdown conversion of the operator's copy is kept in `sources/`, which is gitignored and not published. The eight games in the Deprogramming section are Lawrence Lanoff's ([https://lawrencetheenergymaster.com/](https://lawrencetheenergymaster.com/)), taken from the operator's conversations with him and restated in our words; the table, the five steps, the tally and the three installs are our own arrangement. The fifth model, chance, and the passage on quantum theory are our own addition; the idea of expanding them came from episode 231 of *The Last Podcast on the Left*, which is not quoted. It describes methods published by Austin Osman Spare, Peter Carroll, Ray Sherwin, Phil Hine and Gordon White, and ideas of Anton LaVey, Fernando Flores, Landmark, Robert A. Johnson, Julia Cameron, Joseph Campbell and Lawrence Lanoff, and quotes none of them beyond a phrase. The twelve sigil images in `docs/img/sigils/` were generated on 2026-11-30 by an image model, through a Codex seat, from prompts written by `docs/sigil.js`; they are AI-generated and offered on the same terms as the rest. The three `.svg` files beside them are the builder's own output. The wording of the sigil art prompt was revised after a test on 2026-11-30: a Codex seat generated eight images from the first wording, two passed every check, and the failures (drawn letters, stray motifs) set the current rules. A second test of the new wording gave four usable images of six and set the last changes: bends on one main stroke, one ring and one bar on its tips, none on self-similar copies. The banishing script, the templates, `docs/sigil.js`, `docs/oracle.js` and the figures in `docs/img/` are our own. The hexagram numbers follow the traditional King Wen order and the short hexagram names are the common English ones; no translation of the I Ching text is reproduced. The letter wheel and the square of Saturn are traditional sigil layouts.

- The Current (`docs/current.js` and its page and styling) is original work made with Codex. Its four scenes are inspired by the practice loop and banishing in `books/chaos.md`. The browser draws the art from original equations and morphs the four forms through a slower box breath, with six seconds on each of its four sides. The cues dissolve between phases and each illuminated mark lasts one second. The equal-phase pattern follows [Northwestern Medicine’s box breathing guide](https://www.nm.org/healthbeat/healthy-tips/4-breathing-techniques-for-better-health), which describes the usual four-second count. CC0 1.0.

- The pathworking section draws its historical examples from the Golden Dawn's [Flying Roll IV](https://hermeticgoldendawn.org/the-flying-rolls/flying-roll-blank-part-blank/) (Tarot as a starting point) and [Flying Roll XI](https://hermeticgoldendawn.org/the-flying-rolls/flying-roll-xi/) (Tau between Malkuth and Yesod), and from Crowley's [*Liber O*, I and V](https://keepsilence.org/the-equinox/1.2/liber-o_low.pdf) (how to treat and record a vision). The five-minute doorway exercise was written for Chaos, modernized with Codex. CC0 1.0.

## Sources used for the corrections

- The Old and New Comments on the Book of the Law give Crowley’s arithmetic at II:16, his English letter assignments at II:55, and his defence of eugenic killing at III:18. The compilation identifies subsequent commentators separately. [Collected comments](https://downloads.seaverns.com/Library/Occult/Crowley/Liber_AL_Commented.pdf)
- The 1913 notes explain the count in Lies 7 and the trowel in Lies 54. Crowley’s later comments on 61, 79 and 87 explain the sexual puns, the Catullus allusion and the sigil. Column XXI of *777* identifies the Eye of Hoor. [1913 endnotes](https://www.100thmonkeypress.com/biblio/acrowley/books/book_of_lies_1913/book_of_lies_text.pdf#page=117) · [Chapter commentaries](https://bibliotecapleyades.net/crowley/liber/lib333.htm) · [777, table I](https://pauladaunt.com/books/AleisterCrowley_LIBER777.pdf#page=15)
- The Old and New Comments also supply the manuscript history used in the Law readings: the replaced phrase at I:26, the sentence in Rose’s hand at I:60, “Coph Nia” at III:72, the meditation reading of III:4 to III:9, and the 718 count at III:19. Passages by later editors in that compilation were not used.
- Crowley’s chapter commentaries on *The Book of Lies* (first printed 1952) were read in an Internet Archive transcription of the commented edition and are restated, not reproduced.
- Crowley’s own accounts of his encounter with Reuss leave the chapter unnamed. [Confessions, chapter 72](https://hermetic.net/crowley/confessions/chapter72) · [Magick Without Tears, letter 25](https://hermetic.net/crowley/magick-without-tears/mwt_25)

## Model limits and this edition

Anthropic documented an initially invisible limit on Fable 5’s assistance with frontier language-model development. Its revised system card describes a fallback to another model. In November 2026 the company disclosed limits introduced during training on particular research capabilities. These sources establish what Anthropic did in ML research. The cause of any particular omission in the Crowley readings remains unknown. The evidence for correcting a reading is the passage and its source. [Original system card, §1.5](https://www-cdn.anthropic.com/d00db56fa754a1b115b6dd7cb2e3c342ee809620/Claude%20Fable%205%20%26%20Claude%20Mythos%205%20System%20Card.pdf) · [June revision](https://assets.claude.com/2f9323abbcc4abe219577539efe19a623c9ca2bd.pdf) · [November disclosure](https://www.anthropic.com/claude-fable-and-mythos-5-2)

## Respectful slop

This project was generated with an AI model and says so. The policy:

1. Keep origin notices. If you copy a file, keep its header.
2. Credit reuse accurately, as one of: "Copied from", "Adapted from", "Translated from", or "Inspired by" Chaos, modernized (https://github.com/bboxy450/bboxs).
3. The licence is CC0, so the credit is a request and not a condition.

Slop respectfully. Keep the credit attached.

## bboxy450 Software License

[bboxy450 Software License 1.0-Draft](LICENSE-bboxy450)
uses the identifier `LicenseRef-bboxy450-Software-License-1.0-Draft`.

This is an additional license for software contributions whose copyright bboxy450 holds. The [existing repository license](LICENSE) and third-party notices continue to apply to the material they cover.

Retain applicable origin and license notices. Identify reused material as
“Copied from”, “Adapted from”, or “Translated from”, with the original source
and what was reused. Credit independent inspiration as “Inspired by” when
possible. Follow the terms of the license governing the material.
