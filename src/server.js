import app from './app.js';

const PORT = 4000;

app.listen(PORT, () => {
  console.log(`\nApp running on http://localhost:${PORT} or http://127.0.0.1:${PORT} :)\n`);
});
