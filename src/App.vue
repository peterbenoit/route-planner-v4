<template>
	<div class="min-h-screen bg-white">
		<div class="max-w-lg mx-auto pt-8 px-4 pb-0">
			<!-- Header -->
			<header class="mb-6">
				<h1 class="text-3xl font-semibold text-center text-[#1c1c1e]">
					<span class="text-[#007AFF]">Route</span>Planner
				</h1>
				<p class="text-center text-[#8e8e93] text-base mt-1">Plan your journey with ease</p>
			</header>

			<!-- Search Input -->
			<div class="relative mb-4">
				<div class="relative">
					<input
						v-model="searchQuery"
						@input="getAutocompletePredictions"
						type="text"
						placeholder="Search locations"
						class="w-full bg-[#f2f2f7] py-3 px-9 rounded-lg text-base outline-none text-[#1c1c1e] placeholder-[#8e8e93] border-0"
					/>
					<div
						class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-5 w-5 text-[#8e8e93]"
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
				</div>
				<ul
					v-if="predictions.length"
					class="absolute z-10 w-full mt-1 bg-white rounded-lg shadow-md overflow-hidden border border-[#e5e5ea]"
				>
					<li
						v-for="prediction in predictions"
						:key="prediction.place_id"
						@click="selectPlace(prediction.place_id)"
						class="px-4 py-3 cursor-pointer hover:bg-[#f2f2f7] flex items-center border-b border-[#e5e5ea] last:border-0"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-4 w-4 text-[#007AFF] mr-2 flex-shrink-0"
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
						<span class="text-[#1c1c1e] text-sm">{{ prediction.description }}</span>
					</li>
				</ul>
			</div>

			<!-- Stops List -->
			<div v-if="stops.length" class="mb-4 border-b border-[#e5e5ea] pb-4">
				<div class="flex items-center justify-between mb-2">
					<h2 class="text-lg font-medium text-[#1c1c1e]">Your Route</h2>
				</div>
				<ul class="space-y-2">
					<li
						v-for="(stop, index) in stops"
						:key="index"
						class="flex items-center py-2 border-b border-[#e5e5ea] last:border-0"
					>
						<div
							class="h-6 w-6 rounded-full bg-[#007AFF] text-white flex items-center justify-center text-xs font-medium mr-3"
						>
							{{ index + 1 }}
						</div>
						<span class="text-[#1c1c1e] text-sm">{{ stop.name }}</span>
					</li>
				</ul>
			</div>

			<!-- Map Controls -->
			<div class="rounded-lg overflow-hidden mb-4">
				<div
					class="flex justify-between bg-white border border-[#e5e5ea] rounded-lg overflow-hidden"
				>
					<button
						class="px-4 py-2 text-[#007AFF] font-medium text-sm bg-white flex-1 text-center"
					>
						Map
					</button>
					<button
						class="px-4 py-2 text-[#8e8e93] font-medium text-sm bg-[#f2f2f7] flex-1 text-center"
					>
						Satellite
					</button>
				</div>
			</div>

			<!-- Map -->
			<div class="rounded-lg overflow-hidden shadow-sm border border-[#e5e5ea]">
				<div class="w-full h-[450px]" ref="mapContainer"></div>
			</div>

			<!-- Map Attribution -->
			<div class="flex justify-between items-center text-xs text-[#8e8e93] mt-1 px-1">
				<div class="flex items-center">
					<span>Map Data</span>
					<span class="mx-1">·</span>
					<span>Terms</span>
				</div>
				<span>Report a map error</span>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';

const stops = ref([]);
const searchQuery = ref('');
const predictions = ref([]);
let debounceTimer = null;

const map = ref(null);
const mapContainer = ref(null);
const markers = ref([]);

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
				name: place.formatted_address,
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
			center: { lat: -34.397, lng: 150.644 },
			zoom: 8,
		});
	}
};

onMounted(() => {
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
		if (!map.value) return;

		// Clear existing markers
		markers.value.forEach(marker => marker.setMap(null));
		markers.value = [];

		if (newStops.length === 0) {
			// Reset map view if no stops
			map.value.setCenter({ lat: -34.397, lng: 150.644 });
			map.value.setZoom(8);
			return;
		}

		const bounds = new google.maps.LatLngBounds();

		newStops.forEach(stop => {
			const marker = new google.maps.Marker({
				position: stop.location,
				map: map.value,
				title: stop.name,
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
	},
	{ deep: true }
);
</script>
