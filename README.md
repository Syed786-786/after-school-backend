# After-School Lessons API

Express API for the CST3144 after-school lessons coursework. It reads lessons and teachers from MongoDB Atlas and saves bookings for the Vue site. [Frontend repository](https://github.com/Syed786-786/after-school-frontend)

## Run locally

You need Git, Node.js 24 with npm, and a MongoDB Atlas cluster. Use a GitHub account with access to the repository.

1. Clone the repository and install the packages. If you already have the repo, open its folder and run `npm ci`.

   ```sh
   git clone https://github.com/Syed786-786/after-school-backend.git
   cd after-school-backend
   npm ci
   ```

2. In Atlas, create or select a database user with read and write access. Add your computer's public IP to the project's IP access list. From the cluster's **Connect** menu, choose **Drivers** and copy the connection string. Fill in the database user's password. [Atlas connection guide](https://www.mongodb.com/docs/atlas/driver-connection/)
3. If `.env` is missing, copy the example environment file.

   ```sh
   cp .env.example .env
   ```

   Open `.env` and replace the placeholder below with your Atlas connection string. Git ignores this file.

   ```dotenv
   MONGODB_URI=your-atlas-connection-string
   MONGODB_DB=cst3144_after_school
   PORT=3000
   ```

4. Load the starter data. Start Express after the seed finishes successfully.

   ```sh
   npm run seed
   npm run dev
   ```

5. Open `http://localhost:3000/health` and expect `{"status":"ok"}`. Then open `http://localhost:3000/lessons`. A fresh seed gives you ten lessons. `/health` checks Express and `/lessons` checks the database connection.

Use `npm start` to run the same server without watching for file changes.

## Find your way around the code

| File or folder | Purpose |
| --- | --- |
| `server.js` | Registers the middleware and routes, serves static files, and ends with a 404 handler. |
| `middleware/` | Logs requests and handles cross-origin requests from the Vue app. |
| `routes/` | Handles requests by HTTP method and path. |
| `staticFiles/` | Holds the lesson images served at `/images/:filename`. |
| `db.js` | Reads the MongoDB settings from the environment and shares the database connection. |
| `postman/` | Holds the API tests and a local Postman environment. |

## How the seed works

`npm run seed` runs [scripts/seed-lessons.js](scripts/seed-lessons.js) against the cluster and database in your environment settings.

| Collection | What the seed does |
| --- | --- |
| `teacher` | Adds the six starter teachers from `data/teachers.js` by their IDs. |
| `lesson` | Adds the ten starter lessons from `data/lessons.js`, each with five spaces. It fills in a missing `teacherId` on an existing starter lesson. |
| `order` | Creates the collection for bookings. It starts empty on a fresh database. |

Run the seed again to add any missing starter records. It uses the record IDs to avoid duplicates and preserves the existing availability and bookings.

## API endpoints

Use `http://localhost:3000` locally, or the HTTPS origin of your Render service after deployment. Send JSON bodies with `Content-Type: application/json`. Leave the body empty for GET and OPTIONS.

| Method and path | Request body | Success response |
| --- | --- | --- |
| `GET /health` | Empty | `200` with `{"status":"ok"}` |
| `GET /lessons` | Empty. Optional `search` and `teacherId` go in the URL. | `200` with a JSON array of lessons |
| `GET /teachers` | Empty | `200` with a JSON array of teachers |
| `GET /enrolment/:lessonid` | Empty | `200` with the lesson ID and total booked places |
| `GET /images/:filename` | Empty | `200` with the image file, such as `image/webp` for `/images/art-and-design.webp` |
| `POST /orders` | Name, phone, and items. Order ID is optional. | `201` with an `orderId` for a new order. `200` for an identical retry using the same ID. |
| `PUT /lessons` | The ID of the saved order | `200` with the order ID and `"status":"confirmed"` |
| `PUT /lessons/:lessonId` | One or more fields to change | `200` with the lesson ID and fields saved |
| `OPTIONS /lessons` | Empty | `204` with an empty body and CORS headers. The server handles OPTIONS on any path. |

### Get lessons, teachers, and enrolment

`GET /lessons` returns an array like this, with one entry shown here.

```json
[
  {
    "_id": "art-and-design",
    "topic": "Art & Design",
    "location": "Hendon",
    "price": 24,
    "space": 5,
    "image": "art-and-design.webp",
    "teacherId": "leah-morgan"
  }
]
```

Try `GET /lessons?search=Hendon` to search by part of a subject, location, price, or space count. Search ignores letter case. Use `GET /lessons?teacherId=leah-morgan` to filter by teacher. You can combine them with `GET /lessons?search=Hendon&teacherId=leah-morgan`.

`GET /teachers` returns an array of teachers sorted by last name and then first name. An example entry looks like this.

```json
[
  {
    "_id": "leah-morgan",
    "firstName": "Leah",
    "lastName": "Morgan"
  }
]
```

`GET /enrolment/art-and-design` counts the places in confirmed orders. A freshly seeded database returns this response.

```json
{
  "lessonId": "art-and-design",
  "enrolment": 0
}
```

### Save an order with POST /orders

Send a body with a letters-only name, a digits-only phone string, and at least one item. Each item needs a lesson ID and a positive whole-number quantity. Use a lesson ID once per order.

```json
{
  "name": "Taylor",
  "phone": "0123456789",
  "items": [
    { "lessonId": "art-and-design", "quantity": 2 }
  ]
}
```

The API saves the order as `pending` and returns `201 Created`. The order ID below is an example. Use the one from your response.

```json
{
  "orderId": "5805ac37-f241-4f05-b59c-b7b8881db67e"
}
```

The API generates a UUID if you leave out `orderId`. Vue sends its own UUID so it can reuse the same ID if it retries. Reusing an ID with the same details returns `200`. Reusing it with different details returns `409`.

### Confirm the order with PUT /lessons

Send the order ID from `POST /orders` in the body.

```json
{
  "orderId": "5805ac37-f241-4f05-b59c-b7b8881db67e"
}
```

The API checks every lesson in the order. If all have enough spaces, MongoDB saves the new space counts and the confirmed status together in a transaction. The response is `200 OK`.

```json
{
  "orderId": "5805ac37-f241-4f05-b59c-b7b8881db67e",
  "status": "confirmed"
}
```

If a lesson has too few spaces, the API returns `409` and the space counts stay as they were. Sending the PUT again for an already confirmed order returns `200` without subtracting the spaces again.

### Edit a lesson with PUT /lessons/:lessonId

Put the lesson ID in the path. For example, send this body to `PUT /lessons/art-and-design` to set the number of spaces to exactly four.

```json
{
  "space": 4
}
```

The API returns `200 OK` with the ID and the saved fields.

```json
{
  "lessonId": "art-and-design",
  "space": 4
}
```

You can also set `topic`, `location`, `image`, `price`, and `teacherId`. A supplied teacher ID must exist. This route edits the lesson record directly. Enrolment still comes from confirmed orders.

### Error responses

Route errors return JSON with an `error` message, such as `{"error":"Lesson not found."}`.

| Status | Meaning |
| --- | --- |
| `400` | The request body has missing or invalid values. |
| `404` | The requested route, lesson, order, or image could not be found. |
| `409` | Availability changed or the order ID belongs to a different order. |
| `503` | The API could not complete the database request. Check the Express or Render logs. |

## Test with Postman

1. Import the collection and select the local environment. To check a hosted API, duplicate the environment and set `baseUrl` to its HTTPS origin. [Postman collection](postman/after-school.postman_collection.json) · [Local environment](postman/after-school-local.postman_environment.json)
2. Run **Read-only checks** to check the catalogue, search, teachers, enrolment, images, and 404 responses.
3. To run the full collection, point `baseUrl` at an API connected to a freshly seeded test database. Keep the default run order. The first folder records the starting spaces and enrolment. **Save order** passes its returned ID to **Confirm order**, and the following requests check that one place was booked.
4. **Set exact lesson spaces** demonstrates the parameterized PUT route by setting Art & Design to three spaces. The checkout tests create a confirmed booking and change the test data each time they run.

The request logger writes the method, path, and response status. For example, `POST /orders 201` means the API saved a new order.

## Deploy on Render Free

1. Sign in to Render and choose **New → Web Service**. Connect GitHub and grant Render access to `after-school-backend`. Select that repo. [Render Web Services guide](https://render.com/docs/web-services)
2. Enter these settings.

   | Setting | Value |
   | --- | --- |
   | Name | Include your student number, for example `cst3144-12345678-api` |
   | Language | Node |
   | Branch | `main` |
   | Root directory | Leave blank because `package.json` is at the repo root |
   | Build command | `npm ci` |
   | Start command | `npm start` |
   | Instance type | **Free** |
   | Health check path | `/health` |
   | Auto-Deploy | **On Commit** |

3. Add `MONGODB_URI` and `MONGODB_DB` in Render's environment settings. Use the Atlas connection string and database name you want the hosted API to use. Render sets `PORT`, and the repo's `.node-version` selects Node.js 24. [Render Node.js version settings](https://render.com/docs/node-version)
4. Create the service. From the service page, open **Connect → Outbound** and add the listed IP ranges to the Atlas project's IP access list. [Render outbound IP guide](https://render.com/docs/outbound-ip-addresses)
5. For a fresh hosted database, point your local API's `.env` at the same Atlas cluster and database as Render. Run `npm run seed` in your local terminal. [Render Free limitations](https://render.com/docs/free)
6. When the service is live, open `https://YOUR-SERVICE.onrender.com/health` and then `https://YOUR-SERVICE.onrender.com/lessons`, replacing the example address with your own. If `/health` works and `/lessons` returns `503`, check the connection string, database user, and Atlas IP access list.
7. Use the Render service's HTTPS origin as `baseUrl` in Postman and as `VITE_API_URL` in the frontend repository. [Frontend deployment steps](https://github.com/Syed786-786/after-school-frontend#deploy-on-github-pages)

Render's Free web service can sleep after 15 minutes without traffic, so the first request after a break may take longer. [Render Free service behavior](https://render.com/docs/free)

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
