<template>
	<div class="min-h-screen bg-white max-w-4xl mx-auto z-10 relative">
		<div class="w-full pb-16">
			<!-- Map -->
			<div class="w-full relative" style="z-index: 0">
				<div class="w-full h-[300px]" ref="mapContainer" style="z-index: 0"></div>
			</div>

			<!-- Search Input -->
			<div class="absolute my-3 px-3 w-full max-w-md top-0 z-10">
				<div class="relative">
					<input
						v-model="searchQuery"
						@input="getAutocompletePredictions"
						ref="searchInput"
						type="text"
						name="search"
						placeholder="Search Route Locations"
						:class="`w-full py-3 pl-11 pr-9 text-base outline-none text-black border-0 shadow-md
						${predictions.length ? 'rounded-t-lg rounded-b-none' : 'rounded-lg'}
						bg-opacity-85 bg-white hover:bg-opacity-100 focus:bg-opacity-100 active:bg-opacity-100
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
				<div class="bg-white pt-6 p-3">
					<div class="flex items-center justify-between mb-3">
						<h2 class="text-xl font-bold text-gray-800">Route Guide</h2>
						<div
							v-if="savedRoutes.length > 0"
							class="flex items-center space-x-2 text-xs text-gray-500"
						>
							<button
								@click="showLoadModal = true"
								class="text-blue-500 hover:underline flex items-center gap-1"
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-3.5 w-3.5"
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
								Load Saved Route
							</button>
						</div>
					</div>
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
								<li>
									Hover over waypoints to reveal the drag handle, then drag to
									reorder them
								</li>
								<li>
									Click the "Sort Route" button to automatically optimize the
									order by proximity
								</li>
								<li>Use "Open in Google Maps" to view turn-by-turn directions</li>
								<li>Save your routes with custom names for easy access later</li>
								<li>
									Click "Start new Route" to remove all waypoints and start over
								</li>
								<li>
									Your current route is automatically saved and will persist
									between visits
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
			<div v-if="stops.length" class="p-3 pt-0">
				<div class="bg-white pt-6 p-3">
					<div class="flex items-center justify-between mb-3">
						<h2
							class="text-xl font-bold text-gray-800 mb-3 truncate max-w-[60%]"
							:title="currentRouteName"
						>
							{{ currentRouteName || 'Your Route' }}
						</h2>
						<div class="relative text-xs text-gray-500">
							<div class="hidden sm:flex items-center space-x-2">
								<button
									v-if="stops.length >= 2"
									@click="showSaveModal = true"
									class="flex items-center gap-1 text-blue-500 hover:underline"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-3.5 w-3.5"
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
									Save Route
								</button>
								<span
									v-if="stops.length >= 2 && savedRoutes.length > 0"
									class="text-gray-300"
									>|</span
								>
								<button
									v-if="savedRoutes.length > 0"
									@click="showLoadModal = true"
									class="flex items-center gap-1 text-blue-500 hover:underline"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-3.5 w-3.5"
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
									Load Route
								</button>
								<span
									v-if="
										(savedRoutes.length > 0 || stops.length >= 2) &&
										stops.length >= 1
									"
									class="text-gray-300"
									>|</span
								>
								<button
									v-if="stops.length >= 2"
									@click="showShareModal = true"
									class="flex items-center gap-1 text-blue-500 hover:underline"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-3.5 w-3.5"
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
									Share Route
								</button>
								<span v-if="stops.length >= 1" class="text-gray-300">|</span>
								<button
									@click="clearAll()"
									class="flex items-center gap-1 text-green-600 hover:underline"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										class="h-4 w-4 mb-1"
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
									Start New Route
								</button>
							</div>
							<!-- Mobile menu button -->
							<div class="sm:hidden relative">
								<button
									@click="drawerRef?.toggle()"
									class="text-gray-400 hover:text-gray-600 transition-opacity p-1 rounded-full hover:bg-gray-100"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="24"
										height="24"
										viewBox="0 0 24 24"
									>
										<path
											fill="currentColor"
											d="M12 16a2 2 0 0 1 2 2a2 2 0 0 1-2 2a2 2 0 0 1-2-2a2 2 0 0 1 2-2m0-6a2 2 0 0 1 2 2a2 2 0 0 1-2 2a2 2 0 0 1-2-2a2 2 0 0 1 2-2m0-6a2 2 0 0 1 2 2a2 2 0 0 1-2 2a2 2 0 0 1-2-2a2 2 0 0 1 2-2"
										/>
									</svg>
								</button>
								<!-- <transition name="fade">
									<div v-if="showMobileMenu" class="fixed inset-0 z-10"
										@click="showMobileMenu = false"></div>
								</transition>
								<transition name="menu-scale">
									<div v-if="showMobileMenu"
										class="absolute bg-white border border-gray-200 rounded-lg shadow-lg mt-1 top-full right-0 z-20 p-2 w-40">
										<div class="py-1 border-b border-gray-100 mb-1">
											<div class="px-3 py-1 text-xs font-medium text-gray-500">
												Route Menu
											</div>
										</div>
										<button v-if="stops.length >= 2" @click="
											showSaveModal = true;
										showMobileMenu = false;
										" class="w-full flex items-center text-left text-blue-600 hover:bg-blue-50 px-3 py-2 rounded transition-colors gap-2">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none"
												viewBox="0 0 24 24" stroke="currentColor">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
													d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
											</svg>
											Save Route
										</button>
										<button v-if="savedRoutes.length > 0" @click="
											showLoadModal = true;
										showMobileMenu = false;
										" class="w-full flex items-center text-left text-blue-600 hover:bg-blue-50 px-3 py-2 rounded transition-colors gap-2">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none"
												viewBox="0 0 24 24" stroke="currentColor">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
													d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
											</svg>
											Load Route
										</button>
										<button v-if="stops.length >= 2" @click="
											showShareModal = true;
										showMobileMenu = false;
										" class="w-full flex items-center text-left text-blue-600 hover:bg-blue-50 px-3 py-2 rounded transition-colors gap-2">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none"
												viewBox="0 0 24 24" stroke="currentColor">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
													d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
											</svg>
											Share Route
										</button>
										<button @click="
											clearAll();
										showMobileMenu = false;
										" class="w-full flex items-center text-left text-green-600 hover:bg-green-50 px-3 py-2 rounded transition-colors gap-2">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mb-1" fill="none"
												viewBox="0 0 100 100">
												<path fill="currentColor"
													d="M21 32C9.459 32 0 41.43 0 52.94c0 4.46 1.424 8.605 3.835 12.012l14.603 25.244c2.045 2.672 3.405 2.165 5.106-.14l16.106-27.41c.325-.59.58-1.216.803-1.856A20.7 20.7 0 0 0 42 52.94C42 41.43 32.544 32 21 32m0 9.812c6.216 0 11.16 4.931 11.16 11.129S27.215 64.068 21 64.068S9.84 59.138 9.84 52.941S14.786 41.812 21 41.812" />
												<path fill="currentColor" fill-rule="evenodd"
													d="M88.209 37.412c-2.247.05-4.5.145-6.757.312l.348 5.532a126 126 0 0 1 6.513-.303zm-11.975.82c-3.47.431-6.97 1.045-10.43 2.032l1.303 5.361c3.144-.896 6.402-1.475 9.711-1.886zM60.623 42.12a24.5 24.5 0 0 0-3.004 1.583l-.004.005l-.006.002c-1.375.866-2.824 1.965-4.007 3.562c-.857 1.157-1.558 2.62-1.722 4.35l5.095.565c.038-.406.246-.942.62-1.446h.002v-.002c.603-.816 1.507-1.557 2.582-2.235l.004-.002a20 20 0 0 1 2.388-1.256zM58 54.655l-3.303 4.235c.783.716 1.604 1.266 2.397 1.726l.01.005l.01.006c2.632 1.497 5.346 2.342 7.862 3.144l1.446-5.318c-2.515-.802-4.886-1.576-6.918-2.73c-.582-.338-1.092-.691-1.504-1.068m13.335 5.294l-1.412 5.327l.668.208l.82.262c2.714.883 5.314 1.826 7.638 3.131l2.358-4.92c-2.81-1.579-5.727-2.611-8.538-3.525l-.008-.002l-.842-.269zm14.867 7.7l-3.623 3.92c.856.927 1.497 2.042 1.809 3.194l.002.006l.002.009c.372 1.345.373 2.927.082 4.525l5.024 1.072c.41-2.256.476-4.733-.198-7.178c-.587-2.162-1.707-4.04-3.098-5.548M82.72 82.643a12 12 0 0 1-1.826 1.572h-.002c-1.8 1.266-3.888 2.22-6.106 3.04l1.654 5.244c2.426-.897 4.917-1.997 7.245-3.635l.006-.005l.003-.002a17 17 0 0 0 2.639-2.287zm-12.64 6.089c-3.213.864-6.497 1.522-9.821 2.08l.784 5.479c3.421-.575 6.856-1.262 10.27-2.18zm-14.822 2.836c-3.346.457-6.71.83-10.084 1.148l.442 5.522c3.426-.322 6.858-.701 10.285-1.17zm-15.155 1.583c-3.381.268-6.77.486-10.162.67l.256 5.536c3.425-.185 6.853-.406 10.28-.678zm-15.259.92c-2.033.095-4.071.173-6.114.245l.168 5.541a560 560 0 0 0 6.166-.246z"
													color="currentColor" />
											</svg>
											Start New Route
										</button>
									</div>
								</transition> -->
							</div>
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
						:forceFallback="true"
					>
						<template #item="{ element: stop, index }">
							<li
								class="relative group flex items-center py-3 pr-3 pl-1 border border-gray-50 rounded-md bg-white hover:bg-gray-50 transition-colors"
							>
								<!-- Connector SVG for all but last stop -->
								<div
									v-if="index < stops.length - 1"
									class="absolute left-[21px] top-1/2 z-10 connector opacity-1"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="30"
										height="58"
										viewBox="0 0 256 256"
										fill="darkgray"
									>
										<path
											d="M118 60a10 10 0 1 1 10 10a10 10 0 0 1-10-10m10 58a10 10 0 1 0 10 10a10 10 0 0 0-10-10m0 68a10 10 0 1 0 10 10a10 10 0 0 0-10-10"
										/>
									</svg>
								</div>
								<div
									class="flex items-center mr-1 text-gray-400 drag-handle opacity-0 group-hover:opacity-100 transition-opacity"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="18"
										height="18"
										viewBox="0 0 15 15"
									>
										<path
											fill="currentColor"
											fill-rule="evenodd"
											d="M5.5 4.625a1.125 1.125 0 1 0 0-2.25a1.125 1.125 0 0 0 0 2.25m4 0a1.125 1.125 0 1 0 0-2.25a1.125 1.125 0 0 0 0 2.25M10.625 7.5a1.125 1.125 0 1 1-2.25 0a1.125 1.125 0 0 1 2.25 0M5.5 8.625a1.125 1.125 0 1 0 0-2.25a1.125 1.125 0 0 0 0 2.25m5.125 2.875a1.125 1.125 0 1 1-2.25 0a1.125 1.125 0 0 1 2.25 0M5.5 12.625a1.125 1.125 0 1 0 0-2.25a1.125 1.125 0 0 0 0 2.25"
											clip-rule="evenodd"
										/>
									</svg>
								</div>
								<div class="mr-2 flex-shrink-0">
									<svg
										width="24"
										height="24"
										class="relative top-[1px]"
										viewBox="0 0 56 56"
										xmlns="http://www.w3.org/2000/svg"
									>
										<g fill="none">
											<path
												d="M24 0C12 0 4 10 4 18.5 4 27 24 48 24 48s20-21 20-29.5C44 10 36 0 24 0z"
												fill="#228B22"
											/>
											<circle cx="24" cy="18" r="14" fill="#FFFFFF" />
											<text
												x="24"
												y="26"
												font-size="22"
												font-family="Arial"
												font-weight="bold"
												fill="#228B22"
												text-anchor="middle"
											>
												{{ index + 1 }}
											</text>
										</g>
									</svg>
								</div>
								<span class="text-gray-800 text-sm flex-grow truncate">{{
									stop.name
								}}</span>
								<button
									@click.stop="removeStop(index)"
									class="ml-3 w-6 h-6 text-2xl text-red-500 flex items-center justify-center hover:text-red-600 transition-colors flex-shrink-0 cursor-pointer"
									aria-label="Remove this stop"
								>
									<span class="sr-only">Remove stop</span>
									&times;
								</button>
							</li>
						</template>
					</draggable>
				</div>
			</div>
		</div>

		<!-- Save Route Modal -->
		<div
			v-if="showSaveModal"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
		>
			<div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
				<h3 class="text-lg font-medium text-gray-800 mb-4">Save Route</h3>
				<input
					v-model="saveRouteName"
					ref="saveRouteInput"
					type="text"
					placeholder="Enter a name for your route"
					maxlength="50"
					class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
					@keyup.enter="saveRoute"
				/>
				<div class="flex gap-3 justify-end">
					<button
						@click="showSaveModal = false"
						class="px-4 py-2 text-gray-600 hover:text-gray-800"
					>
						Cancel
					</button>
					<button
						@click="saveRoute"
						:disabled="!saveRouteName.trim()"
						class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
					>
						Save
					</button>
				</div>
			</div>
		</div>

		<!-- Load Route Modal -->
		<div
			v-if="showLoadModal"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
		>
			<div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
				<h3 class="text-lg font-medium text-gray-800 mb-4">Saved Routes</h3>
				<div v-if="savedRoutes.length === 0" class="text-gray-500 text-center py-4">
					No saved routes found
				</div>
				<div v-else class="space-y-2 max-h-64 overflow-y-auto">
					<div
						v-for="route in savedRoutes"
						:key="route.id"
						class="flex items-center justify-between p-3 border border-gray-200 rounded-md mr-2"
					>
						<div class="flex-grow">
							<div class="font-medium text-gray-800">{{ route.name }}</div>
							<div class="text-sm text-gray-500">
								{{ route.stops.length }} stops • {{ formatDate(route.createdAt) }}
							</div>
						</div>
						<div class="flex gap-2">
							<button
								@click="loadRoute(route)"
								class="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
							>
								Load
							</button>
							<button
								@click="deleteRoute(route.id)"
								class="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
							>
								Delete
							</button>
						</div>
					</div>
				</div>
				<div class="flex justify-end mt-3">
					<button
						@click="showLoadModal = false"
						class="px-4 py-2 text-gray-600 hover:text-gray-800"
					>
						Close
					</button>
				</div>
			</div>
		</div>

		<!-- Share Route Modal -->
		<div
			v-if="showShareModal"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
		>
			<div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
				<h3 class="text-lg font-medium text-gray-800 mb-4">Share Your Route</h3>
				<p class="text-sm text-gray-600 mb-4">
					Share your route with friends and family via social media or other platforms:
				</p>

				<div class="grid grid-cols-1 gap-3 mb-5">
					<button
						@click="shareViaFacebook"
						class="flex items-center gap-3 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
					>
						<div
							class="h-10 w-10 bg-[#1877F2] rounded-full flex items-center justify-center"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
							>
								<path
									fill="white"
									d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z"
								/>
							</svg>
						</div>
						<div class="text-left">
							<div class="font-medium text-gray-800">Facebook</div>
							<div class="text-xs text-gray-500">Share your route via Facebook</div>
						</div>
					</button>

					<button
						@click="shareViaTwitter"
						class="flex items-center gap-3 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
					>
						<div
							class="h-10 w-10 bg-black rounded-full flex items-center justify-center"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
							>
								<path
									fill="white"
									d="m17.687 3.063l-4.996 5.711l-4.32-5.711H2.112l7.477 9.776l-7.086 8.099h3.034l5.469-6.25l4.78 6.25h6.102l-7.794-10.304l6.625-7.571zm-1.064 16.06L5.654 4.782h1.803l10.846 14.34z"
								/>
							</svg>
						</div>
						<div class="text-left">
							<div class="font-medium text-gray-800">Twitter(X.com)</div>
							<div class="text-xs text-gray-500">
								Share your route via Twitter(X.com)
							</div>
						</div>
					</button>

					<button
						@click="shareViaLinkedIn"
						class="flex items-center gap-3 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
					>
						<div
							class="h-10 w-10 bg-white border-2 border-blue-100 rounded-full flex items-center justify-center"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
							>
								<path
									fill="#0072b1"
									d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z"
								/>
							</svg>
						</div>
						<div class="text-left">
							<div class="font-medium text-gray-800">LinkedIn</div>
							<div class="text-xs text-gray-500">Share your route via LinkedIn</div>
						</div>
					</button>

					<button
						@click="copyRouteLink"
						class="flex items-center gap-3 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
					>
						<div
							class="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 text-blue-600"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
								/>
							</svg>
						</div>
						<div class="text-left">
							<div class="font-medium text-gray-800">Copy Link</div>
							<div class="text-xs text-gray-500">
								Copy a shareable link to your clipboard
							</div>
						</div>
						<!-- <div v-if="copySuccess" class="ml-auto text-green-500 text-sm">Copied!</div> -->
					</button>

					<button
						@click="shareViaGmail"
						class="flex items-center gap-3 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
					>
						<div
							class="h-10 w-10 border-2 border-red-100 rounded-full flex items-center justify-center"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="18"
								height="50"
								viewBox="0 0 256 193"
							>
								<path
									fill="#4285f4"
									d="M58.182 192.05V93.14L27.507 65.077L0 49.504v125.091c0 9.658 7.825 17.455 17.455 17.455z"
								/>
								<path
									fill="#34a853"
									d="M197.818 192.05h40.727c9.659 0 17.455-7.826 17.455-17.455V49.505l-31.156 17.837l-27.026 25.798z"
								/>
								<path
									fill="#ea4335"
									d="m58.182 93.14l-4.174-38.647l4.174-36.989L128 69.868l69.818-52.364l4.669 34.992l-4.669 40.644L128 145.504z"
								/>
								<path
									fill="#fbbc04"
									d="M197.818 17.504V93.14L256 49.504V26.231c0-21.585-24.64-33.89-41.89-20.945z"
								/>
								<path
									fill="#c5221f"
									d="m0 49.504l26.759 20.07L58.182 93.14V17.504L41.89 5.286C24.61-7.66 0 4.646 0 26.23z"
								/>
							</svg>
						</div>
						<div class="text-left">
							<div class="font-medium text-gray-800">Gmail</div>
							<div class="text-xs text-gray-500">Share your route via Gmail</div>
						</div>
					</button>

					<button
						@click="openGoogleMaps"
						class="flex items-center gap-3 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
					>
						<div
							class="h-10 w-10 border-2 border-blue-100 rounded-full flex items-center justify-center"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="15"
								height="25"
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
						</div>
						<div class="text-left">
							<div class="font-medium text-gray-800">Google Maps</div>
							<div class="text-xs text-gray-500">Open route in Google Maps</div>
						</div>
					</button>
				</div>

				<div class="flex justify-between items-center mt-4">
					<div>
						<div class="flex items-center gap-2 relative">
							<button
								@click="copyPostText"
								class="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
							>
								Copy Post Text
							</button>
							<button
								type="button"
								class="relative group"
								data-tooltip-target="tooltip-copy"
								data-tooltip-trigger="click"
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width="16"
									height="16"
									viewBox="0 0 24 24"
								>
									<path
										fill="currentColor"
										d="M11 17h2v-6h-2zm1-8q.425 0 .713-.288T13 8t-.288-.712T12 7t-.712.288T11 8t.288.713T12 9m0 13q-2.075 0-3.9-.788t-3.175-2.137T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22"
									/>
								</svg>
							</button>
							<div
								id="tooltip-copy"
								role="tooltip"
								class="absolute left-full text-left top-1/2 ml-2 -translate-y-1/2 px-2 py-1 text-xs text-white bg-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 min-w-[200px] z-10"
							>
								Selecting this will copy some basic information about the route to
								your clipboard, including a sharable link.
								<div class="tooltip-arrow" data-popper-arrow></div>
							</div>
						</div>
					</div>
					<button
						@click="showShareModal = false"
						class="px-4 py-2 text-gray-600 hover:text-gray-800"
					>
						Close
					</button>
				</div>

				<div>
					<p class="text-xs text-gray-500 mt-4">
						Note: Sharing via social media will open a new window/tab. Ensure pop-ups
						are allowed.
					</p>
				</div>
			</div>
		</div>

		<!-- Confirm Delete Modal -->
		<div
			v-if="showConfirmDeleteModal"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
		>
			<div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
				<h3 class="text-lg font-medium text-gray-800 mb-4">Confirm Deletion</h3>
				<p class="text-sm text-gray-600 mb-6">
					Are you sure you want to delete this route? This action cannot be undone.
				</p>
				<div class="flex gap-3 justify-end">
					<button
						@click="
							showConfirmDeleteModal = false;
							routeToDeleteId = null;
						"
						class="px-4 py-2 text-gray-600 hover:text-gray-800"
					>
						Cancel
					</button>
					<button
						@click="confirmDelete"
						class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
					>
						Delete
					</button>
				</div>
			</div>
		</div>

		<!-- Confirm Start New Route Modal -->
		<div
			v-if="showConfirmClearModal"
			class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
		>
			<div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
				<h3 class="text-lg font-medium text-gray-800 mb-4">Start New Route</h3>
				<p class="text-sm text-gray-600 mb-6">
					This will remove any waypoints from the current route and start a new one.
					Please be sure to save this route first if you want to keep it.
				</p>
				<div class="flex gap-3 justify-end">
					<button
						@click="showConfirmClearModal = false"
						class="px-4 py-2 text-gray-600 hover:text-gray-800"
					>
						Cancel
					</button>
					<button
						@click="confirmClearAll"
						class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
					>
						Start New Route
					</button>
				</div>
			</div>
		</div>

		<!-- Sticky Bottom Action Panel -->
		<!-- <div v-if="stops.length > 0"
			class="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200 px-4 py-3 z-20 max-w-4xl mx-auto">
			<div class="flex items-center gap-4 max-w-screen-lg mx-auto">
				<button @click="openGoogleMaps" :disabled="stops.length <= 1"
					class="flex-1 flex items-center justify-center gap-2 bg-white border border-blue-500 text-blue-600 py-2.5 px-4 rounded-full font-medium hover:bg-blue-50 transition-colors shadow-sm disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-300">
					<svg xmlns="http://www.w3.org/2000/svg" width="15" height="25" viewBox="0 0 256 367">
						<path fill="#34a853"
							d="M70.585 271.865a371 371 0 0 1 28.911 42.642c7.374 13.982 10.448 23.463 15.837 40.31c3.305 9.308 6.292 12.086 12.714 12.086c6.998 0 10.173-4.726 12.626-12.035c5.094-15.91 9.091-28.052 15.397-39.525c12.374-22.15 27.75-41.833 42.858-60.75c4.09-5.354 30.534-36.545 42.439-61.156c0 0 14.632-27.035 14.632-64.792c0-35.318-14.43-59.813-14.43-59.813l-41.545 11.126l-25.23 66.451l-6.242 9.163l-1.248 1.66l-1.66 2.078l-2.914 3.319l-4.164 4.163l-22.467 18.304l-56.17 32.432z" />
						<path fill="#fbbc04"
							d="M12.612 188.892c13.709 31.313 40.145 58.839 58.031 82.995l95.001-112.534s-13.384 17.504-37.662 17.504c-27.043 0-48.89-21.595-48.89-48.825c0-18.673 11.234-31.501 11.234-31.501l-64.489 17.28z" />
						<path fill="#4285f4"
							d="M166.705 5.787c31.552 10.173 58.558 31.53 74.893 63.023l-75.925 90.478s11.234-13.06 11.234-31.617c0-27.864-23.463-48.68-48.81-48.68c-23.969 0-37.735 17.475-37.735 17.475v-57z" />
						<path fill="#1a73e8"
							d="M30.015 45.765C48.86 23.218 82.02 0 127.736 0c22.18 0 38.89 5.823 38.89 5.823L90.29 96.516H36.205z" />
						<path fill="#ea4335"
							d="M12.612 188.892S0 164.194 0 128.414c0-33.817 13.146-63.377 30.015-82.649l60.318 50.759z" />
					</svg>
					Open in Google Maps
				</button>
				<button @click="handleSortRoute" :disabled="stops.length <= 1"
					class="flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 px-6 rounded-full font-medium hover:bg-blue-700 transition-colors shadow-sm disabled:cursor-not-allowed disabled:bg-blue-300">
					<svg xmlns="http://www.w3.org/2000/svg" width="18px" height="18px" viewBox="0 0 56 56">
						<path fill="currentColor" fill-rule="evenodd"
							d="M15.172 10a2 2 0 0 1 2 2v27.2l3.785-3.786a2 2 0 0 1 2.828 2.829l-7.07 7.07l-.122.113l-.128.1a2 2 0 0 1-2.63-.038l-.178-.174l-7.071-7.071a2 2 0 0 1 2.828-2.829l3.758 3.758V12a2 2 0 0 1 2-2M31 28a2 2 0 1 1 0 4h-8a2 2 0 1 1 0-4zm8-8a2 2 0 1 1 0 4H23a2 2 0 1 1 0-4zm8-8a2 2 0 1 1 0 4H23a2 2 0 1 1 0-4z" />
					</svg>
					Sort Route
				</button>
			</div>
		</div> -->
	</div>

	<div
		v-if="toastMessage"
		class="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white text-sm px-4 py-2 rounded shadow-md z-50 transition-opacity duration-300"
	>
		{{ toastMessage }}
	</div>

	<BottomDrawer
		ref="drawerRef"
		:stops="stops"
		:savedRoutes="savedRoutes"
		@open-save-modal="showSaveModal = true"
		@open-load-modal="showLoadModal = true"
		@open-share-modal="showShareModal = true"
		:clearAll="clearAll"
		:isModalOpen="isModalOpen"
	>
		<div v-if="stops.length > 0">
			<div class="flex items-center gap-4 max-w-screen-lg mx-auto">
				<button
					@click="openGoogleMaps"
					:disabled="stops.length <= 1"
					class="flex-1 flex items-center justify-center gap-2 bg-white border border-blue-500 text-blue-600 py-2.5 px-4 rounded-full font-medium hover:bg-blue-50 transition-colors shadow-sm disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-300"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="15"
						height="25"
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
					Open in Google Maps
				</button>
				<button
					@click="handleSortRoute"
					:disabled="stops.length <= 1"
					class="flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 px-6 rounded-full font-medium hover:bg-blue-700 transition-colors shadow-sm disabled:cursor-not-allowed disabled:bg-blue-300"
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
	</BottomDrawer>
