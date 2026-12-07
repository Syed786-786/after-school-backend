# After-School Lessons API

Express API for the CST3144 after-school lessons coursework.

## Run locally

Tested with Node.js 24. Run these commands in this folder.

```sh
npm ci
npm run dev
```

Open http://localhost:3000/health in your browser or Postman. Express responds with `{"status":"ok"}`.

`server.js` creates the Express app, mounts the middleware and lesson routes, and starts listening for requests. Run `npm start` to start the server without watching for file changes.

## Load the starter lessons

Copy `.env.example` to `.env` and set `MONGODB_URI` to your Atlas connection string. The default database is `cst3144_after_school`. Run `npm run seed` to insert missing starter lessons and teachers and prepare the order collection. Each new lesson starts with five spaces.

- `GET /lessons` reads the `lesson` collection through `db.js` and returns JSON.
- `GET /images/art-and-design.webp` serves a file from `images/`. A missing image returns HTTP 404.
- `middleware/logger.js` prints the method, path, and status of each completed request.

## Checkout requests

| Request | What it does |
| --- | --- |
| `POST /orders` | Saves a pending order with the name, phone, lesson IDs, and quantities. Returns `201` with an `orderId` for a new order. |
| `PUT /lessons` | Takes the `orderId` and confirms the order in a MongoDB transaction. It saves every new space value and the confirmed status together and returns `200` with `status: "confirmed"`. |
| `PUT /lessons/:lessonId` | Sets any supplied lesson fields directly. For example, send `{"space": 7, "price": 25}` to `/lessons/art-and-design`. |

To create an order in Postman, send this JSON to `POST /orders`.

```json
{
  "name": "Taylor",
  "phone": "0123456789",
  "items": [
    { "lessonId": "art-and-design", "quantity": 2 }
  ]
}
```

Copy the returned `orderId` and send it as `{"orderId": "the-returned-id"}` to `PUT /lessons`. The Vue app displays its confirmation dialog after this request succeeds. A retry with the same order ID reuses the stored order. The request returns HTTP 409 if any item has fewer spaces than the order needs.

## Render and Postman

Create a Render Node web service from this repo's `main` branch. Include your student number in the service name. Use `npm ci` as the build command and `npm start` as the start command. Set `MONGODB_URI` and `MONGODB_DB=cst3144_after_school` in Render's environment settings. Render supplies the port. Check `/health` first, then `/lessons`.

Import `postman/after-school.postman_collection.json` in Postman. Its `baseUrl` variable starts at `http://localhost:3000`. Change it to the Render address for the hosted demo. For Confirm order, copy the ID returned by Save order into the `orderId` variable first.

## Challenge requests

| Request | What it does |
| --- | --- |
| `GET /lessons?search=Hendon` | Matches a fragment of the topic, location, price, or available spaces in Express. |
| `GET /teachers` | Reads first and last names from the `teacher` collection. |
| `GET /lessons?teacherId=leah-morgan` | Returns the lessons linked to that teacher. |
| `GET /enrolment/art-and-design` | Sums the Art & Design quantities in confirmed orders. |

The lesson route accepts both `search` and `teacherId` in one request. Run `npm run seed` to add any missing starter teachers and link existing lessons that have no teacher yet.

## Lesson image sources

The images illustrate the subjects. They are cropped and resized from photos under the [Pexels license](https://www.pexels.com/license/).

- [Art & Design](https://www.pexels.com/photo/watercolor-palette-and-paintbrushes-6925027/)
- [Creative Writing](https://www.pexels.com/photo/open-notebook-with-pen-on-wooden-desk-33887246/)
- [Drama](https://www.pexels.com/photo/dimly-lit-theater-stage-with-red-curtains-29858812/)
- [Football](https://www.pexels.com/photo/a-soccer-ball-on-green-grass-field-8455350/)
- [Maths](https://www.pexels.com/photo/mathematical-notes-on-geometry-with-compass-8472872/)
- [Music](https://www.pexels.com/photo/close-up-shot-of-an-acoustic-guitar-6295107/)
- [Photography](https://www.pexels.com/photo/old-camera-on-a-table-18685805/)
- [Robotics](https://www.pexels.com/photo/close-up-of-a-person-connecting-electronic-components-15470540/)
- [Science](https://www.pexels.com/photo/colorful-liquids-in-laboratory-glasswares-8326474/)
- [Spanish](https://www.pexels.com/photo/close-up-of-mans-hand-holding-a-book-in-spanish-5937897/)
