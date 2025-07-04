<template>
	<div class="w-full max-w-none p-12 text-4xl space-y-12">
		<h1 class="text-6xl font-extrabold text-center mb-12">Route Planner</h1>
		<div class="relative mb-4">
			<input
				v-model="searchQuery"
				@input="getAutocompletePredictions"
				type="text"
				placeholder="Enter a location"
				class="w-full px-4 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-3xl py-4 px-6"
			/>
			<ul
				v-if="predictions.length"
				class="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg"
			>
				<li
					v-for="prediction in predictions"
					:key="prediction.place_id"
					@click="selectPlace(prediction.place_id)"
					class="px-4 py-2 cursor-pointer hover:bg-gray-100 text-2xl py-4"
				>
					{{ prediction.description }}
				</li>
			</ul>
		</div>
		<ul v-if="stops.length" class="space-y-2">
			<li
				v-for="(stop, index) in stops"
				:key="index"
				class="p-3 bg-white border rounded-md shadow-sm flex justify-between items-center"
			>
				<span class="text-2xl">{{ stop.name }}</span>
			</li>
		</ul>
		<div class="w-full mt-6" style="height: 500px" ref="mapContainer"></div>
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