</template>

<script setup>
import { ref, onMounted, watch, nextTick, computed } from 'vue';
import draggable from 'vuedraggable';
import { Loader } from '@googlemaps/js-api-loader';
import confetti from 'canvas-confetti';
import BottomDrawer from './components/BottomDrawer.vue';

const drawerRef = ref(null);
const isModalOpen = computed(
	() => showSaveModal.value || showLoadModal.value || showShareModal.value
);

const stops = ref([]);
const searchQuery = ref('');
const predictions = ref([]);
const currentRouteName = ref('');
const showSaveModal = ref(false);
const showLoadModal = ref(false);
const saveRouteName = ref('');
const savedRoutes = ref([]);
let debounceTimer = null;

const showMobileMenu = ref(false);
const showShareModal = ref(false);
// const copySuccess = ref(false);

const showConfirmDeleteModal = ref(false);
const routeToDeleteId = ref(null);
const showConfirmClearModal = ref(false);

const map = ref(null);
const mapContainer = ref(null);
const markers = [];
const saveRouteInput = ref(null);
const searchInput = ref(null);

const toastMessage = ref('');

const showToast = message => {
	toastMessage.value = message;

	// 🎉 celebrate
	celebrate();

	setTimeout(() => {
		toastMessage.value = '';
	}, 2500);
};

