<template>
	<div
		class="bottom-drawer max-w-4xl mx-auto px-[1rem]"
		:style="drawerStyle"
		:class="{ 'pointer-events-none bg-opacity-50': isModalOpen }"
		@click.self="open"
	>
		<div class="handle" @click="toggle"></div>
		<div
			class="flex items-center mb-2 ml-3 gap-2 cursor-pointer text-gray-400 mt-[-10px]"
			@click="toggle"
			:class="{ hidden: drawerState === 'closed' }"
		>
			<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
				<path
					fill="currentColor"
					d="M7.823 1.677L4.927 4.573A.25.25 0 0 0 5.104 5H7.25v3.236a.75.75 0 1 0 1.5 0V5h2.146a.25.25 0 0 0 .177-.427L8.177 1.677a.25.25 0 0 0-.354 0M13.75 11a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zm-3.75.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75M7.75 11a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5zM4 11.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75M1.75 11a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5z"
				/>
			</svg>
			<p class="text-xs text-gray-400">Tap to open</p>
		</div>
		<div class="drawer-content">
			<slot />
			<!-- Action Buttons -->
			<div class="flex justify-around items-center text-center">
				<div class="flex flex-col items-center space-y-1">
					<button
						@click="handleButtonClick('open-google-maps')"
						:disabled="stops.length <= 1"
						title="Open in Google Maps"
						class="bg-white border border-blue-500 text-blue-600 w-14 h-14 rounded-full flex items-center justify-center shadow-md hover:bg-blue-50 transition-colors disabled:cursor-not-allowed disabled:border-0 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-300 disabled:grayscale"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="18"
							height="28"
							viewBox="0 0 256 367"
						>
							<path
								fill="#34a853"
								d="M70.585 271.865a371 371 0 0 1 28.911 42.642c7.374 13.982 10.448 23.463 15.837 40.31c3.305 9.308 6.292 12.086 12.714 12.086c6.998 0 10.173-4.726 12.626-12.035c5.094-15.91 9.091-28.052 15.397-39.525c12.374-22.15 27.75-41.833 42.858-60.75c4.09-5.354 30.534-36.545 42.439-61.156c0 0 14.632-27.035 14.632-64.792c0-35.318-14.43-59.813-14.43-59.813l-41.545 11.126l-25.23 66.451l-6.242 9.163l-1.248 1.66l-1.66 2.078l-2.914 3.319l-4.164 4.163l-22.467 18.304l-56.17 32.432z"
							/>
							<path
								fill="#fbbc04"
								d="M12.612 188.892c13.709 31.313 40.145 58.839 58.031 82.995l95.001-112.534s-13.384 17.504-37.662 17.504c-27.043 0-48.89-21.595-48.89-48.825c0-18.673 11.234-31.501 11.234-31.501l-64.489 17.28z"
							/>
							<path
								fill="#4285f4"
								d="M166.705 5.787c31.552 10.173 58.558 31.53 74.893 63.023l-75.925 90.478s11.234-13.06 11.234-31.617c0-27.864-23.463-48.68-48.81-48.68c-23.969 0-37.735 17.475-37.735 17.475v-57z"
							/>
							<path
								fill="#1a73e8"
								d="M30.015 45.765C48.86 23.218 82.02 0 127.736 0c22.18 0 38.89 5.823 38.89 5.823L90.29 96.516H36.205z"
							/>
							<path
								fill="#ea4335"
								d="M12.612 188.892S0 164.194 0 128.414c0-33.817 13.146-63.377 30.015-82.649l60.318 50.759z"
							/>
						</svg>
					</button>
					<span class="text-xs font-medium text-gray-600">Google</span>
				</div>

				<!-- Sort Button -->
				<div class="flex flex-col items-center space-y-1">
					<button
						@click="handleButtonClick('handle-sort-stops')"
						:disabled="stops.length <= 1"
						title="Sort stops by distance"
						class="bg-blue-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-md hover:bg-blue-700 transition-colors disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="26px"
							height="26px"
							viewBox="0 0 56 56"
						>
							<path
								fill="currentColor"
								fill-rule="evenodd"
								d="M15.172 10a2 2 0 0 1 2 2v27.2l3.785-3.786a2 2 0 0 1 2.828 2.829l-7.07 7.07l-.122.113l-.128.1a2 2 0 0 1-2.63-.038l-.178-.174l-7.071-7.071a2 2 0 0 1 2.828-2.829l3.758 3.758V12a2 2 0 0 1 2-2M31 28a2 2 0 1 1 0 4h-8a2 2 0 1 1 0-4zm8-8a2 2 0 1 1 0 4H23a2 2 0 1 1 0-4zm8-8a2 2 0 1 1 0 4H23a2 2 0 1 1 0-4z"
							/>
						</svg>
					</button>
					<span class="text-xs font-medium text-gray-600">Sort</span>
				</div>

				<!-- Save Button -->
				<div class="flex flex-col items-center space-y-1">
					<button
						@click="handleButtonClick('open-save-modal')"
						:disabled="stops.length < 2"
						title="Save a route"
						class="bg-blue-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-md hover:bg-blue-700 transition-colors disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
							/>
						</svg>
					</button>
					<span class="text-xs font-medium text-gray-600">Save</span>
				</div>

				<!-- Load Button -->
				<div class="flex flex-col items-center space-y-1">
					<button
						title="Load a saved route"
						@click="handleButtonClick('open-load-modal')"
						:disabled="savedRoutes.length === 0"
						class="bg-blue-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-md hover:bg-blue-700 transition-colors disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
							/>
						</svg>
					</button>
					<span class="text-xs font-medium text-gray-600">Load</span>
				</div>

				<!-- Share Button -->
				<div class="flex flex-col items-center space-y-1">
					<button
						@click="handleButtonClick('open-share-modal')"
						:disabled="stops.length < 2"
						title="Share a route"
						class="bg-blue-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-md hover:bg-blue-700 transition-colors disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
							/>
						</svg>
					</button>
					<span class="text-xs font-medium text-gray-600">Share</span>
				</div>

				<!-- New Route Button -->
				<div class="flex flex-col items-center space-y-1">
					<button
						@click="handleButtonClick('open-clear-modal')"
						title="Create a new route"
						class="bg-green-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-md hover:bg-green-700 transition-colors"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6 mt-[-5px]"
							fill="none"
							viewBox="0 0 100 100"
						>
							<path
								fill="currentColor"
								d="M21 32C9.459 32 0 41.43 0 52.94c0 4.46 1.424 8.605 3.835 12.012l14.603 25.244c2.045 2.672 3.405 2.165 5.106-.14l16.106-27.41c.325-.59.58-1.216.803-1.856A20.7 20.7 0 0 0 42 52.94C42 41.43 32.544 32 21 32m0 9.812c6.216 0 11.16 4.931 11.16 11.129S27.215 64.068 21 64.068S9.84 59.138 9.84 52.941S14.786 41.812 21 41.812"
							/>
							<path
								fill="currentColor"
								fill-rule="evenodd"
								d="M88.209 37.412c-2.247.05-4.5.145-6.757.312l.348 5.532a126 126 0 0 1 6.513-.303zm-11.975.82c-3.47.431-6.97 1.045-10.43 2.032l1.303 5.361c3.144-.896 6.402-1.475 9.711-1.886zM60.623 42.12a24.5 24.5 0 0 0-3.004 1.583l-.004.005l-.006.002c-1.375.866-2.824 1.965-4.007 3.562c-.857 1.157-1.558 2.62-1.722 4.35l5.095.565c.038-.406.246-.942.62-1.446h.002v-.002c.603-.816 1.507-1.557 2.582-2.235l.004-.002a20 20 0 0 1 2.388-1.256zM58 54.655l-3.303 4.235c.783.716 1.604 1.266 2.397 1.726l.01.005l.01.006c2.632 1.497 5.346 2.342 7.862 3.144l1.446-5.318c-2.515-.802-4.886-1.576-6.918-2.73c-.582-.338-1.092-.691-1.504-1.068m13.335 5.294l-1.412 5.327l.668.208l.82.262c2.714.883 5.314 1.826 7.638 3.131l2.358-4.92c-2.81-1.579-5.727-2.611-8.538-3.525l-.008-.002l-.842-.269zm14.867 7.7l-3.623 3.92c.856.927 1.497 2.042 1.809 3.194l.002.006l.002.009c.372 1.345.373 2.927.082 4.525l5.024 1.072c.41-2.256.476-4.733-.198-7.178c-.587-2.162-1.707-4.04-3.098-5.548M82.72 82.643a12 12 0 0 1-1.826 1.572h-.002c-1.8 1.266-3.888 2.22-6.106 3.04l1.654 5.244c2.426-.897 4.917-1.997 7.245-3.635l.006-.005l.003-.002a17 17 0 0 0 2.639-2.287zm-12.64 6.089c-3.213.864-6.497 1.522-9.821 2.08l.784 5.479c3.421-.575 6.856-1.262 10.27-2.18zm-14.822 2.836c-3.346.457-6.71.83-10.084 1.148l.442 5.522c3.426-.322 6.858-.701 10.285-1.17zm-15.155 1.583c-3.381.268-6.77.486-10.162.67l.256 5.536c3.425-.185 6.853-.406 10.28-.678zm-15.259.92c-2.033.095-4.071.173-6.114.245l.168 5.541a560 560 0 0 0 6.166-.246z"
								color="currentColor"
							/>
						</svg>
					</button>
					<span class="text-xs font-medium text-gray-600">New</span>
				</div>
			</div>
			<p class="text-xs text-center text-gray-400 mt-3 px-2">
				Always verify your route and stop locations before navigating. Route Hub may suggest
				an incorrect or inefficient order — use your own judgment.
			</p>
		</div>
	</div>
