# Testing with Playwright

API tests for `GET /api/posts` using [Playwright Test](https://playwright.dev/docs/api-testing). The upstream `https://dummyjson.com/posts` is mocked with [MSW](https://mswjs.io) (Mock Service Worker), so the tests run offline and are deterministic.

## Run the tests

```bash
npm install

# run the API tests (all browser projects)
npx playwright test tests/posts.api.spec.ts

# a single project
npx playwright test tests/posts.api.spec.ts --project=chromium

# open the HTML report
npx playwright show-report
```

You don't need to run `npm start`: the test starts the app itself.

## How it works

1. `api/server.js` exports the Express `app` and only calls `listen` when run directly.
2. The test imports the app and starts it on a random free port (`app.listen(0)`) in `beforeAll`.
3. MSW's `setupServer` (from `msw/node`) runs in the same Node process and intercepts outgoing requests made by axios to `https://dummyjson.com/posts`.
4. Each test registers its own handler with `mswServer.use(...)`; handlers are reset after every test (`resetHandlers`).
5. The test calls the app through Playwright's `request` fixture and asserts on status and body.

Request handling rules:

| Request | Behavior |
| --- | --- |
| `http://127.0.0.1:*` (test to local app) | passed through (`passthrough()`) |
| `https://dummyjson.com/posts` | answered by the per-test MSW handler |
| anything else | fails the test (`onUnhandledRequest: 'error'`) |

## Test cases

File: [tests/posts.api.spec.ts](tests/posts.api.spec.ts)

| # | Test | Upstream mock | Expected result |
| --- | --- | --- | --- |
| 1 | returns only the first 2 posts as `{ id, title }` | 200 with 3 posts | 200, `[{id:1,title:'First'},{id:2,title:'Second'}]` |
| 2 | returns fewer items when upstream has less than 2 posts | 200 with 1 post | 200, `[{id:5,title:'Only one'}]` |
| 3 | returns 502 when upstream responds with 500 | 500 | 502, `{ error: 'Failed to fetch posts from upstream' }` |
| 4 | returns 502 when upstream is unreachable | network error | 502, `{ error: 'Failed to fetch posts from upstream' }` |

## Results

4 tests x 3 projects (chromium, firefox, webkit) = **12 passed**.

## Other files

- [playwright.config.ts](playwright.config.ts): Playwright configuration (`testDir: ./tests`, HTML reporter, three browser projects).
- [tests/example.spec.ts](tests/example.spec.ts): default Playwright sample; it visits playwright.dev, so it needs internet access.