const celebrate = () => {
	confetti({
		particleCount: 80,
		spread: 60,
		origin: { y: 0.6 },
	});
};

const removeStop = index => {
	stops.value.splice(index, 1);
};

const loadSavedRoutes = () => {
	const routes = localStorage.getItem('savedRoutes');
	if (routes) {
		try {
			savedRoutes.value = JSON.parse(routes);
		} catch (e) {
			console.error('Error loading saved routes:', e);
			savedRoutes.value = [];
		}
	}
};

const saveRoute = () => {
	if (!saveRouteName.value.trim() || stops.value.length < 2) return;

	let routeName = saveRouteName.value.trim();

	// Check for existing routes and auto-increment if needed
	const existingNames = savedRoutes.value.map(route => route.name.toLowerCase());
	let counter = 1;
	let finalName = routeName;

	while (existingNames.includes(finalName.toLowerCase())) {
		counter++;
		finalName = `${routeName} (${counter})`;
	}

	const route = {
		id: Date.now().toString(),
		name: finalName,
		stops: [...stops.value],
		createdAt: new Date().toISOString(),
	};

	savedRoutes.value.push(route);
	localStorage.setItem('savedRoutes', JSON.stringify(savedRoutes.value));

	currentRouteName.value = route.name;
	saveRouteName.value = '';
	showSaveModal.value = false;
};

