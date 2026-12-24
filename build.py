#!/usr/bin/env python3
# Chaos, modernized: https://github.com/bboxy450/bboxs
# Builds docs/*.html from books/*.md. No dependencies. Run: python3 build.py
# Released under CC0. If you reuse this, please keep a credit and a link:
# https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md
"""
The books and practice come from Markdown. The Current is a visual companion.

books/law.md, books/lies.md   one entry per verse or chapter:
    ### I:57                  heading: the reference (Lies: "36 · Title")
    > original text           blockquote: the text as published; a trailing
    > next line\\              backslash keeps a line break, a bare ">" starts
    >                         a new paragraph
    Plain words.              everything else: the decoded reading
    Tarot: The Star, Lust     optional: Thoth cards, named as in tarot.md
books/tarot.md                tables of the 78 cards
books/about.md                the front page
books/chaos.md                the practice page: prose, tables, charts, two tools

The build fails (exit 1) if a verse is missing either column, if the verse
counts are wrong, or if a Tarot line names a card that is not in tarot.md.
"""
import html, re, sys
from pathlib import Path

ROOT = Path(__file__).parent
SRC, OUT = ROOT / 'books', ROOT / 'docs'
REPO = 'https://github.com/bboxy450/bboxs'
CREDIT = ('<!-- Chaos, modernized. Source and credit: ' + REPO +
          '/blob/main/ATTRIBUTION.md. CC0; a credit and link back are asked for. -->')
errors = []


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def inline(s, page=''):
    """Escape, curl the quotes, then *em*, **strong**, [text](url), verse refs."""
    s = html.escape(s, quote=False)
    s = re.sub(r'"([^"]*)"', r'“\1”', s).replace("'", '’')
    s = re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+)\)', r'<a href="\2">\1</a>', s)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'\*(.+?)\*', r'<em>\1</em>', s)
    law = '' if page == 'law' else 'law.html'
    lies = '' if page == 'lies' else 'lies.html'
    s = re.sub(r'\b(I{1,3}):(\d+)\b', rf'<a href="{law}#\1-\2">\1:\2</a>', s)
    if page != 'law':
        s = re.sub(r'\b([Cc]hapter) (\d+)\b', rf'<a href="{lies}#c\2">\1 \2</a>', s)
    return s


def prose(lines, page=''):
    """Paragraphs, ## and ### headings, - and 1. lists, | tables |, ![images](x.svg "caption")
    (several in a row make a gallery),
    ``` blocks and ```mermaid charts."""
    out, para, items, steps, rows, imgs, code, lang = [], [], [], [], [], [], None, ''
    image = re.compile(r'!\[([^\]]*)\]\(([\w./-]+)(?: "([^"]*)")?\)')

    def flush():
        if para:
            out.append('<p>' + inline(' '.join(para), page) + '</p>')
            para.clear()
        if items:
            out.append('<ul>' + ''.join(f'<li>{inline(i, page)}</li>' for i in items) + '</ul>')
            items.clear()
        if steps:
            out.append('<ol>' + ''.join(f'<li>{inline(i, page)}</li>' for i in steps) + '</ol>')
            steps.clear()
        if len(imgs) == 1 and not imgs[0][2]:
            out.append(f'<figure class="fig"><img src="{imgs[0][1]}" alt="{html.escape(imgs[0][0])}" loading="lazy"></figure>')
        elif imgs:
            out.append('<div class="figs">' + ''.join(
                f'<figure><img src="{src}" alt="{html.escape(alt)}" loading="lazy"><figcaption>{inline(cap or "", page)}</figcaption></figure>'
                for alt, src, cap in imgs) + '</div>')
        imgs.clear()
        if rows:
            head, body = rows[0], [r for r in rows[1:] if not set(''.join(r)) <= set('-: ')]
            out.append('<div class="tbl"><table><thead><tr>' + ''.join(f'<th>{inline(c, page)}</th>' for c in head)
                       + '</tr></thead><tbody>' + ''.join(
                           '<tr>' + ''.join(f'<td>{inline(c, page)}</td>' for c in r) + '</tr>' for r in body)
                       + '</tbody></table></div>')
            rows.clear()

    for l in lines:
        if code is not None:
            if l.startswith('```'):
                text = html.escape('\n'.join(code), quote=False)
                out.append(f'<pre class="mermaid">{text}</pre>' if lang == 'mermaid' else f'<pre><code>{text}</code></pre>')
                code = None
            else:
                code.append(l)
        elif l.startswith('```'):
            flush()
            code, lang = [], l[3:].strip()
        elif l.startswith('|'):
            if not rows:
                flush()
            rows.append([c.strip() for c in l.strip().strip('|').split('|')])
        elif image.fullmatch(l):
            if not imgs:
                flush()
            imgs.append(image.fullmatch(l).groups())
        elif re.match(r'\d+\. ', l):
            steps.append(l.split('. ', 1)[1])
        elif l.startswith('### '):
            flush()
            out.append(f'<h3 id="{slug(l[4:])}">{inline(l[4:], page)}</h3>')
        elif l.startswith('## '):
            flush()
            out.append(f'<h2 id="{slug(l[3:])}">{inline(l[3:], page)}</h2>')
        elif l.startswith('- '):
            items.append(l[2:])
        elif not l.strip():
            flush()
        else:
            para.append(l.strip())
    flush()
    return '\n'.join(out)


