import axios from 'axios';

export default async function handler(req, res) {
  const referer = req.headers.referer || '';
  if (!referer.startsWith('https://') && !referer.startsWith('http://')) {
    res.statusCode = 403;
    return res.end(JSON.stringify({ error: 'Access denied' }));
  }

  try {
    console.log('Backend var:', process.env.PRIVATE_BACKEND_SECRET);
    const response = await axios.get('https://jsonplaceholder.typicode.com/posts');
    const posts = response.data.slice(0, 10);
    const random = posts[Math.floor(Math.random() * posts.length)];

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=60');
    res.end(JSON.stringify({
      message: random.title,
      backendSecret: process.env.PRIVATE_BACKEND_SECRET,
    }));
  } catch (error) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Failed to fetch data' }));
  }
}