const loadRoute = route => {
	stops.value = [...route.stops];
	currentRouteName.value = route.name || '';
	showLoadModal.value = false;
};

const deleteRoute = routeId => {
	routeToDeleteId.value = routeId;
	showConfirmDeleteModal.value = true;
};

const confirmDelete = () => {
	if (routeToDeleteId.value) {
		savedRoutes.value = savedRoutes.value.filter(route => route.id !== routeToDeleteId.value);
		localStorage.setItem('savedRoutes', JSON.stringify(savedRoutes.value));
	}
	showConfirmDeleteModal.value = false;
	routeToDeleteId.value = null;
};

const formatDate = dateString => {
	return new Date(dateString).toLocaleDateString();
};

const clearAll = () => {
	showConfirmClearModal.value = true;
};

const confirmClearAll = () => {
	stops.value = [];
	currentRouteName.value = '';
	showConfirmClearModal.value = false;
	localStorage.removeItem('currentRoute');
};

// Backup: open Google Maps with lat/lon coordinates
const openGoogleMapsLatLng = () => {
	if (stops.value.length === 0) return;

	const waypoints = stops.value
		.map(stop => `${stop.location.lat},${stop.location.lng}`)
		.join('/');

	const url = `https://www.google.com/maps/dir/${waypoints}`;
	window.open(url, '_blank');
};