def read_book(name):
    """-> title, subtitle, intro lines, sections [(title, intro lines, entries)]."""
    title, intro, sections, entry = '', [], [], None
    target = intro
    for l in (SRC / f'{name}.md').read_text(encoding='utf-8').split('\n'):
        if l.startswith('# '):
            title = l[2:]
        elif l.startswith('## '):
            sections.append((l[3:], [], []))
            target, entry = sections[-1][1], None
        elif l.startswith('### '):
            if not sections:
                sections.append(('', [], []))
            entry = {'head': l[4:], 'quote': [], 'body': [], 'cards': []}
            sections[-1][2].append(entry)
        elif entry is None:
            target.append(l)
        elif l.startswith('>'):
            entry['quote'].append(l[1:].strip())
        elif l.startswith('Tarot:'):
            entry['cards'] = [c.strip() for c in l[6:].split(',') if c.strip()]
        else:
            entry['body'].append(l)
    return title, intro, sections


def read_tarot():
    """-> intro lines, suits [(heading, [card dict])], cards by name."""
    intro, suits, cards, cols = [], [], {}, None
    for l in (SRC / 'tarot.md').read_text(encoding='utf-8').split('\n'):
        if l.startswith('## '):
            suits.append((l[3:], [], []))
            cols = None
        elif l.startswith('|'):
            cells = [c.strip() for c in l.strip().strip('|').split('|')]
            if cols is None:
                cols = [c.lower() for c in cells]
            elif not set(cells[0]) <= set('-: '):
                card = dict(zip(cols, cells))
                card['refs'] = []
                suits[-1][1].append(card)
                cards[card['card']] = card
        elif not l.startswith('# '):
            (suits[-1][2] if suits else intro).append(l)
    return intro, suits, cards


def quote_html(lines):
    paras, cur = [], []
    for l in lines + ['']:
        if not l:
            if cur:
                paras.append('<p>' + '<br>'.join(cur) + '</p>')
                cur = []
        else:
            cur.append(inline(l[:-1].rstrip() if l.endswith('\\') else l))
    return '\n'.join(paras)


def entry_html(e, page, cards):
    head = e['head']
    if page == 'law':
        title = ''
        if ':' in head:
            ident, num, label = head.replace(':', '-'), head, 'AL ' + head
        else:
            ident, num, label = 'comment', '✦', 'AL, the Comment'
    else:
        n, _, title = head.partition(' · ')
        ident, num, label = 'c' + n, n, 'Lies ' + n
    body = prose(e['body'], page)
    if not e['quote'] or not body:
        errors.append(f'{page} {head}: needs both the original and the reading')
    chips = []
    for c in e['cards']:
        if c not in cards:
            errors.append(f'{page} {head}: unknown card "{c}"')
            continue
        cards[c]['refs'].append((f'{page}.html#{ident}', label))
        chips.append(f'<a href="tarot.html#{slug(c)}">{html.escape(c)}</a>')
    if chips:
        body += f'\n<p class="t">Tarot: {", ".join(chips)}</p>'
    t = f'<h3>{inline(title)}</h3>' if title else ''
    return (f'<article class="v" id="{ident}">\n<header><a class="n" href="#{ident}" aria-label="{html.escape(label)}, link to this place">{num}</a>{t}</header>\n'
            f'<blockquote class="o">\n{quote_html(e["quote"])}\n</blockquote>\n<div class="d">\n{body}\n</div>\n</article>')


