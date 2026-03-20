const ALLOWED_ORIGINS = (
	process.env.ALLOWED_ORIGIN || 'https://www.route-hub.com,https://routehub.vercel.app'
)
	.split(',')
	.map(o => o.trim());

export default async function handler(req, res) {
	if (req.method !== 'GET') {
		res.setHeader('Allow', 'GET');
		return res.status(405).json({ error: 'Method not allowed' });
	}

	const origin = req.headers['origin'] || req.headers['referer'] || '';
	if (!ALLOWED_ORIGINS.some(o => origin.startsWith(o))) {
		return res.status(403).json({ error: 'Forbidden' });
	}

	const { search } = req.query;

	if (!search || typeof search !== 'string' || search.trim().length === 0) {
		return res.status(400).json({ error: 'Missing or invalid "search" parameter' });
	}

	const apiKey = process.env.GOOGLE_MAPS_API_KEY;
	const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
		search
	)}&key=${apiKey}`;

	try {
		const response = await fetch(url);
		const data = await response.json();
		res.status(200).json(data);
	} catch (error) {
		res.status(500).json({ error: 'Failed to fetch data' });
	}
}
