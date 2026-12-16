import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { validate } from '../middlewares/validate.js';
import { calculate } from '../lib/calculator.js';

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('Calculator unit tests', () => {
  it('adds two numbers', () => {
    assert.equal(calculate({ a: 10, b: 5, op: 'add' }), 15);
  });

  it('throws 400 on division by zero', () => {
    assert.throws(() => calculate({ a: 10, b: 0, op: 'div' }), { status: 400 });
  });
});

describe('Validate middleware', () => {
  const schema = {
    title: { type: 'string', required: true, min: 3 },
    count: { type: 'integer', required: true, min: 1 },
  };

  it('collects field errors and passes 400 error to next', () => {
    const mw = validate(schema);
    const req = { body: { title: 'a', count: 'abc' } };
    let capturedErr = null;
    mw(req, {}, (err) => { capturedErr = err; });
    assert.equal(capturedErr.status, 400);
    assert.ok(capturedErr.details.title);
    assert.ok(capturedErr.details.count);
  });

  it('calls next() with no error when valid', () => {
    const mw = validate(schema);
    const req = { body: { title: 'Valid Title', count: '5' } };
    let capturedErr = null;
    mw(req, {}, (err) => { capturedErr = err; });
    assert.equal(capturedErr, undefined);
  });
});

describe('JSON API endpoints', () => {
  it('GET /api/items returns 200 and array', async () => {
    const res = await fetch(`${baseUrl}/api/items`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(Array.isArray(body));
    assert.ok(body.length >= 8);
  });

  it('GET /api/items rejects invalid sort with 400', async () => {
    const res = await fetch(`${baseUrl}/api/items?sort=unknownField`);
    assert.equal(res.status, 400);
  });

  it('GET /api/items/:id returns 404 JSON for missing id', async () => {
    const res = await fetch(`${baseUrl}/api/items/non-existent-id`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.error, 'NotFound');
  });

  it('GET /api/calculate returns calculation result', async () => {
    const res = await fetch(`${baseUrl}/api/calculate?a=6&b=7&op=mul`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.result, 42);
  });
});