STAR = 'M0 -22L0 -100M0 -100l12 23M0 -100l-12 23M16 -16L71 -71M71 -71l-8 25M71 -71l-25 8M22 0L100 0M100 0l-23 12M100 0l-23 -12M16 16L71 71M71 71l-25 -8M71 71l-8 -25M0 22L0 100M0 100l-12 -23M0 100l12 -23M-16 16L-71 71M-71 71l8 -25M-71 71l25 -8M-22 0L-100 0M-100 0l23 -12M-100 0l23 12M-16 -16L-71 -71M-71 -71l25 8M-71 -71l8 25'  # the chaos star: eight arrows from one centre
MARK = f'<svg class="mark" viewBox="-110 -110 220 220" aria-hidden="true"><circle r="12"/><path d="{STAR}"/></svg>'
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-130 -130 260 260'%3E"
        "%3Cpath d='M-80-130H80L130-80V80L80 130H-80L-130 80V-80Z' fill='%2306030d'/%3E"
        f"%3Cpath d='{STAR}' fill='none' stroke='%23d6f552' stroke-width='13'/%3E%3C/svg%3E")


def sigil():
    """The front-page figure when WebGL is off: the chaos star, still."""
    return ('<div class="stage"><svg class="sigil" viewBox="-212 -212 424 424" fill="none" aria-hidden="true">'
            f'<circle r="196"/><circle r="22"/><path class="hex" transform="scale(1.9)" d="{STAR}"/></svg></div>')


def stamp(f):
    """A short content hash, so browsers refetch a file when it changes."""
    import hashlib
    return f'{f}?v={hashlib.sha256((OUT / f).read_bytes()).hexdigest()[:10]}'


def page(name, title, desc, main, module=''):
    nav = ''.join(f'<a href="{f}.html"{" aria-current=page" if f == name else ""}>{t}</a>'
                  for f, t in (('chaos', 'Chaos'), ('weeksheet', 'Weeksheet'), ('current', 'The Current'), ('law', 'Book of the Law'), ('lies', 'Book of Lies'), ('tarot', 'Tarot')))
    script = f'\n<script type="module" src="{stamp("void.js")}"></script>' if name == 'index' else ''
    for m in dict.fromkeys(['sigil.js'] + module.split()):  # sigil.js draws the heading sigils on every page
        script += f'\n<script type="module" src="{stamp(m)}"></script>'
    if name == 'weeksheet':
        script += f'\n<link rel="stylesheet" href="{stamp("weeksheet.css")}">'
    motto = '' if name == 'current' else '<p class="motto">Nothing is true, everything is permitted. The map is not the territory.</p>\n'
    doc = f'''<!doctype html>
<html lang="en">
{CREDIT}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{html.escape(desc)}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{html.escape(desc)}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#06030d" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#f3eee3" media="(prefers-color-scheme: light)">
<link rel="icon" href="{ICON}">
<link rel="preload" href="fonts/atkinson.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/garamond.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{stamp("style.css")}">{script}
<a class="skip" href="#main">Skip to content</a>
<nav class="top" aria-label="Site"><a class="home" href="index.html" aria-label="Chaos, modernized: home">{MARK}<span>Chaos, modernized</span></a><div>{nav}</div></nav>
<main id="main" class="{name}">
{main}
</main>
<footer>{motto}<p>Original texts are in the public domain. Readings, code and design are CC0. <a href="{REPO}">Source on GitHub</a></p></footer>
</html>
'''
    (OUT / f'{name}.html').write_text(doc, encoding='utf-8')


