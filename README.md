# ISS course website, Spring 2027

This is a static site with no build step. All course content is in `data/`, so you should not need to touch the HTML, CSS or JavaScript to update it.

To preview it, run `python3 server.py`. Opening `index.html` directly will not work because browsers block the data files.

Before you push, run `node --test`. It catches the mistakes that are easy to make by hand: a lab on a quiz day, weights that do not add up to 100, a link to a file that is not there. GitHub runs the same checks on every push.

## Where things are

| To change | Edit |
| --- | --- |
| Course description | `data/about.md` |
| Grade weights | `data/grading.json` (block sizes follow the weights) |
| Lecture dates, topics, material | `data/lectures.json` |
| Lab dates, slides, activities | `data/labs.json` |
| Assignments | `data/assignments.json` and `data/assignments/` |
| Exam dates, papers, answer keys | `data/examinations.json` |
| Resources | `data/resources.json` |
| Course policy | `data/policy.md` |
| Instructors and TAs | `data/staff.json` |

Put PDFs in `assets/` and photos in `images/`. File names are case sensitive on GitHub Pages.

Write dates as `2027-01-13`. The site works out the weekday, marks what is next, fills in the dots of lectures and labs that are over, and counts down to exams. Leave a value as `""` to keep it blank.

If a JSON file has a typo, the page shows the file name and the error. The usual cause is a missing comma between two entries, or an extra one after the last entry.

## Add a TA

Save a square photo in `images/`, then add a block to `tas` in `data/staff.json`. Put a comma between two people:

```json
{
  "name": "Full Name",
  "email": "name@students.iiit.ac.in",
  "photo": "images/name.jpg",
  "hours": "17:00 - 18:00, Monday",
  "location": "CVIT"
}
```

Once everyone is listed, set `moreTas` to `""` to remove the line about other TAs.

## Add lecture material

Fill in `material` for that lecture. It can hold any number of links:

```json
"material": [
  { "label": "Slides", "url": "assets/lecture1.pdf" },
  { "label": "Code", "url": "https://github.com/..." }
]
```

## Add lab slides or an activity

```json
"slides": "assets/lab1_slides.pdf",
"activity": "https://classroom.github.com/..."
```

Labs are on Wednesdays. If one moves to another day, say so in its `note`, which is shown under the topic.

## Release an assignment

Put the PDF in `assets/` and fill in the entry in `data/assignments.json`. The PDF is then displayed on the assignment's page.

```json
{
  "id": "a1",
  "title": "Assignment 1",
  "announced": "2027-01-27",
  "deadline": "17 Feb, 23:59",
  "link": "https://classroom.github.com/...",
  "pdf": "assets/a1.pdf",
  "extras": [
    { "label": "Doubts", "text": "Ask a question", "url": "https://hackmd.io/..." },
    { "label": "Data", "text": "data.csv", "url": "assets/data.csv" }
  ]
}
```

`extras` is for doubt documents, datasets and similar links. For longer text, write Markdown in `data/assignments/a1.md`, and it appears above the PDF. To add a third assignment, copy an entry and set `id` to `a3`. Its notes file would be `data/assignments/a3.md`, which is optional.

## Add exam papers and answer keys

Quizzes and lab exams have two sets. Fill in whichever files you have:

```json
"sets": [
  { "name": "Set A", "paper": "assets/quiz1_a.pdf", "key": "assets/quiz1_a_key.pdf" },
  { "name": "Set B", "paper": "assets/quiz1_b.pdf", "key": "assets/quiz1_b_key.pdf" }
]
```

Do not push a paper or key before the exam. Anyone can open a file in the repository even if no page links to it.

## Publish on GitHub Pages

Push this folder to a repository with `index.html` at the top level. In the repository, open Settings, then Pages, choose "Deploy from a branch", and select `main` and `/ (root)`. The free plan requires the repository to be public.

## How the code is organised

| File | Job |
| --- | --- |
| `js/router.js` | Picks the page for the address and draws it |
| `js/pages/` | One module per page. Each exports `render()`, and `mount()` if it needs events |
| `js/schedule.js` | Date logic, with no page code in it |
| `js/log.js` | The commit graph on the Lectures and Labs pages |
| `js/layers.js` | The poll demo on the About page. It names lecture numbers, so update it if they change |
| `js/data.js`, `js/html.js`, `js/people.js` | Loading files, building HTML, staff entries |
| `js/menu.js`, `js/theme.js` | The page menu on phones, and the light and dark themes |
| `js/shell.js`, `js/commands.js`, `js/filesystem.js` | The easter egg. Its files and folders are built from `data/` |
| `js/suggestions.js`, `js/dock.js` | The easter egg on phones: the keys above the prompt, and staying above the keyboard |
| `css/base.css` | Colours, type, header, footer |
| `css/components.css` | Everything else, one block per component |
| `tests/` | Checks for the data and the logic |

To add a page, write a module in `js/pages/`, list it in `js/router.js`, and add a link in `index.html`.

The easter egg is a shell in the header. Press the backtick key or click the cursor, then type `help`.

## Older files

`assets/2026/` holds the Spring 2026 slides, answer keys, lab questions and mid lab exam papers. No page links to them. `images/` still has the photos of the Spring 2026 TAs.

The font is Recursive (licence in `fonts/`), and Markdown is rendered by a local copy of marked (licence in `js/vendor/`).