</template>

<script setup>
const emit = defineEmits([
	'open-save-modal',
	'open-load-modal',
	'open-share-modal',
	'open-clear-modal',
	'open-google-maps',
	'handle-sort-stops',
]);
const props = defineProps([
	'stops',
	'savedRoutes',
	'showSaveModal',
	'showLoadModal',
	'showShareModal',
	'isModalOpen',
]);
import { ref, computed, onMounted, watch } from 'vue';

const drawerState = ref('closed'); // 'closed' | 'peek'

const uaOffsets = {
	iPhone: { peek: '254px', closed: '170px' },
	Android: { peek: '250px', closed: '170px' },
	iPad: { peek: '220px', closed: '140px' },
	Macintosh: { peek: '258px', closed: '180px' },
	Windows: { peek: '300px', closed: '200px' },
	default: { peek: '260px', closed: '180px' },
};

const getDeviceKey = () => {
	const ua = navigator.userAgent;
	if (/iPhone/i.test(ua)) return 'iPhone';
	if (/Android/i.test(ua)) return 'Android';
	if (/iPad/i.test(ua)) return 'iPad';
	if (/Macintosh/i.test(ua)) return 'Macintosh';
	if (/Windows/i.test(ua)) return 'Windows';
	return 'default';
};

const drawerHeights = uaOffsets[getDeviceKey()];

