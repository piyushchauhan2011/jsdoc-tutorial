import assert from 'node:assert/strict';
import { test } from 'node:test';

import app from '../src/app.js';

test('GET /health returns ok status', async () => {
  const server = app.listen(0);
  const address = /** @type {import('node:net').AddressInfo} */ (server.address());
  const { port } = address;

  try {
    const res = await fetch(`http://localhost:${port}/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body, { status: 'ok' });
  } finally {
    server.close();
  }
});
