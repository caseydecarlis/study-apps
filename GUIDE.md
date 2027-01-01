# How to write a topic

`topics/calculus-sample/` is a small, complete example of everything below. Copy its layout.

```
node tools/build.js <name> --draft   # look at it while you write
node tools/build.js <name>           # strict: refuses to build until every problem is fixed
node tools/smoke.js <name> /tmp/shots  # opens every screen at phone size, plays it, saves screenshots
node tools/videos.js <name>          # real title and channel of every video
```

The repository is public. Put only study content in it: no name, score, weak spot, exam date or anything else about the learner, in files or in commit messages.

## Files

```
topics/<name>/            lowercase words joined by hyphens; it becomes the web address
  topic.json              name, color, areas, wording
  about.md                the "About" screen
  lessons/1-1.md          <area>-<lesson>.md, in the order they are taught
  tests.md                checkpoints and a final test
  drill.md                optional: pairs to learn by heart
  tasks.json              optional: matching and ordering tasks
```

Everywhere, parts on one line are separated by space, bar, space: ` | `. `**bold**` and `` `code` `` work in lesson text and in `about.md`.

## topic.json

| Key | Meaning |
| --- | --- |
| `title`, `short`, `description` | Full name, home-screen name (12 letters or fewer), one sentence for the list of apps |
| `icon` | An icon name from the list at the top of `engine/fig.js` |
| `color` | A bright color such as `#ffd21f`. Black text sits on it. Give each app its own |
| `exam` | `true` for a real exam, `false` for learning. It changes the wording and turns on weights |
| `areas` | `[{"name": "…", "weight": 16}]` in teaching order, basics first. Exams need weights that add up to 100, from the official outline. Otherwise leave weights out |
| `goal` | Optional: `{"overall": 80, "area": 70}` percent. For an exam, set it a little above the passing mark |
| `tip` | Optional heading of `!` boxes. The default is "On the exam" or "Worth remembering" |
| `math` | `true` turns `$…$` into formulas |
| `game` | The wording of the decision game, see below |
| `drill` | `{"name": "Dates and people"}`, if there is a `drill.md` |
| `links`, `checked` | Main sources as `["title", "who runs it", "https://…"]`, and the date they were checked |
| `credit` | One or two sentences. For an exam, say that the app is unofficial, that its questions are original and that it isn't connected with the exam's owner |
| `hidden` | `true` keeps the app off the home page |

## A lesson

```
# Lesson title | 1.1
Opening paragraphs.

## A heading
Paragraphs.

=== terms
Term | meaning
=== questions
question | right | wrong | wrong | wrong | why
=== case
…
=== sort
…
=== videos
Title | YouTube id | channel | optional note
```

The part after ` | ` in the title is the exam objective. Leave it out if there isn't one.

In the text:

| Line | Shows |
| --- | --- |
| plain text | A paragraph |
| `## Heading` | A heading |
| `- item`, `1. step` | Lists |
| `Name \| what it is` | A definition row, for groups of similar things |
| `? question \|\| answer` | "Stop and think", with the answer hidden until it is tapped |
| `! text` | A highlighted tip |
| `> text` | A quotation. Say who said it, and only quote words you have checked |
| `@fig [ … ]` | A picture, see below |

The build asks for at least 550 words (aim for 700 to 1,100), 8 paragraphs, 2 to 4 pictures, one `?`, 4 terms (aim for 6 to 12) and 6 questions (aim for 8 to 10). The first three questions appear in the lesson itself. Each term may appear in only one lesson.

### The case

A short story with three decisions. Each step has one line for the situation, a `?` line, then the best choice `+`, a reasonable choice that isn't best `~` and one that makes things worse `-`. After ` || ` say what happens and why.

```
=== case
# The title | towns
What is happening.
? What do you do?
+ The best choice || Why it works.
~ A reasonable choice || Why it isn't the best next step.
- A bad choice || What goes wrong.
```

The word after the title is a plural noun that fits "4 of 10 ___".

`game` in `topic.json` gives the game its name and wording, so choose a role that fits: "Problem solver" for math, "Advisor to the crown" for history, "Ward round" for nursing. Use real situations and real reasons. In history, base the choices on what people actually knew at the time.

```
"game": {
  "name": "Advisor to the crown", "round": "council", "intro": "One or two sentences about the game.",
  "meter": "Unrest", "tags": ["Not the best move", "It got worse"],
  "end": ["The realm is calm", "Calm, at a price", "Revolt"]
}
```

### The sort

Two or three groups, then one line of items for each group, separated by `; `. Use 4 to 6 items in each, with no more than about five words, and make sure that each one fits only one group.

```
=== sort
Question for the whole set? | Group one | Group two
item; item; item; item
item; item; item; item
```

## Pictures

