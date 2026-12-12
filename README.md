# Wanderlust — Decoupled Full-Stack Stays Platform

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Passport.js](https://img.shields.io/badge/Passport.js-Session_Auth-34E27A?logo=passport&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-Image_Storage-3448C5?logo=cloudinary&logoColor=white)

Wanderlust is a stays marketplace in the middle of a **Strangler-Fig migration**: a React SPA is being introduced alongside the existing Express + EJS application. The Express service owns REST endpoints, MongoDB persistence, session-based Passport authentication, authorization, and Cloudinary-backed uploads.

## System architecture

```mermaid
flowchart LR
    Visitor[User browser]
    SPA[React SPA<br/>Vite + Tailwind CSS<br/>http://localhost:5173]
    Axios[Axios API client<br/>withCredentials: true]
    subgraph Backend[Express application<br/>http://localhost:5000]
        API[REST API<br/>/api/*]
        EJS[Legacy EJS server-rendered routes<br/>/listings and /user]
    end
    Session[Express Session<br/>Passport.js local auth]
    Upload[Multer multipart handler<br/>listing image field]
    Cloud[Cloudinary image storage]
    Mongo[(MongoDB<br/>local development database)]
    Atlas[(MongoDB Atlas<br/>deployment target)]

    Visitor --> SPA
    SPA --> Axios
    Axios -->|Credentialed JSON requests| API
    API --> Session
    Session -->|Session cookie| Axios
    API --> Upload
    Upload -->|Image upload| Cloud
    API -->|Mongoose queries| Mongo
    API -. "Use an Atlas URI for deployment" .-> Atlas
    Visitor -->|Legacy page navigation| EJS
    EJS -->|Server-rendered HTML| Visitor
```

> **Database configuration note:** `app.js` currently connects directly to `mongodb://127.0.0.1:27017/wanderlust`. Atlas is a deployment target, not the active database connection: the URI is hard-coded and is not read from an environment variable yet.

## Engineering highlights

- **Incremental Strangler-Fig migration:** React routes are added beside, not in place of, the existing EJS pages and endpoints.
- **Cross-origin session persistence:** CORS allows `http://localhost:5173` and `http://127.0.0.1:5173` with credentials. Axios sends requests with `withCredentials: true`; Passport identity is carried by the Express session cookie.
- **Multipart image uploads:** React create/edit forms submit `FormData` using the `listing[image]` file field. The API router sends images through Multer and Cloudinary storage.
- **Server-side authorization:** API middleware checks authentication, listing ownership, and review authorship before protected mutations. Listing and review payloads are validated with the existing Joi rules.
- **Responsive discovery UI:** The listings index supports client-side search across title, location, and country. Its price switch displays an **estimated 18% GST**; it does not persist or calculate tax in the database.
- **Legacy compatibility:** Existing EJS routes, views, and static assets remain available while the React surface grows.

## API reference

All endpoints are mounted under `/api`. Session cookies are used for authenticated requests. Protected endpoints return a JSON error such as `{"error":"You must be logged in"}` when unauthenticated.

<details>
<summary><strong>Listings</strong></summary>

| Method | Path | Auth required | Description |
|---|---|---:|---|
| `GET` | `/api/listings` | No | List listings. Optional `?q=` searches title, location, and country. |
| `GET` | `/api/listings/:id` | No | Get one listing with populated owner and reviews/authors. |
| `POST` | `/api/listings` | Yes | Create a listing. Accepts JSON or multipart form data. |
| `PUT` | `/api/listings/:id` | Yes, owner | Update a listing. Accepts JSON or multipart form data. |
| `DELETE` | `/api/listings/:id` | Yes, owner | Delete a listing and its related reviews. |

**Create/update JSON body**

```json
{
  "listing": {
    "title": "A cabin near the lake",
    "description": "A quiet place to unwind.",
    "location": "Nainital",
    "price": 4500,
    "country": "India"
  }
}
```

For multipart requests, send listing fields as `listing[title]`, `listing[description]`, `listing[location]`, `listing[price]`, and `listing[country]`; attach the optional image using the exact field name `listing[image]`.

**Sample responses**

**`GET /api/listings`**

```json
{
  "listings": [
    {
      "_id": "65f000000000000000000001",
      "title": "A cabin near the lake",
      "price": 4500,
      "location": "Nainital",
      "country": "India",
      "image": { "url": "https://res.cloudinary.com/example/image/upload/stay.jpg" },
      "owner": { "_id": "65f000000000000000000002", "username": "host" }
    }
  ]
}
```

**`GET /api/listings/:id`**

```json
{
  "listing": {
    "_id": "65f000000000000000000001",
    "title": "A cabin near the lake",
    "description": "A quiet place to unwind.",
    "price": 4500,
    "location": "Nainital",
    "country": "India",
    "owner": { "_id": "65f000000000000000000002", "username": "host" },
    "reviews": [
      {
        "_id": "65f000000000000000000003",
        "rating": 5,
        "comment": "A lovely stay.",
        "author": { "_id": "65f000000000000000000004", "username": "guest" }
      }
    ]
  }
}
```

**`POST /api/listings` (201) and `PUT /api/listings/:id` (200)**

```json
{ "listing": { "_id": "65f000000000000000000001", "title": "A cabin near the lake", "price": 4500 } }
```

**`DELETE /api/listings/:id` (200)**

```json
{ "message": "Listing deleted" }
```

</details>

<details>
<summary><strong>Reviews</strong></summary>

| Method | Path | Auth required | Description |
|---|---|---:|---|
| `POST` | `/api/listings/:id/reviews` | Yes | Add a review to a listing. |
| `DELETE` | `/api/listings/:id/reviews/:reviewId` | Yes, review author | Remove a review. |

**Create review request**

```json
{
  "review": {
    "rating": 5,
    "comment": "A lovely stay."
  }
}
```

**Sample responses**

**`POST /api/listings/:id/reviews` (201)**

```json
{
  "review": {
    "_id": "65f000000000000000000003",
    "rating": 5,
    "comment": "A lovely stay.",
    "author": "65f000000000000000000004"
  }
}

```

**`DELETE /api/listings/:id/reviews/:reviewId` (200)**

```json
{ "message": "Review deleted" }
```

</details>

<details>
<summary><strong>Authentication</strong></summary>

| Method | Path | Auth required | Description |
|---|---|---:|---|
| `POST` | `/api/users/signup` | No | Register a user and log them in, establishing a session. |
| `POST` | `/api/users/login` | No | Authenticate with Passport local strategy and establish a session. |
| `POST` | `/api/users/logout` | No | Log out the current session, if present. |
| `GET` | `/api/users/me` | No | Return the current session user, or `null` when signed out. |

**Request bodies**

**`POST /api/users/signup`**

```json
{ "username": "traveler", "email": "traveler@example.com", "password": "replace-with-a-password" }
```

**`POST /api/users/login`**

```json
{ "username": "traveler", "password": "replace-with-a-password" }
```

**Sample responses**

`POST /api/users/signup` (201) and `POST /api/users/login` (200):

```json
{ "user": { "id": "65f000000000000000000004", "username": "traveler", "email": "traveler@example.com" } }
```

`POST /api/users/logout` (200):

```json
{ "message": "Logged out" }
```

`GET /api/users/me` (signed in):

```json
{ "user": { "id": "65f000000000000000000004", "username": "traveler", "email": "traveler@example.com" } }
```

`GET /api/users/me` (signed out):

```json
{ "user": null }
```

</details>

## Local setup

### Prerequisites

- Node.js compatible with Vite 8 (Node.js `20.19+` or `22.12+`; newer supported releases are also suitable).
- npm.
- MongoDB running locally at `127.0.0.1:27017`.
- Cloudinary credentials for image uploads. They are not required just to browse existing listings.

### Environment template

Create a root `.env` file with placeholders replaced by your own credentials. **Never paste real secrets into this README or commit them.**

```dotenv
NODE_ENV=development
PORT=5000
HOST=0.0.0.0

CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret

MAP_TOKEN=your_mapbox_token
```

The current application reads the Cloudinary variables, `PORT`, and `HOST`; the legacy EJS map references `MAP_TOKEN`. MongoDB is currently hard-coded in `app.js`, so setting `MONGODB_URI` in `.env` alone will **not** change the database connection.

### Terminal 1 — Express API and EJS server

```powershell
cd D:\WANDERLUST
npm install
notepad .env
node app.js
```

After MongoDB connects, Express listens on `0.0.0.0:5000`. The API base URL is `http://localhost:5000/api`.

### Terminal 2 — React SPA

```powershell
cd D:\WANDERLUST\client
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The React API client targets `http://localhost:5000/api` and includes session credentials.

## Project layout

```text
.
├── Routes/                 # Legacy EJS routes and /api router
├── controlllers/            # EJS and JSON API controllers
├── middleware/              # API authentication, ownership, and validation guards
├── models/                  # Existing Mongoose listing, review, and user models
├── views/                   # Retained EJS server-rendered pages
├── public/                  # Retained static CSS and JavaScript
└── client/
    └── src/
        ├── context/          # React authentication context
        ├── components/       # Navbar, footer, and route guard
        └── pages/            # Listings, detail, forms, login, and signup
```

## Operational notes

- The Express API uses the existing local MongoDB connection. For an Atlas deployment, configure the application to use an Atlas connection URI and provision credentials securely.
- Express session configuration currently uses an in-code secret and the default session store. Replace these with production-grade secret management and a persistent session store before deployment.
- The client sends cookies with credentialed CORS requests; use the documented local hostnames consistently during development.
- `npm run build` and `npm run lint` are available from `client/`. The root `npm test` script is currently a placeholder.
