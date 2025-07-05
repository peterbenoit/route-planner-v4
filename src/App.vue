<template>
	<div class="min-h-screen bg-white w-full">
		<div class="w-full pb-0">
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
						placeholder="Search locations"
						:class="`w-full py-3 pl-11 pr-9 text-base outline-none text-black border-0 shadow-md ${
							predictions.length ? 'rounded-t-lg rounded-b-none' : 'rounded-lg'
						}`"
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

			<!-- Stops List!!!! -->
			<div v-if="stops.length" class="mb-4 px-3">
				<div class="flex items-center justify-between mb-2">
					<h2 class="text-lg font-medium text-gray-800">Your Route</h2>
					<div class="text-xs text-gray-500 flex items-center">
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
						Drag to reorder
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
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import draggable from 'vuedraggable';

const stops = ref([]);
const searchQuery = ref('');
const predictions = ref([]);
let debounceTimer = null;

const map = ref(null);
const mapContainer = ref(null);
const markers = ref([]);

const removeStop = index => {
	stops.value.splice(index, 1);
};

const updateMapMarkers = newStops => {
	if (!map.value) return;

	// Clear existing markers
	markers.value.forEach(marker => marker.setMap(null));
	markers.value = [];

	if (newStops.length === 0) {
		// Reset map view if no stops
		map.value.setCenter({ lat: 39.8283, lng: -98.5795 });
		map.value.setZoom(3);
		return;
	}

	const bounds = new google.maps.LatLngBounds();

	newStops.forEach((stop, index) => {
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
		markers.value.push(marker);
		bounds.extend(marker.getPosition());
	});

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
			searchQuery.value = '';
			predictions.value = [];
		}
	} catch (error) {
		console.error('Error fetching place details:', error);
	}
};

const initMap = () => {
	if (mapContainer.value) {
		map.value = new google.maps.Map(mapContainer.value, {
			center: { lat: 39.8283, lng: -98.5795 },
			zoom: 3,
			disableDefaultUI: true,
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

	if (window.google && window.google.maps) {
		initMap();
	} else {
		const script = document.createElement('script');
		script.src = `https://maps.googleapis.com/maps/api/js?key=REDACTED_MAPS_API_KEY&libraries=places`;
		script.async = true;
		script.onload = initMap;
		document.head.appendChild(script);
	}
});

watch(
	stops,
	newStops => {
		localStorage.setItem('savedStops', JSON.stringify(newStops));
		updateMapMarkers(newStops);
	},
	{ deep: true }
);
</script>
