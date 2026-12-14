const express = require('express');
const axios = require('axios');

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

if (require.main === module) {
  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
}

module.exports = app;
