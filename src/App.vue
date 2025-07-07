<template>
	<div class="min-h-screen bg-white w-full">
		<div class="w-full pb-16">
			<!-- Map -->
			<div class="w-full">
				<div class="w-full h-[300px]" ref="mapContainer"></div>
			</div>

			<!-- Search Input -->
			<div class="absolute my-3 px-3 w-full max-w-md top-0">
				<div class="relative">
					<input
						v-model="searchQuery"
						@input="getAutocompletePredictions"
						type="text"
						name="search"
						placeholder="Search Route Locations"
						:class="`w-full py-3 pl-11 pr-9 text-base outline-none text-black border-0 shadow-md
						${predictions.length ? 'rounded-t-lg rounded-b-none' : 'rounded-lg'}
						bg-opacity-75 bg-white hover:bg-opacity-100 focus:bg-opacity-100 active:bg-opacity-100
						transition-all duration-200`"
					/>
					<div
						class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-5 w-5 text-gray-500"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
							/>
						</svg>
					</div>
					<!-- Clear button -->
					<div
						v-if="searchQuery.length > 0"
						class="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
						@click="
							searchQuery = '';
							predictions = [];
						"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-5 w-5 text-gray-400 hover:text-gray-600"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</div>
				</div>
				<ul
					v-if="predictions.length"
					class="absolute z-10 left-0 right-0 mt-0 bg-white rounded-b-lg rounded-t-none shadow-lg overflow-hidden mx-3"
				>
					<li
						v-for="prediction in predictions"
						:key="prediction.place_id"
						@click="selectPlace(prediction.place_id)"
						class="px-4 py-3 cursor-pointer hover:bg-gray-100 flex items-center border-b border-gray-200"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-5 w-5 text-blue-500 mr-3 flex-shrink-0"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
							/>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
							/>
						</svg>
						<span class="text-gray-800 truncate">{{ prediction.description }}</span>
					</li>
				</ul>
			</div>

			<!-- Welcome/Instructions when no stops -->
			<div v-if="!stops.length" class="p-3 pt-0">
				<div class="bg-white rounded-lg shadow-md p-6">
					<h2 class="text-xl font-bold text-gray-800 mb-3">Route Planner</h2>
					<div class="space-y-4">
						<div>
							<h3 class="font-medium text-gray-700 mb-2">What is this app?</h3>
							<p class="text-gray-600">
								This is a simple route planning tool that helps you map out multiple
								destinations. Add locations, drag to reorder them, and visualize
								your route on the map.
							</p>
						</div>
						<div>
							<h3 class="font-medium text-gray-700 mb-2">How to use it:</h3>
							<ol class="list-decimal ml-5 text-gray-600 space-y-2">
								<li>Search for a location using the search bar at the top</li>
								<li>Click on a search result to add it to your route</li>
								<li>Add multiple stops to create your complete route</li>
								<li>Drag and drop to reorder your stops as needed</li>
								<li>
									The map will automatically update to show stops on your route
								</li>
							</ol>
						</div>
						<div class="bg-blue-50 p-3 rounded-md border border-blue-100">
							<div class="flex">
								<div class="flex-shrink-0">
									<svg
										class="h-5 w-5 text-blue-400"
										xmlns="http://www.w3.org/2000/svg"
										viewBox="0 0 20 20"
										fill="currentColor"
									>
										<path
											fill-rule="evenodd"
											d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
											clip-rule="evenodd"
										/>
									</svg>
								</div>
								<div class="ml-3">
									<p class="text-sm text-blue-700">
										Get started by searching for your first destination above!
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Stops List -->
			<div v-if="stops.length" class="px-3">
				<div class="bg-white shadow-md p-6">
					<div class="flex items-center justify-between mb-3">
						<h2 class="text-lg font-medium text-gray-800">Waypoints</h2>
						<div class="flex items-center space-x-2 text-xs text-gray-500">
							<div class="flex items-center">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-4 w-4 mr-1"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
									/>
								</svg>
								<span>Drag to reorder</span>
							</div>
							<span class="text-gray-300">|</span>
							<button @click="clearAll()" class="text-red-500 hover:underline">
								Clear All
							</button>
						</div>
					</div>
					<draggable
						v-model="stops"
						item-key="name"
						tag="ul"
						class="space-y-2"
						:animation="200"
						ghost-class="opacity-50"
						drag-class="dragging"
					>
						<template #item="{ element: stop, index }">
							<li
								class="flex items-center py-3 px-3 border border-gray-200 rounded-md bg-white hover:bg-gray-50 cursor-grab active:cursor-grabbing transition-colors"
							>
								<div class="flex items-center mr-3 text-gray-400">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-5 w-5"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M4 6h16M4 12h16M4 18h16"
										/>
									</svg>
								</div>
								<div
									class="h-6 w-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-medium mr-3 flex-shrink-0"
								>
									{{ index + 1 }}
								</div>
								<span class="text-gray-800 text-sm flex-grow truncate">{{
									stop.name
								}}</span>
								<button
									@click.stop="removeStop(index)"
									class="ml-3 w-6 h-6 text-2xl text-red-500 flex items-center justify-center hover:text-red-600 transition-colors flex-shrink-0"
								>
									&times;
								</button>
							</li>
						</template>
					</draggable>
				</div>
			</div>
		</div>

		<!-- Sticky Bottom Action Panel -->
		<div
			v-if="stops.length > 0"
			class="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200 px-4 py-3 z-20"
		>
			<div class="flex items-center gap-4 max-w-screen-lg mx-auto">
				<button
					@click="openGoogleMaps"
					class="flex-1 flex items-center justify-center gap-2 bg-white border border-blue-500 text-blue-600 py-2.5 px-4 rounded-full font-medium hover:bg-blue-50 transition-colors shadow-sm"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5"
						viewBox="0 0 24 24"
						fill="currentColor"
					>
						<path
							d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
						/>
					</svg>
					Open in Google Maps
				</button>
				<button
					@click="handleSortRoute"
					class="flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 px-6 rounded-full font-medium hover:bg-blue-700 transition-colors shadow-sm"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="18px"
						height="18px"
						viewBox="0 0 56 56"
					>
						<path
							fill="currentColor"
							fill-rule="evenodd"
							d="M15.172 10a2 2 0 0 1 2 2v27.2l3.785-3.786a2 2 0 0 1 2.828 2.829l-7.07 7.07l-.122.113l-.128.1a2 2 0 0 1-2.63-.038l-.178-.174l-7.071-7.071a2 2 0 0 1 2.828-2.829l3.758 3.758V12a2 2 0 0 1 2-2M31 28a2 2 0 1 1 0 4h-8a2 2 0 1 1 0-4zm8-8a2 2 0 1 1 0 4H23a2 2 0 1 1 0-4zm8-8a2 2 0 1 1 0 4H23a2 2 0 1 1 0-4z"
						/>
					</svg>
					Sort Route
				</button>
			</div>
		</div>
	</div>
</template>

<script setup>
console.log('App.vue script initialized');
import { ref, onMounted, watch } from 'vue';
import draggable from 'vuedraggable';
import { Loader } from '@googlemaps/js-api-loader';

const stops = ref([]);
const searchQuery = ref('');
const predictions = ref([]);
let debounceTimer = null;

const map = ref(null);
const mapContainer = ref(null);
const markers = [];

const removeStop = index => {
	console.log('removeStop called for index:', index, 'current stops:', stops.value);
	stops.value.splice(index, 1);
	console.log('stops.value now:', stops.value);
};

const clearAll = () => {
	console.log('clearAll() called, current stops:', stops.value);
	stops.value = [];
	console.log('stops.value now:', stops.value);
};

// Backup: open Google Maps with lat/lon coordinates
const openGoogleMapsLatLng = () => {
	if (stops.value.length === 0) return;

	const waypoints = stops.value
		.map(stop => `${stop.location.lat},${stop.location.lng}`)
		.join('/');

	const url = `https://www.google.com/maps/dir/${waypoints}`;
	console.log('Opening Google Maps with lat/lon URL:', url);
	window.open(url, '_blank');
};

