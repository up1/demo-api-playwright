import { test, expect } from '@playwright/test';
import { http, HttpResponse, passthrough } from 'msw';
import { setupServer } from 'msw/node';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// The Express app exports itself and only listens when run directly,
// so the test can inject it into the same Node process as MSW.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const app = require('../api/server.js');

const UPSTREAM = 'https://dummyjson.com/posts';

// MSW intercepts outgoing requests (axios -> dummyjson.com) in this process.
// Initial handler lets the test's own calls to the local app through untouched.
const mswServer = setupServer(http.all('http://127.0.0.1:*/*', () => passthrough()));

let server: Server;
let baseURL: string;

test.beforeAll(async () => {
  // Any other unmocked request (e.g. a real call to dummyjson.com) fails the test.
  mswServer.listen({ onUnhandledRequest: 'error' });
  await new Promise<void>((resolve) => {
    server = app.listen(0, resolve);
  });
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

test.afterEach(() => mswServer.resetHandlers());

test.afterAll(async () => {
  mswServer.close();
  await new Promise((resolve) => server.close(resolve));
});

test.describe('GET /api/posts (upstream mocked with MSW)', () => {
  test('returns only the first 2 posts as { id, title }', async ({ request }) => {
    mswServer.use(
      http.get(UPSTREAM, () =>
        HttpResponse.json({
          posts: [
            { id: 1, title: 'First', body: 'body 1', userId: 9 },
            { id: 2, title: 'Second', body: 'body 2', userId: 8 },
            { id: 3, title: 'Third', body: 'body 3', userId: 7 },
          ],
          total: 3,
          skip: 0,
          limit: 30,
        }),
      ),
    );

    const res = await request.get(`${baseURL}/api/posts`);

    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual([
      { id: 1, title: 'First' },
      { id: 2, title: 'Second' },
    ]);
  });

  test('returns fewer items when upstream has less than 2 posts', async ({ request }) => {
    mswServer.use(
      http.get(UPSTREAM, () =>
        HttpResponse.json({ posts: [{ id: 5, title: 'Only one', body: 'x' }] }),
      ),
    );

    const res = await request.get(`${baseURL}/api/posts`);

    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual([{ id: 5, title: 'Only one' }]);
  });

  test('returns 502 when upstream responds with 500', async ({ request }) => {
    mswServer.use(http.get(UPSTREAM, () => new HttpResponse(null, { status: 500 })));

    const res = await request.get(`${baseURL}/api/posts`);

    expect(res.status()).toBe(502);
    expect(await res.json()).toEqual({ error: 'Failed to fetch posts from upstream' });
  });

  test('returns 502 when upstream is unreachable', async ({ request }) => {
    mswServer.use(http.get(UPSTREAM, () => HttpResponse.error()));

    const res = await request.get(`${baseURL}/api/posts`);

    expect(res.status()).toBe(502);
    expect(await res.json()).toEqual({ error: 'Failed to fetch posts from upstream' });
  });
});
