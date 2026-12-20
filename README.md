# Assignment 2 — Online Bookstore Management API

RESTful backend built with Node.js, Express, and MongoDB for Web Technologies (CS 224).

## Run locally

1. Install Node.js and MongoDB, or use a MongoDB Atlas connection string.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI`.
4. Run `npm start` (or `npm run dev` during development).

The API starts at `http://localhost:3000`.
Run `npm test` to execute the API integration checks. Tests use the MongoDB
connection configured in `.env`.

## Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/books` | List books; supports `author`, `genre`, `page`, and `limit` |
| GET | `/api/books/:id` | Get one book |
| POST | `/api/books` | Add a book |
| PUT | `/api/books/:id` | Update a book |
| DELETE | `/api/books/:id` | Delete a book |

POST/PUT JSON example:

```json
{
  "title": "The Pragmatic Programmer",
  "author": "Andrew Hunt",
  "genre": "Technology",
  "price": 35.99,
  "publishedDate": "1999-10-20",
  "inStock": true
}
```

Both POST and PUT require `title`, `author`, and `price`. PUT requests should
send all three required fields, along with any optional fields to update.

Import `postman/Bookstore-API.postman_collection.json` into Postman to test the routes.
Run the collection in order; the POST request stores its new book ID for the
remaining requests. The DELETE request removes that test record.

## Public deployment

The local URL is not publicly accessible. To deploy, create a MongoDB Atlas
database, then create a web service on Render from this repository with
`Assignment 2` as the root directory, `npm install` as the build command, and
`npm start` as the start command. Set `MONGODB_URI` in the hosting provider's
environment settings; never commit or upload the real `.env` file. After
deployment, check the service root and `/api/books` using the assigned public
URL.