// Main: open Google Maps with place names
const openGoogleMaps = () => {
	if (stops.value.length === 0) return;

	const waypoints = stops.value.map(stop => encodeURIComponent(stop.name)).join('/');

	const url = `https://www.google.com/maps/dir/${waypoints}`;
	console.log('Opening Google Maps with name-based URL:', url);
	window.open(url, '_blank');
};

const updateMapMarkers = newStops => {
	console.log('--- updateMapMarkers entry ---');
	console.log('updateMapMarkers called with stops:', newStops);
	console.log('Markers array before clear:', markers.length);
	if (!map.value) return;

	// Clear existing markers with support for both Marker and AdvancedMarkerElement
	console.log('Clearing existing markers...');
	markers.forEach((marker, i) => {
		console.log(`Removing marker ${i}:`, marker);
		if (typeof marker.setMap === 'function') {
			// Remove classic Marker
			marker.setMap(null);
			console.log(`Marker ${i} setMap(null) called`);
			console.log(`Marker ${i} getMap() after removal:`, marker.getMap());
		} else if ('map' in marker) {
			// Remove AdvancedMarkerElement
			marker.map = null;
			console.log(`Advanced marker ${i}.map = null called`);
			// For advanced markers, getMap may not exist
		} else {
			console.warn(`Marker ${i} could not be removed: no setMap or map property`);
		}
	});
	markers.length = 0;
	console.log('Markers after clear loop, getMap for each (should be null):', markers);

	if (newStops.length === 0) {
		console.log('No stops left, resetting map view');
		// Reset map view if no stops
		map.value.setCenter({ lat: 39.8283, lng: -98.5795 });
		map.value.setZoom(3);
		return;
	}

	console.log('Rendering new stop markers for:', newStops);
	const bounds = new google.maps.LatLngBounds();

	newStops.forEach((stop, index) => {
		console.log(`Adding marker ${index + 1} for`, stop.name, stop.location);
		const marker = new google.maps.Marker({
			position: stop.location,
			map: map.value,
			title: stop.name,
			icon: {
				url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
      <svg width="32" height="32" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg">
        <g fill="none">
          <path d="M24 0C12 0 4 10 4 18.5 4 27 24 48 24 48s20-21 20-29.5C44 10 36 0 24 0z" fill="#dd4b3e"/>
          <circle cx="24" cy="18" r="14" fill="#FFFFFF"/>
          <text x="24" y="26" font-size="22" font-family="Arial" font-weight="bold" fill="#dd4b3e" text-anchor="middle">${
				index + 1
			}</text>
        </g>
      </svg>`)}`,
				scaledSize: new google.maps.Size(32, 32),
				anchor: new google.maps.Point(16, 32),
			},
		});
		markers.push(marker);
		console.log(`Marker ${index + 1} getMap() after creation:`, marker.getMap());
		bounds.extend(marker.getPosition());
	});

	console.log('Total markers after render:', markers.length);
	if (newStops.length > 1) {
		map.value.fitBounds(bounds);
	} else {
		map.value.setCenter(newStops[0].location);
		map.value.setZoom(12);
	}
};