// Main: open Google Maps with place names
const openGoogleMaps = () => {
	if (stops.value.length === 0) return;

	const waypoints = stops.value.map(stop => encodeURIComponent(stop.name)).join('/');

	const url = `https://www.google.com/maps/dir/${waypoints}`;
	window.open(url, '_blank');
};

const updateMapMarkers = newStops => {
	if (!map.value) return;

	// Clear existing markers with support for both Marker and AdvancedMarkerElement
	markers.forEach((marker, i) => {
		if (typeof marker.setMap === 'function') {
			marker.setMap(null);
		} else if ('map' in marker) {
			marker.map = null;
		} else {
			console.warn(`Marker ${i} could not be removed: no setMap or map property`);
		}
	});
	markers.length = 0;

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
          <path d="M24 0C12 0 4 10 4 18.5 4 27 24 48 24 48s20-21 20-29.5C44 10 36 0 24 0z" fill="#228B22"/>
          <circle cx="24" cy="18" r="14" fill="#FFFFFF"/>
          <text x="24" y="26" font-size="22" font-family="Arial" font-weight="bold" fill="#228B22" text-anchor="middle">${
				index + 1
			}</text>
        </g>
      </svg>`)}`,
				scaledSize: new google.maps.Size(32, 32),
				anchor: new google.maps.Point(16, 32),
			},
		});
		markers.push(marker);
		bounds.extend(marker.getPosition());
	});

	if (newStops.length > 1) {
		map.value.fitBounds(bounds, {
			top: 80,
			bottom: 20,
			left: 20,
			right: 20,
		});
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
	// -- START: DO NOT CHANGE THIS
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
	}, 300);
	// -- STOP: DO NOT CHANGE THIS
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

			// Return focus to search input after adding a location
			await nextTick();
			searchInput.value.focus();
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