const drawerStyle = computed(() => {
	switch (drawerState.value) {
		case 'peek':
			return { transform: `translateY(${drawerHeights.peek})` };
		default:
			return { transform: `translateY(${drawerHeights.closed})` };
	}
});

const toggle = () => {
	if (drawerState.value === 'closed') drawerState.value = 'peek';
	else drawerState.value = 'closed';
};

const open = () => (drawerState.value = 'peek');
const close = () => (drawerState.value = 'closed');

const handleButtonClick = emitEventName => {
	close();
	emit(emitEventName);
};

// Watch for changes in stops to determine drawer state
watch(
	() => props.stops,
	(newStops, oldStops) => {
		// console.log('Stops changed:', {
		// 	newLength: newStops?.length || 0,
		// 	oldLength: oldStops?.length || 0,
		// 	currentDrawerState: drawerState.value,
		// });

		if (!newStops || newStops.length === 0) {
			drawerState.value = 'peek';
		} else {
			drawerState.value = 'closed';
		}
	},
	{ immediate: true, deep: true }
);

defineExpose({ toggle, open, close });

// let startY = 0;
// let currentY = 0;
// let dragging = false;

const onDragStart = event => {
	// event.preventDefault();
	// event.stopPropagation();
	// dragging = true;
	// startY = event.touches ? event.touches[0].clientY : event.clientY;
};

const onDragMove = event => {
	// if (!dragging) return;
	// currentY = event.touches ? event.touches[0].clientY : event.clientY;
	// const deltaY = currentY - startY;
	// if (deltaY > 0) {
	// 	// We can optionally show drag effect here, but drawerStyle is computed from drawerState,
	// 	// so for simplicity, no inline drag transform is applied.
	// }
};

const onDragEnd = () => {
	// if (!dragging) return;
	// const deltaY = currentY - startY;
	// if (deltaY > 100) drawerState.value = 'closed';
	// else if (deltaY > 40) drawerState.value = 'peek';
	// else drawerState.value = 'open';
	// dragging = false;
};

const setVHUnit = () => {
	const vh = window.innerHeight * 0.01;
	document.documentElement.style.setProperty('--vh', `${vh}px`);
};

onMounted(() => {
	setVHUnit();
	window.addEventListener('resize', setVHUnit);
});
</script>

<style scoped>
.bottom-drawer {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	height: 300px;
	background: white;
	box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.15);
	border-top-left-radius: 12px;
	border-top-right-radius: 12px;
	transform: translateY(calc(var(--vh) * 65));
	transition: transform 0.3s ease;
	z-index: 999;
}

.handle {
	width: 30px;
	height: 5px;
	background: #ccc;
	border-radius: 2.5px;
	margin: 10px auto;
	cursor: pointer;
	touch-action: none;
	user-select: none;
}

.drawer-content {
	max-height: 90vh;
	overflow-y: auto;
	margin-top: 20px;
}
</style>
