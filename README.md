# Hub Estate Real

A real-estate site built with React + Vite. All listings come from `db.json`,
so the project runs with one command and needs no second server and no API key.

## Run it

```bash
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:3001).

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Pages

| Path | What it does |
| --- | --- |
| `/` | Home: hero search (city, type, price), featured properties, quick links |
| `/buy`, `/rent` | Listing list with search, filters, sorting and pagination. `?city=Giza` opens it already filtered |
| `/product-details/:id` | One property: 360° photo view of the listing photo, photo thumbnails, price, rooms, description, amenities, contact, map, booking form |
| `/regions` | Every city that has listings, with counts, price from, and links into the filtered lists |
| `/sell` | Four-step form to add a listing: purpose, details, price and photo, contact |
| `/chatbot` | Assistant that answers from the listings: budget, city, rent or buy, bedrooms, type |
| `/favorites` | Properties saved with the heart button |
| `/login`, `/signup`, `/resetpassword` | Accounts (see below) |

## The 360° photo view

The top of a property page is an interactive 360° view built from that
listing's own photo: drag, pinch, use the arrow keys, or open it full screen.
It is a photo view, not a scan: the slice of the room the photo covers is the
photo itself, and the rest is a softened continuation of its colours. Exterior
photos say so on the label, and `src/constants/photoKinds.js` is the list of
which bundled photo shows an inside and which shows an outside.

## Data

`db.json` holds the listings and agents. Listings added through `/sell` are kept
in the browser's local storage and are merged with `db.json`, so a new listing
appears in the lists, opens like any other property and can be saved to
favorites. They live in that browser only: clearing site data removes them.

## Accounts

Sign up, login and password reset run in the browser with no backend. Accounts
are stored in local storage with a random salt and a PBKDF2 hash of the
password, never the password itself. They are per browser and per device: an
account made on one machine will not work on another. This is a demo login, not
a production one.

## Deploy

`vercel.json` sends every path to `index.html` so deep links like
`/product-details/19` work on Vercel. If the Vercel project still points at a
different repository, repoint it at this one (or import this repo as a new
project); otherwise the live site will not show these changes.