const getAutocompletePredictions = () => {
	clearTimeout(debounceTimer);
	if (searchQuery.value.length < 3) {
		predictions.value = [];
		return;
	}
	console.log('Fetching autocomplete for:', searchQuery.value);
	debounceTimer = setTimeout(async () => {
		try {
			const response = await fetch(`/api/autocomplete?search=${searchQuery.value}`);
			const data = await response.json();
			if (data.predictions) {
				predictions.value = data.predictions;
			}
		} catch (error) {
			console.error('Error fetching autocomplete predictions:', error);
		}
	}, 300); // 300ms debounce
};

const selectPlace = async placeId => {
	console.log('selectPlace called with placeId:', placeId);
	try {
		const response = await fetch(`/api/placedetails?placeId=${placeId}`);
		const data = await response.json();
		if (data.result) {
			const place = data.result;
			stops.value.push({
				name:
					place.name !== undefined && place.name !== ''
						? place.name
						: place.formatted_address,
				location: place.geometry.location,
			});
			console.log('stops after selectPlace:', stops.value);
			searchQuery.value = '';
			predictions.value = [];
		}
	} catch (error) {
		console.error('Error fetching place details:', error);
	}
};

const sortWaypointsByProximity = async waypoints => {
	if (!waypoints || waypoints.length === 0) return [];

	const sorted = [waypoints[0]];
	const remaining = waypoints.slice(1);

	while (remaining.length) {
		const last = sorted[sorted.length - 1];
		let nearestIndex = 0;
		let nearestDistance = Number.POSITIVE_INFINITY;

		for (let i = 0; i < remaining.length; i++) {
			const wp = remaining[i];
			const dLat = wp.lat - last.lat;
			const dLng = wp.lng - last.lng;
			const dist = dLat * dLat + dLng * dLng;
			if (dist < nearestDistance) {
				nearestDistance = dist;
				nearestIndex = i;
			}
		}

		sorted.push(remaining.splice(nearestIndex, 1)[0]);
	}

	return sorted;
};