def build_book(name, cards, desc):
    title, intro, sections = read_book(name)
    entries = [e for s in sections for e in s[2]]
    if name == 'law':
        index = '<nav class="jump">' + ''.join(
            f'<a href="#{slug(s[0])}">{html.escape(s[0].replace("Chapter ", "").replace(" · ", " "))}</a>' for s in sections) + '</nav>'
    else:
        index = '<nav class="jump nums">' + ''.join(
            f'<a href="#c{e["head"].split(" ")[0]}" title="{html.escape(e["head"].partition(" · ")[2])}">'
            f'{e["head"].split(" ")[0]}</a>' for e in entries) + '</nav>'
    out = [f'<header class="book"><h1>{html.escape(title)}</h1>\n{prose(intro, name)}\n{index}</header>']
    for stitle, sintro, ents in sections:
        if stitle:
            of, _, big = stitle.rpartition(' · ')
            of = f'<p class="of">{html.escape(of)}</p>' if of else ''
            out.append(f'<section class="chapter" id="{slug(stitle)}"><h2>{html.escape(big)}</h2>{of}\n{prose(sintro, name)}</section>')
        out.append('<div class="cols" aria-hidden="true"><span>The text</span><span>What it means</span></div>')
        out += [entry_html(e, name, cards) for e in ents]
    page(name, f'{title}, decoded', desc, '\n'.join(out))
    return sections


def build_tarot(intro, suits):
    out = [f'<header class="book"><h1>The Thoth Tarot</h1>\n{prose(intro, "tarot")}\n<nav class="jump">'
           + ''.join(f'<a href="#{slug(h)}">{html.escape(h.split(" · ")[0])}</a>' for h, _, _ in suits) + '</nav></header>']
    for heading, cs, text in suits:
        if not cs:
            out.append(f'<section class="howto" id="{slug(heading)}"><h2>{html.escape(heading)}</h2>\n{prose(text, "tarot")}</section>')
            continue
        suit, _, rules = heading.partition(' · ')
        rules = f'<p class="of">{html.escape(rules.replace(" · ", ", ").capitalize())}</p>' if rules else ''
        out.append(f'<section class="suit" id="{slug(heading)}"><h2>{html.escape(suit)}</h2>{rules}</section>\n'
                   f'<div class="deck {slug(suit.replace("The ", ""))}">')
        for c in cs:
            no = c.get('no.') or c['card'].split(' ')[0]
            sub = ', '.join(x for x in (c.get('title'), c.get('letter'), c.get('rules')) if x)
            refs = ', '.join(f'<a href="{h}">{html.escape(l)}</a>' for h, l in c['refs'])
            refs = f'<p class="refs">{refs}</p>' if refs else ''
            out.append(f'<article class="card" id="{slug(c["card"])}"><b>{html.escape(no)}</b>'
                       f'<h3>{html.escape(c["card"])}</h3><p class="sub">{html.escape(sub)}</p>'
                       f'<p>{inline(c["in plain words"], "tarot")}</p>'
                       f'<p class="rd"><i>In a reading.</i> {inline(c["in a reading"], "tarot")}</p>{refs}</article>')
        out.append('</div>')
    page('tarot', 'The Thoth Tarot in the Book of the Law and the Book of Lies',
         'All 78 Thoth cards: what each means, how it reads in a spread, and every verse of the Book of the Law and chapter of the Book of Lies that points at it.',
         '\n'.join(out))


def build_index():
    lines = (SRC / 'about.md').read_text(encoding='utf-8').split('\n')
    title = lines[0][2:]
    cut = next(i for i, l in enumerate(lines) if l.startswith('## '))
    rows = ''.join(f'<a class="row" href="{f}.html"><span class="rt">{t}</span><span class="rd">{d}</span><span class="rc">{n}</span></a>' for f, n, t, d in (
        ('chaos', 'the practice', 'Chaos', 'Deprogramming, banishing, sigils, divination, the five models, a first month, and templates to copy.'),
        ('weeksheet', 'printable diary', 'Chaos weeksheet', 'A week of practice, one ritual and the results. Seven three-card readings on the back.'),
        ('current', 'the visual practice', 'The Current', 'Four movements from the Chaos practice, drawn for a daily return.'),
        ('law', '220 verses', 'The Book of the Law', 'Liber AL vel Legis, 1904. Three chapters on love, joy and force.'),
        ('lies', '92 chapters', 'The Book of Lies', 'Liber 333, 1913. Paradoxes, working rituals, sex jokes and love letters.'),
        ('tarot', '78 cards', 'The Thoth Tarot', 'What each card means, how it reads in a spread, and every verse that points at it.')))
    main = (f'<header class="hero"><div><h1>{html.escape(title)}</h1>\n{prose(lines[1:cut])}'
            f'<p class="law">Nothing is true, everything is permitted.</p></div>{sigil()}</header>\n'
            f'<nav class="rows">{rows}</nav>\n<div class="about">\n{prose(lines[cut:])}\n</div>')
    page('index', 'Chaos, modernized: chaos magic as a practice, with Crowley and the Thoth Tarot in plain words',
         'Chaos magic as a working practice: banishing, sigils, divination, templates. With Aleister Crowley\'s Book of the Law and Book of Lies in plain words and the Thoth Tarot.', main)