Each is one JSON list, which may run over several lines: `@fig ["type", "caption", …]`. A tone is `g` good, `r` bad, `b` information, `y` highlight or `n` neutral. Icons are the names at the top of `engine/fig.js`. Captions and labels can use `**bold**`.

| Type | After the caption |
| --- | --- |
| `steps` | `[[icon, title, detail, tone], …]`: what happens in order |
| `vs` | `[[icon, title, tone, [lines]], …]`, and `true` at the end for arrows between them: 2 to 4 panels side by side. A line that starts with `+ ` or `- ` gets a tick or a cross |
| `mat` | `[column heads], [[row label, cell, …], …]`: a table of up to 4 columns. A cell may be `"g:text"` |
| `bars` | `[[label, percent, shown value, tone], …]` |
| `line` | `[[position 0–100, icon, label, tone], …], [[from, to, label, tone], …]`: a timeline with marks, and bars for periods. Short labels, up to 4 marks |
| `ring` | `[[icon, label, tone], …], "middle text"`: a cycle of 3 to 6 steps |
| `net` | `{"id": [x, y, icon, label, tone]}, [[from, to, label, tone, options], …], [[x, y, width, height, label, tone], …]`: things, arrows and zones in a box 340 wide. Options: `-` no arrowhead, `2` both ends, `.` dashed, `x` blocked |
| `seq` | `[[icon, name, tone], …], [[from, to, message, tone], …]`: messages between 2 to 4 people. `[at, null, note, tone]` adds a note |
| `rings` | `[[label, tone], …]`: layers inside each other, outermost first |
| `stack` | `[[label, tone, note], …]`: layers on top of each other |
| `doc` | `"window title", [[text, note, tone], …], true for code`: a marked-up document, source or screen |
| `plot` | A graph, see below |
| `draw` | `height, "<svg parts>"`: your own drawing in a box 340 wide, for shapes, simple maps and anything else. Use `style="stroke:var(--ink)"` and the colors `--blue`, `--ok`, `--bad`, `--ye`, `--nb`, `--bl`, `--okbg`, `--badbg`, `--yl`, so that it works in dark mode |

```
@fig ["plot", "The shaded area is the distance traveled.", {
  "x": [-1, 4], "y": [-1, 9], "xl": "t", "yl": "v", "ticks": [[1], [2, "two"]], "yticks": [[4]],
  "curves": [{"f": "x^2", "tone": "b", "label": "v = t²", "at": [2.2, 7.5], "from": 0, "to": 3, "dashed": false}],
  "lines":  [{"from": [0, 0], "to": [3, 9], "tone": "r"}],
  "points": [{"at": [2, 4], "label": "P", "tone": "o", "side": "l"}],
  "shade":  [{"f": "x^2", "g": "0", "from": 0, "to": 2, "tone": "y"}]
}]
```

Formulas in a plot use `x`, `^`, `*` and names such as `sin`, `exp`, `ln`, `sqrt` and `pi`. `at` says where a label goes, so keep it off the curve. Tone `o` is a hollow dot.

## Formulas

With `"math": true`, `$\frac{a}{b}$` works in text, questions, terms, cases, sorts and drills, and in `steps`, `vs`, `mat`, `bars` and captions. A formula alone on its line is centered and larger. It doesn't work in `net`, `seq`, `line`, `ring`, `plot`, `draw` or drop-down options, so write x² there. For a dollar sign, write `\$`.

## tests.md

```
# checkpoint-1 | Checkpoint 1: Basics | 20 | after 2-3
1-2 | question | right | wrong | wrong | wrong | why
1-4 | [2] Which two … ? | right | right | wrong | wrong | why
# final-1 | Practice exam 1 | 90
…
```

The heading is id, title, minutes (0 for no limit) and the lesson that it follows. Tests without `after` are finals, and the daily plan saves them for the end. Questions must be new, not copies of lesson questions.

## drill.md

Pairs to know by heart: dates, formulas, vocabulary, symbols. Each group needs 6 or more.

```
# Dates | What happened? | When was it?
1789 | The French Revolution begins | optional note
```

The third part of the heading also asks the question the other way around. Leave it out if two items share a back.

## tasks.json

```
[
 {"id": "x", "l": "1-1", "title": "…", "task": "…", "steps": ["first", "second", "third"], "why": "…"},
 {"id": "y", "l": "2-1", "title": "…", "task": "…", "show": ["optional lines", "in fixed-width type"], "options": ["A", "B"],
  "items": [{"p": "prompt", "a": "A", "why": "…"}, {"p": "prompt", "a": "C", "options": ["C", "D"], "why": "…"}]}
]
```

## Changing an app that is in use

Saved progress is tied to lesson file names, question positions, card names and drill fronts. Keep file names, leave questions in order and add new ones at the end. The build compares with the last commit and refuses changes that would lose progress. It also raises the version number, and phones update themselves the next time the app is opened online.

After a change in `engine/`, rebuild every topic, because each app has its own copy.
