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

Copy `.env.example` to `.env` and set `MONGODB_URI` to your Atlas connection string. The default database is `cst3144_after_school`. Run `npm run seed` to insert starter lessons that are missing. Each new lesson starts with five spaces.

- `GET /lessons` reads the `lesson` collection through `db.js` and returns JSON.
- `GET /images/art-and-design.webp` serves a file from `images/`. A missing image returns HTTP 404.
- `middleware/logger.js` prints the method, path, and status of each completed request.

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
# after-school-vue