SIGIL = '''<form id="sigil" class="sigil" onsubmit="return false">
<label>Statement of intent <input name="intent" type="text" value="I sleep seven hours a night" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
<div class="sigil-opts">
<label>Layout <select name="mode"><option value="wheel">Letter wheel</option><option value="kamea">Square of Saturn</option><option value="rows">Plain 3 × 3 square</option></select></label>
<label><input name="vowels" type="checkbox" checked> Drop vowels</label>
<label><input name="repeats" type="checkbox" checked> Drop repeats</label>
<label><input name="smooth" type="checkbox"> Curve the strokes</label>
<label><input name="guides" type="checkbox" checked> Show the layout</label>
<label>Self-similar <select name="depth"><option value="0">Off</option><option value="1">1 level</option><option value="2">2 levels</option><option value="3">3 levels</option></select></label>
</div>
<div class="sigil-out" aria-live="polite"><noscript>The builder needs JavaScript. The hand method above needs a pen.</noscript></div>
<div class="tbl"><table class="sigil-log"></table></div>
<button type="button" class="sigil-save">Save as SVG</button>
<h4>A prompt for an artist</h4>
<div class="sigil-opts">
<label>Style <select name="style"><option value="brush">Ink and brush</option><option value="pen">Fine pen, automatic drawing</option><option value="woodcut">Woodcut</option><option value="stone">Cut in stone</option><option value="neon">Neon line</option><option value="chalk">Chalk on slate</option><option value="wax">Sealing wax</option></select></label>
<label>For <select name="target"><option value="image">An image model</option><option value="svg">An LLM, as SVG</option></select></label>
</div>
<label>Prompt <textarea name="prompt" rows="12" readonly spellcheck="false"></textarea></label>
<button type="button" class="sigil-copy">Copy the prompt</button>
</form>'''


ORACLE = '''<div id="oracle" class="sigil oracle">
<div class="sigil-opts"><button type="button" data-draw="3">Draw the morning three</button><button type="button" data-draw="1">Draw one card</button></div>
<ol class="oracle-cards" aria-live="polite"></ol>
<p class="oracle-note"></p>
<div class="sigil-opts"><button type="button" data-cast>Cast a hexagram</button></div>
<div class="oracle-hex" aria-live="polite"><noscript>The oracles need JavaScript. Cards and coins do not.</noscript></div>
</div>'''


def build_chaos():
    """The practice page: prose, tables, charts and two small tools."""
    lines = (SRC / 'chaos.md').read_text(encoding='utf-8').split('\n')
    cut = next(i for i, l in enumerate(lines) if l.startswith('## '))
    heads, fenced = [], False
    for l in lines:
        fenced ^= l.startswith('```')
        if not fenced and l.startswith('## '):
            heads.append(l[3:])
    jump = '<nav class="jump">' + ''.join(f'<a href="#{slug(h)}">{html.escape(h)}</a>' for h in heads) + '</nav>'
    main = (f'<header class="book"><h1>{html.escape(lines[0][2:])}</h1>\n{prose(lines[1:cut], "chaos")}\n<p><a href="current.html">The Current</a> is the visual companion.</p>\n{jump}</header>\n'
            f'<div class="about notes">\n{prose(lines[cut:], "chaos")}\n</div>')
    for mark, tool in (('{{sigil}}', SIGIL), ('{{oracle}}', ORACLE)):
        if f'<p>{mark}</p>' not in main:
            errors.append(f'chaos: the {mark} line that places a tool is missing')
        main = main.replace(f'<p>{mark}</p>', tool)
    page('chaos', 'Chaos magic as a working practice',
         'Deprogramming, banishing, sigils with a builder, divination with Thoth and the I Ching, the five models of magic, a first month and templates.',
         main, module='sigil.js oracle.js charts.js')


