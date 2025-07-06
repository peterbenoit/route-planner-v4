export default async function handler(req, res) {
	const { search } = req.query;
	const apiKey = process.env.GOOGLE_MAPS_API_KEY;
	const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
		search
	)}&key=${apiKey}`;

	console.log('Google Maps API Key:', process.env.GOOGLE_MAPS_API_KEY);
	console.log(`Fetching autocomplete data from: ${url}`);
	try {
		const response = await fetch(url);
		const data = await response.json();
		res.status(200).json(data);
	} catch (error) {
		res.status(500).json({ error: 'Failed to fetch data' });
	}
}
