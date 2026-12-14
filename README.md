# Demo API

REST API built with Node.js, Express and axios.

`GET /api/posts` calls `https://dummyjson.com/posts` and returns only the first 2 posts as `[{ id, title }]`.

## 1. Steps to run

```bash
# install dependencies
npm install

# start the server (default port 3000)
npm start
```

The server listens on http://localhost:3000. To use another port:

```bash
PORT=4000 npm start
```

## API documentation (Swagger / OpenAPI)

With the server running, open http://localhost:3000/doc for Swagger UI (the spec itself is served at `/doc/openapi.yaml`).

The spec is in [openapi.yaml](openapi.yaml). You can also paste it into https://editor.swagger.io or run:

```bash
npx @redocly/cli preview-docs openapi.yaml
```

## Deploy to Vercel

[vercel.json](vercel.json) routes `/api/posts` to the Express app in `api/server.js`.

```bash
npx vercel          # preview deployment (first run asks you to log in and link the project)
npx vercel --prod   # production deployment
```

Then test: `curl https://<your-deployment>.vercel.app/api/posts`

## 2. Test with curl

```bash
curl http://localhost:3000/api/posts
```

Expected response (status 200):

```json
[
  { "id": 1, "title": "His mother had always taught him" },
  { "id": 2, "title": "He was an expert but not in a discipline" }
]
```

Show the status code too:

```bash
curl -i http://localhost:3000/api/posts
```

If dummyjson.com can't be reached, the API returns status 502:

```json
{ "error": "Failed to fetch posts from upstream" }
```
