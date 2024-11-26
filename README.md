# Kemet

Kemet helps students and museum visitors explore ancient Egyptian objects from
The Metropolitan Museum of Art by date, material and real size. It is built with
plain HTML, CSS and JavaScript, with no framework, no build step and no
dependencies.

**[Open the live site](https://mostafa-rashwan.github.io/kemet/)**

![The collection filtered to stone objects, with a bar for each century](docs/collection.jpg)

## Features

- **Search and filters:** find objects by title, place, ruler, period or main
  material, and sort them by date, height or title.
- **Timeline:** each bar is one century. Select a bar to see its objects.
- **Real size:** see an object drawn to scale next to a person or a hand.
- **Links that work:** filters and open objects are part of the address, so a
  view can be shared and the Back button closes an object.
- **Saved objects:** keep a list of favourites in the browser.
- **Accessible:** works with a keyboard, labels every control and respects the
  reduced motion setting.

![The Sphinx of Hatshepsut drawn to scale next to an adult](docs/object.jpg)

## Run it

The site uses JavaScript modules, so it needs a local web server. With Python:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>. The Live Server extension for VS Code works
too.

The tests need Node.js 22 or later and nothing else:

```sh
npm test
```

## How it is organised

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `css/tokens.css` | The font, colours, sizes and spacing used everywhere |
| `js/main.js` | Connects the parts and keeps the address up to date |
| `js/collection.js` | Grouping, filtering and sorting, with no page access |
| `js/timeline.js` | Century chart |
| `js/scale.js` | Size comparison drawing |
| `js/gallery.js` | Object cards |
| `js/dialog.js` | Object details |
| `scripts/fetch-objects.mjs` | Collects the data |
| `scripts/site-object.mjs` | Cleans a museum record and chooses its size |
| `scripts/save-images.py` | Saves small copies of the first images |
| `tests/` | Tests for filters, dates, scale, museum records and saved objects |

## Data

`data/objects.json` holds 111 highlighted objects from the museum's Egyptian Art
department. To collect it again, which takes about a minute and a half:

```sh
npm run fetch-data
```

The museum sometimes records several measurements for one object, such as a
scarab and its cord. The script keeps a size only when it clearly describes the
whole object, so 95 of the 111 objects have a height to compare. It also writes
all dates before the common era as BCE, because the museum mixes BCE and B.C.

Data and images come from
[The Met Open Access](https://www.metmuseum.org/openaccess), under the CC0 licence.
The first 17 images are stored in the project as small WebP files so the page
opens quickly. The others load from the museum's server, and a placeholder
appears if one fails. This project is not affiliated with the museum.
