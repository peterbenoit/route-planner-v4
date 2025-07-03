<template>
  <div class="max-w-lg mx-auto p-6">
    <h1 class="text-2xl font-bold text-center mb-6">Route Planner</h1>
    <div class="relative mb-4">
      <input
        v-model="searchQuery"
        @input="getAutocompletePredictions"
        type="text"
        placeholder="Enter a location"
        class="w-full px-4 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
      />
      <ul v-if="predictions.length" class="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg">
        <li
          v-for="prediction in predictions"
          :key="prediction.place_id"
          @click="selectPlace(prediction.place_id)"
          class="px-4 py-2 cursor-pointer hover:bg-gray-100"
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
        <span>{{ stop.name }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const stops = ref([]);
const searchQuery = ref('');
const predictions = ref([]);
let debounceTimer = null;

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

const selectPlace = async (placeId) => {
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
</script>