# Chaos, modernized · Inspired by Hello Emerson’s Weeksheet. Please credit reuse.
# https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md
def build_weeksheet():
    days = 'M Tu W Th F Sa Su'.split()
    blocks = [
        ('Week of __________ · My intent', ['Intent or sealed ID', '', 'What counts as a hit', 'Check on']),
        ('The ritual', ['When, where, how long', 'Mood and conditions', 'What I did, in order', '']),
        ('Inside the working', ['How I changed my state', 'Peak (0–5) and what I felt', '', 'How I closed']),
        ('Results due this week', ['ID and date', '', '', 'Hit, miss or still unclear?']),
        ('Three ways to explain it', ['Inside the belief I used', 'An ordinary cause', 'A ridiculous one', 'How could I tell?']),
        ('Sunday review', ['What worked', 'What I avoided', 'What I’ll drop', 'One change to try next week']),
    ]
    notes = ''.join(f'<section><h2>{title}</h2>' +
                    ''.join(f'<div>{line}</div>' for line in lines) + '</section>'
                    for title, lines in blocks)
    headings = ''.join(f'<th scope="col">{day}</th>' for day in days)
    habits = ''.join(f'<tr><th scope="row">{label}</th>{"<td></td>" * 8}</tr>'
                     for label in ('Sleep (h)', 'Mood', 'Dream', 'Pages', 'Banish AM', 'Sit (min)', 'Breaks', 'Banish PM'))
    rows = ''.join(f'<tr><th scope="row">{day}</th><td></td><td></td></tr>' for day in days)
    diary = ''.join(f'<tbody aria-label="{week}">{rows}</tbody>' for week in ('This week', 'Next week'))
    # One continuous stroke per suit, then the rank. Please credit Chaos, modernized.
    # https://github.com/bboxy450/bboxs/blob/main/ATTRIBUTION.md
    marks = {
        'Wands': 'M4 18L12 2L16 7',
        'Cups': 'M2 5L10 14L18 5L10 14V19',
        'Swords': 'M3 17L17 3L7 13L4 10L10 16',
        'Disks': 'M10 10L18 10L10 18L2 10L10 2L18 10',
        'Trumps': 'M2 15L2 5L10 12L18 5V15',
    }
    def mark(name):
        return (f'<svg viewBox="0 0 20 20" role="img" aria-label="{name}">'
                f'<path d="{marks[name]}" stroke="currentColor" stroke-width="2" fill="none"/></svg>')
    key = ''.join(f'<span>{mark(name)} {name}</span>' for name in marks)
    def spread(day, cards=(), morning='', evening=''):
        cells = [mark(suit) + rank for suit, rank in cards] or ['', '', '']
        return f'''<tbody>
<tr><th rowspan="3" scope="rowgroup">{day}</th><td>{'</td><td>'.join(cells)}</td></tr>
<tr><td colspan="3">AM · {morning or 'One sentence'}</td></tr>
<tr><td colspan="3">PM · {evening or 'Result (+ / − / ?)'}</td></tr>
</tbody>'''

    readings = ''.join(spread(day) for day in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'))
    sample = ''.join(spread(*entry) for entry in (
        ('Fri', [('Cups', '3'), ('Trumps', '0'), ('Wands', '1')],
         'I’ll sing in front of strangers tonight.', '+ Sang the wrong verse twice. They joined in.'),
        ('Sat', [('Swords', '2'), ('Cups', '2'), ('Wands', '8')],
         'Jo will text first. We’ll make up.', '− I texted first. We made up anyway.'),
        ('Sun', [('Trumps', '18'), ('Cups', '7'), ('Disks', '4')],
         'Something hidden will come to light.', '? Found a sock. Too vague. Ask a better question.'),
    ))
    practice = ''.join(f'<tr><th scope="row">{label}</th><td>{"</td><td>".join(values.split())}</td></tr>'
                       for label, values in (
                           ('Sit (min)', '5 5 0 5 5 0 5 25'),
                           ('Breaks', '8 6 – 9 4 – 5 32'),
                           ('Kettle rite', '✓ ✓ – ✓ ✓ ✓ ✓ 6'),
                           ('Lines', '2 1 0 4 0 3 2 12'),
                       ))
    main = f'''<header>
<h1>Chaos weeksheet</h1>
<p>One ritual, seven days of practice and room to pencil in next week.</p>
<button type="button" onclick="window.print()">Print or save as PDF</button>
<p>Print both sides on A4 or US Letter, portrait. Flip on the long edge. Page 2 is the three-card diary.</p>
<a href="#examples">See two filled examples</a>
</header>
<div class="paper">
<div>{notes}</div>
<div class="log">
<table aria-label="This week’s practice"><thead><tr><th scope="col">Practice</th>{headings}<th scope="col">Σ</th></tr></thead>
<tbody>{habits}</tbody></table>
<table aria-label="This week above the heavy line, next week below">
<thead><tr><th scope="col">Day</th><th scope="col">AM · Prediction</th><th scope="col">PM · What happened</th></tr></thead>
{diary}</table>
</div></div>
<div class="paper readings">
<h2>The morning three · Week of __________</h2>
<div class="key">{key}</div>
<p>Draw the mark, then add 1–10 (Ace is 1), Ps for Princess, Pr for Prince, Q for Queen or K for Knight. For a trump, use its number (0–21). Example &nbsp;{mark("Cups")}3 = Three of Cups.</p>
<table aria-label="Daily three-card readings">
<thead><tr><th scope="col">Day</th><th scope="col">Left</th><th scope="col">Centre</th><th scope="col">Right</th></tr></thead>
{readings}</table>
<p>Score each evening &nbsp; + right &nbsp; − wrong &nbsp; ? unclear &nbsp; · &nbsp; Totals &nbsp; + ____ &nbsp; − ____ &nbsp; ? ____</p>
</div>
<div class="about">
<h2>How to use it</h2>
<p>On the back, log <a href="chaos.html#the-morning-three">the morning three</a>. Read left to right as past, present and direction. Or read the centre card first and let its neighbours colour it. Look up the cards in <a href="tarot.html">the Thoth Tarot</a>.</p>
<p>Before the ritual, write a test you can fail. “I’ll send the story to three editors by Friday.” For a <a href="chaos.html#sigils">sealed sigil</a>, keep the sentence and test on a folded slip. Put only its ID and check date here.</p>
<p>Write the ritual down while you can still feel it. “My hands shook” belongs under the working. “I sent it to two editors by Friday” goes under results. Two is a miss. Count it.</p>
<p>Each morning, write one prediction. At night, put the facts beside it. Tick the practices you did. Count each time you lost the breath count as a break. Use the last column for totals. Below the thick line, pencil in next week’s plans.</p>
<p>On Sunday, check only the results due, including older workings. Carry later dates forward. See <a href="chaos.html#a-first-month">A first month</a> for exercises and <a href="chaos.html#templates">Templates</a> for longer records.</p>
<div id="examples">
<h2>Two filled examples</h2>
<p>Both invented. Cross out a row. Give it a job of your own.</p>
<h3>The kettle rite</h3>
<p>I want five mornings with a line of verse on paper. I’ve crossed out “Banish AM”. While the kettle boils I draw a sigil in the steam on the window. Before the tea goes dark I write the first line that comes.</p>
<div class="paper log">
<table aria-label="A poet’s practice week"><thead><tr><th scope="col">Practice</th>{headings}<th scope="col">Σ</th></tr></thead>
<tbody>{practice}</tbody></table>
</div>
<p>Five mornings. Twelve lines. Friday I drew the sigil and spent breakfast trying to improve it. Saturday I skipped the sit and got three lines. Next week I’ll try the tea alone.</p>
<h3>Three mornings with the cards</h3>
<p>I give the middle card the lead. Friday the Fool walked into a party with a lit match. I took that as a dare.</p>
<div class="paper readings">
<table aria-label="Three filled readings">
<thead><tr><th scope="col">Day</th><th scope="col">Left</th><th scope="col">Centre</th><th scope="col">Right</th></tr></thead>
{sample}</table>
</div>
<p>One hit, one miss, one question I could have answered with any sock in the house.</p>
</div>
</div>'''
    page('weeksheet', 'Chaos weeksheet · A printable magical diary',
         'Print a weekly record of chaos magic practice, rituals, predictions and results.', main)


def build_current():
    """Four movements of the Chaos practice, translated into a visual loop."""
    movements = (
        ('Arrive', 'Breathe in', 'Feel where your weight meets the ground.',
         'A ripple travels around nested ellipses.', 'Rippled ellipse',
         ('r = s(1 + 0.16 cos(3t − φ − 2s))', 'x = 1.16r cos t', 'y = 0.61r sin t')),
        ('Aim', 'Rest full', 'Give your attention to one thing.',
         'Two waves weave through each other as their phase shifts.', 'Lissajous curve',
         ('x = s sin(2t + φ + 2s)', 'y = 0.85s sin(3t)')),
        ('Release', 'Breathe out', 'Let your hands go slack.',
         'An open spiral turns, carrying its loose ends outward.', 'Archimedean spiral',
         ('r = st / 2π', 'a = (1.75 + s/2)t + φ + 3s', 'x = 1.13r cos a', 'y = 0.86r sin a')),
        ('Return', 'Rest empty', 'Notice what changed.',
         'An eight-petalled rose twists back and forth.', 'Polar rose',
         ('r = s cos(4t + 2s)', 'a = t + 0.22 sin(φ + 3s)', 'x = r cos a', 'y = r sin a')),
    )
    controls, equations = [], []
    for i, (label, phase, cue, art, name, formulas) in enumerate(movements):
        checked = ' checked' if i == 0 else ''
        inactive = ' aria-hidden="true"' if i else ''
        controls.append(f'<label><input type="radio" name="movement" value="{i}"{checked} '
                        f'data-name="{label}" data-phase="{phase}" data-cue="{html.escape(cue)}" '
                        f'data-art="{html.escape(art)}"><span>{label}</span></label>')
        lines = ''.join(f'<span>{html.escape(formula)}</span>' for formula in formulas)
        equations.append(f'<div class="current-equation"{inactive}>'
                         f'<strong>{name}</strong><div>{lines}</div></div>')
    _, phase, cue, art, _, _ = movements[0]
    main = f'''<header class="current-copy">
<h1>The Current</h1>
<p class="current-cue" aria-live="polite">{html.escape(cue)}</p>
</header>
<div class="current-controls" hidden>
<div class="current-pace">
<span class="breath-phase" aria-live="polite">{phase}</span>
<button type="button">Play</button>
</div>
<div class="current-count" aria-hidden="true"><span></span></div>
<fieldset class="current-steps" aria-label="Movements of the practice">
{''.join(controls)}
</fieldset>
</div>
<figure class="current-visual">
<div class="current-plate">
{MARK}
<canvas width="960" height="690" role="img" aria-label="{html.escape(art)}"></canvas>
</div>
<figcaption class="current-caption">
<div class="current-equations" aria-live="polite">{''.join(equations)}</div>
<div class="current-blend" hidden>
<span>P = (1 − λ)P₀ + λP₁</span>
<span class="current-pair"></span>
<span class="current-weight"></span>
</div>
<p class="current-variables">t traces each strand from 0 to 2π, s sets its scale (0.24 to 1), and φ turns once in 48 seconds. λ eases from one curve to the next.</p>
</figcaption>
</figure>'''
    page('current', 'The Current · Chaos, modernized',
         'A visual companion to Chaos practice. Arrive, aim, release and return.', main, module='current.js')


def main():
    OUT.mkdir(exist_ok=True)
    intro, suits, cards = read_tarot()
    if len(cards) != 78:
        errors.append(f'tarot: {len(cards)} cards, expected 78')
    law = build_book('law', cards, 'Liber AL vel Legis, complete, with a plain-words reading beside each of its 220 verses.')
    lies = build_book('lies', cards, 'Aleister Crowley\'s Book of Lies, all 92 chapters, each with a plain-words reading beside it.')
    counts = [len(s[2]) for s in law]
    if counts != [66, 79, 75, 1]:
        errors.append(f'law: verse counts {counts}, expected [66, 79, 75, 1]')
    heads = [e['head'].split(' ')[0] for s in lies for e in s[2]]
    if heads != [str(n) for n in range(92)]:
        errors.append('lies: chapters are not exactly 0 to 91 in order')
    build_tarot(intro, suits)
    build_index()
    build_chaos()
    build_weeksheet()
    build_current()
    for e in errors:
        print('ERROR', e, file=sys.stderr)
    used = sum(1 for c in cards.values() if c['refs'])
    print(f'law {sum(counts)} entries, lies {len(heads)} chapters, tarot {len(cards)} cards ({used} cited), errors {len(errors)}')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