const handleSortRoute = async () => {
	if (stops.value.length === 0) return;

	// Validate all waypoints have lat and lng
	for (const stop of stops.value) {
		if (
			!stop.location ||
			typeof stop.location.lat !== 'number' ||
			typeof stop.location.lng !== 'number'
		) {
			alert('One or more stops have invalid location data. Cannot sort route.');
			return;
		}
	}

	// Map stops to simple lat/lng objects for sorting
	const waypoints = stops.value.map(s => ({ lat: s.location.lat, lng: s.location.lng }));

	const sortedCoords = await sortWaypointsByProximity(waypoints);

	// Build new stops array in sorted order
	const sortedStops = sortedCoords.map(coord =>
		stops.value.find(stop => stop.location.lat === coord.lat && stop.location.lng === coord.lng)
	);

	// Update stops with sorted array
	stops.value = sortedStops.filter(Boolean);
};

const initMap = async () => {
	const loader = new Loader({
		apiKey: 'REDACTED_MAPS_API_KEY',
		version: 'weekly',
		libraries: ['places'],
	});

	await loader.load();
	console.log('Google Maps API loaded, initializing map');

	if (mapContainer.value) {
		const { Map } = await google.maps.importLibrary('maps');
		// ensure marker library is loaded for AdvancedMarkerElement support
		await google.maps.importLibrary('marker');
		map.value = new Map(mapContainer.value, {
			center: { lat: 39.8283, lng: -98.5795 },
			zoom: 3,
			disableDefaultUI: true,
			mapId: '6c49cc05dddf33d6c1601c72',
		});
		updateMapMarkers(stops.value);
	}
};

onMounted(() => {
	const savedStops = localStorage.getItem('savedStops');
	if (savedStops) {
		try {
			const parsedStops = JSON.parse(savedStops);
			if (Array.isArray(parsedStops)) {
				stops.value = parsedStops;
			}
		} catch (e) {
			console.error('Error loading saved stops:', e);
			localStorage.removeItem('savedStops');
		}
	}
	console.log('Loaded savedStops from localStorage:', savedStops);
	initMap();
});

watch(
	stops,
	newStops => {
		console.log('watch on stops triggered with:', newStops);
		localStorage.setItem('savedStops', JSON.stringify(newStops));
		updateMapMarkers(newStops);
	},
	{ deep: true }
);
</script>