const generateShareableUrl = () => {
	// Create a compressed version of the route data
	const routeData = {
		stops: stops.value.map(stop => ({
			name: stop.name,
			lat: stop.location.lat,
			lng: stop.location.lng,
		})),
		name: currentRouteName.value || 'Shared Route',
	};

	// Convert to Base64 to make it URL-friendly
	const encodedData = btoa(JSON.stringify(routeData));

	// Generate the URL with the route data as a parameter
	const url = new URL(window.location.href);
	url.searchParams.set('route', encodedData);

	return url.toString();
};

// Copy the route link to clipboard (uses short URL)
const copyRouteLink = async () => {
	try {
		const longUrl = generateShareableUrl();
		const shortUrl = await getShortUrl(longUrl);
		await copyToClipboard(`Check out the trip route I just made: ${shortUrl}`);
		// copySuccess.value = true;
		// setTimeout(() => {
		// 	copySuccess.value = false;
		// }, 2000);
	} catch (err) {
		console.error('Failed to copy: ', err);
	}
};

const copyPostText = async () => {
	try {
		const longUrl = generateShareableUrl();
		const shortUrl = await getShortUrl(longUrl);
		await copyToClipboard(
			`I just built a custom trip route with RouteGuide — a simple tool for planning multi-stop journeys across the US. \n\nAdd waypoints, reorder them, and get an optimized route in seconds.\n\nCheck out my route: ${shortUrl} 🚐`
		);
		// copySuccess.value = true;
		// setTimeout(() => {
		// 	copySuccess.value = false;
		// }, 2000);
	} catch (err) {
		console.error('Failed to copy: ', err);
	}
};

