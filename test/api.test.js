const assert = require('node:assert/strict');
const test = require('node:test');
const mongoose = require('mongoose');
const app = require('../server');
const Book = require('../models/Book');

test('book API validates inputs and supports CRUD, search, and pagination', async (t) => {
  await mongoose.connect(process.env.MONGODB_URI);
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  let bookId;

  t.after(async () => {
    if (bookId) await Book.findByIdAndDelete(bookId);
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    await mongoose.disconnect();
  });

  let response = await fetch(`${baseUrl}/api/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'API test book', author: 'API test author' })
  });
  assert.equal(response.status, 400);

  response = await fetch(`${baseUrl}/api/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'API test book',
      author: 'API test author',
      genre: 'Testing',
      price: 4.5
    })
  });
  assert.equal(response.status, 201);
  const createdBook = await response.json();
  bookId = createdBook._id;
  assert.ok(bookId);

  response = await fetch(`${baseUrl}/api/books/${bookId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ price: 5 })
  });
  assert.equal(response.status, 400);
  assert.deepEqual((await response.json()).details, [
    'title is required',
    'author is required'
  ]);

  response = await fetch(`${baseUrl}/api/books/${bookId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'API test book updated',
      author: 'API test author',
      price: 5
    })
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).price, 5);

  response = await fetch(`${baseUrl}/api/books?author=API%20test%20author&genre=Testing`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.length, 1);

  response = await fetch(`${baseUrl}/api/books?page=1&limit=1`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).pagination.limit, 1);

  response = await fetch(`${baseUrl}/api/books/${bookId}`);
  assert.equal(response.status, 200);

  response = await fetch(`${baseUrl}/api/books/${bookId}`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  const deletedBookId = bookId;
  bookId = undefined;

  response = await fetch(`${baseUrl}/api/books/${deletedBookId}`);
  assert.equal(response.status, 404);

  response = await fetch(`${baseUrl}/api/books/not-an-object-id`);
  assert.equal(response.status, 400);

  response = await fetch(`${baseUrl}/api/unknown-route`);
  assert.equal(response.status, 404);

  response = await fetch(`${baseUrl}/api/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalid json'
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Invalid JSON request body' });
});
