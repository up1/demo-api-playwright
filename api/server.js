const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/api/posts', async (req, res) => {
  try {
    const response = await axios.get('https://dummyjson.com/posts');
    const posts = response.data.posts
      .slice(0, 2)
      .map(({ id, title }) => ({ id, title }));
    res.json(posts);
  } catch (err) {
    res.status(502).json({ error: 'Failed to fetch posts from upstream' });
  }
});

// Swagger UI (loaded from CDN) at /doc, spec at /doc/openapi.yaml
app.get('/doc/openapi.yaml', (req, res) => {
  res.type('text/yaml').sendFile(path.join(__dirname, '..', 'openapi.yaml'));
});

app.get('/doc', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Demo API docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>SwaggerUIBundle({ url: '/doc/openapi.yaml', dom_id: '#swagger-ui' });</script>
</body>
</html>`);
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
}

module.exports = app;