const getShortUrl = async longUrl => {
	const response = await fetch('https://smawl.vercel.app/api/shorten', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ url: longUrl }),
	});
	const data = await response.json();
	return data.shortUrl || longUrl;
};

const copyToClipboard = async text => {
	if (navigator.clipboard && window.isSecureContext) {
		await navigator.clipboard.writeText(text);
		showToast('Copied to clipboard');
	} else {
		const textarea = document.createElement('textarea');
		textarea.value = text;
		textarea.style.position = 'fixed';
		textarea.style.opacity = '0';
		document.body.appendChild(textarea);
		textarea.focus();
		textarea.select();
		try {
			document.execCommand('copy');
			showToast('Copied to clipboard');
		} finally {
			document.body.removeChild(textarea);
		}
	}
};

const shareViaGmail = async () => {
	const subject = encodeURIComponent(
		`Check out this route: ${currentRouteName.value || 'My Route'}`
	);

	const routeStopsText = stops.value
		.map((stop, index) => `${index + 1}. ${stop.name}`)
		.join('\n');

	const longUrl = generateShareableUrl();
	const shortUrl = await getShortUrl(longUrl);

	const body = encodeURIComponent(
		`I've created a route with the following stops:\n\n${routeStopsText}\n\n-----\nOpen the route:\n${shortUrl}`
	);

	const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`;
	window.open(gmailUrl, '_blank');
};

const shareViaFacebook = async () => {
	try {
		const longUrl = generateShareableUrl();
		const shortUrl = await getShortUrl(longUrl);

		const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shortUrl)}`;
		window.open(facebookUrl, '_blank');
	} catch (error) {
		console.error('Failed to share via Facebook:', error);
	}
};

const shareViaLinkedIn = async () => {
	try {
		const longUrl = generateShareableUrl();
		const shortUrl = await getShortUrl(longUrl);

		const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shortUrl)}`;
		window.open(linkedInUrl, '_blank');
	} catch (error) {
		console.error('Failed to share via LinkedIn:', error);
	}
};

// const shareViaTwitter = async () => {
// 	try {
// 		const routeName = currentRouteName.value || 'My Route';
// 		const stopCount = stops.value.length;
// 		const text = encodeURIComponent(
// 			`Plan your next adventure with this custom ${stopCount}-stop route: "${routeName}" via RouteGuide 🚐🗺️`
// 		);

// 		const longUrl = generateShareableUrl();
// 		const shortUrl = await getShortUrl(longUrl);

// 		const twitterUrl = `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shortUrl)}`;
// 		window.open(twitterUrl, '_blank');
// 	} catch (error) {
// 		console.error('Failed to share via Twitter:', error);
// 	}
// };

const shareViaTwitter = async () => {
	try {
		const routeName = currentRouteName.value || 'My Route';
		const stopCount = stops.value.length;

		const longUrl = generateShareableUrl();
		const shortUrl = await getShortUrl(longUrl);

		let stopsList = stops.value
			.map(stop => stop.name.trim())
			.filter(Boolean)
			.join(' → ');

		// Truncate if too long
		const baseText = `Planned a ${stopCount}-stop trip on RouteGuide: "${routeName}".`;
		const routeText = stopsList.length > 120 ? stopsList.slice(0, 117) + '…' : stopsList;

		const tweet = `${baseText}\n\nStops: ${routeText}\n\n${shortUrl}`;
		const tweetEncoded = encodeURIComponent(tweet);

		const twitterUrl = `https://twitter.com/intent/tweet?text=${tweetEncoded}`;
		window.open(twitterUrl, '_blank');
	} catch (error) {
		console.error('Failed to share via Twitter', error);
	}
};

// Look for route in URL parameter when app loads
const loadRouteFromUrl = () => {
	const urlParams = new URLSearchParams(window.location.search);
	const routeParam = urlParams.get('route');

	if (routeParam) {
		try {
			const routeData = JSON.parse(atob(routeParam));

			if (routeData.stops && Array.isArray(routeData.stops)) {
				// Convert the simplified stops back to the full format
				stops.value = routeData.stops.map(stop => ({
					name: stop.name,
					location: {
						lat: stop.lat,
						lng: stop.lng,
					},
				}));

				if (routeData.name) {
					currentRouteName.value = routeData.name;
				}

				// Clear the URL parameter after loading
				const url = new URL(window.location.href);
				url.searchParams.delete('route');
				window.history.replaceState({}, document.title, url);
			}
		} catch (error) {
			console.error('Failed to load route from URL', error);
		}
	}
};

onMounted(() => {
	loadSavedRoutes();
	const savedRoute = localStorage.getItem('currentRoute');
	if (savedRoute) {
		try {
			const parsedRoute = JSON.parse(savedRoute);
			if (parsedRoute.stops && Array.isArray(parsedRoute.stops)) {
				stops.value = parsedRoute.stops;
				currentRouteName.value = parsedRoute.name || '';
			}
		} catch (e) {
			console.error('Error loading saved route:', e);
			localStorage.removeItem('currentRoute');
		}
	}

	// Check for shared route in URL
	loadRouteFromUrl();

	initMap();
});

watch(
	stops,
	newStops => {
		localStorage.setItem(
			'currentRoute',
			JSON.stringify({ stops: newStops, name: currentRouteName.value })
		);
		updateMapMarkers(newStops);
	},
	{ deep: true }
);

watch(currentRouteName, newName => {
	localStorage.setItem('currentRoute', JSON.stringify({ stops: stops.value, name: newName }));
});

watch(
	savedRoutes,
	() => {
		// Force reactivity update when savedRoutes changes
	},
	{ deep: true }
);

// Add watcher for showSaveModal
watch(showSaveModal, async newVal => {
	if (newVal) {
		await nextTick();
		saveRouteInput.value.focus();
	}
});
</script>
