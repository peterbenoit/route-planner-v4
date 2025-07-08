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
				<div class="bg-white pt-6 p-3">
					<div class="flex items-center justify-between mb-3">
						<h2 class="text-xl font-bold text-gray-800">Route Planner</h2>
						<div
							v-if="savedRoutes.length > 0"
							class="flex items-center space-x-2 text-xs text-gray-500"
						>
							<button
								@click="showLoadModal = true"
								class="text-blue-500 hover:underline"
							>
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
								<li>Click "Clear All" to remove all waypoints and start over</li>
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
							{{ currentRouteName || 'Waypoints' }}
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
									class="flex items-center gap-1 text-red-500 hover:underline"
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
											d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
										/>
									</svg>
									Clear All
								</button>
							</div>
							<div class="sm:hidden relative">
								<button
									@click.stop="showMobileMenu = !showMobileMenu"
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
								<transition name="fade">
									<div
										v-if="showMobileMenu"
										class="fixed inset-0 z-10"
										@click="showMobileMenu = false"
									></div>
								</transition>
								<transition name="menu-scale">
									<div
										v-if="showMobileMenu"
										class="absolute bg-white border border-gray-200 rounded-lg shadow-lg mt-1 top-full right-0 z-20 p-2 w-40"
									>
										<div class="py-1 border-b border-gray-100 mb-1">
											<div
												class="px-3 py-1 text-xs font-medium text-gray-500"
											>
												OPTIONS
											</div>
										</div>
										<button
											v-if="stops.length >= 2"
											@click="
												showSaveModal = true;
												showMobileMenu = false;
											"
											class="w-full flex items-center text-left text-blue-600 hover:bg-blue-50 px-3 py-2 rounded transition-colors gap-2"
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="h-4 w-4"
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
										<button
											v-if="savedRoutes.length > 0"
											@click="
												showLoadModal = true;
												showMobileMenu = false;
											"
											class="w-full flex items-center text-left text-blue-600 hover:bg-blue-50 px-3 py-2 rounded transition-colors gap-2"
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="h-4 w-4"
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
										<button
											v-if="stops.length >= 2"
											@click="
												showShareModal = true;
												showMobileMenu = false;
											"
											class="w-full flex items-center text-left text-blue-600 hover:bg-blue-50 px-3 py-2 rounded transition-colors gap-2"
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="h-4 w-4"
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
										<button
											@click="
												clearAll();
												showMobileMenu = false;
											"
											class="w-full flex items-center text-left text-red-600 hover:bg-red-50 px-3 py-2 rounded transition-colors gap-2"
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												class="h-4 w-4"
												fill="none"
												viewBox="0 0 24 24"
												stroke="currentColor"
											>
												<path
													stroke-linecap="round"
													stroke-linejoin="round"
													stroke-width="2"
													d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
												/>
											</svg>
											Clear All
										</button>
									</div>
								</transition>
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
				<h3 class="text-lg font-medium text-gray-800 mb-4">Share Route</h3>
				<p class="text-sm text-gray-600 mb-4">
					Choose how you'd like to share your current route:
				</p>

				<div class="grid grid-cols-1 gap-3 mb-5">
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
						<div v-if="copySuccess" class="ml-auto text-green-500 text-sm">Copied!</div>
					</button>

					<button
						@click="shareViaEmail"
						class="flex items-center gap-3 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
					>
						<div
							class="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 text-red-600"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
								/>
							</svg>
						</div>
						<div class="text-left">
							<div class="font-medium text-gray-800">Email</div>
							<div class="text-xs text-gray-500">Share your route via email</div>
						</div>
					</button>

					<button
						@click="openInGoogleMaps"
						class="flex items-center gap-3 p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
					>
						<div
							class="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 text-green-600"
								viewBox="0 0 24 24"
								fill="currentColor"
							>
								<path
									d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
								/>
							</svg>
						</div>
						<div class="text-left">
							<div class="font-medium text-gray-800">Google Maps</div>
							<div class="text-xs text-gray-500">Open route in Google Maps</div>
						</div>
					</button>
				</div>

				<div class="flex justify-end">
					<button
						@click="showShareModal = false"
						class="px-4 py-2 text-gray-600 hover:text-gray-800"
					>
						Close
					</button>
				</div>
			</div>
		</div>

		<!-- Sticky Bottom Action Panel -->
		<div
			v-if="stops.length > 0"
			class="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200 px-4 py-3 z-20 max-w-4xl mx-auto"
		>
			<div class="flex items-center gap-4 max-w-screen-lg mx-auto">
				<button
					@click="openGoogleMaps"
					:disabled="stops.length <= 1"
					class="flex-1 flex items-center justify-center gap-2 bg-white border border-blue-500 text-blue-600 py-2.5 px-4 rounded-full font-medium hover:bg-blue-50 transition-colors shadow-sm disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-300"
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
	</div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import draggable from 'vuedraggable';
import { Loader } from '@googlemaps/js-api-loader';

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
const copySuccess = ref(false);

const map = ref(null);
const mapContainer = ref(null);
const markers = [];
const saveRouteInput = ref(null);
const searchInput = ref(null);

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
	currentRouteName.value = route.name;
	showLoadModal.value = false;
};

const deleteRoute = routeId => {
	if (confirm('Are you sure you want to delete this route?')) {
		savedRoutes.value = savedRoutes.value.filter(route => route.id !== routeId);
		localStorage.setItem('savedRoutes', JSON.stringify(savedRoutes.value));
	}
};

const formatDate = dateString => {
	return new Date(dateString).toLocaleDateString();
};

const clearAll = () => {
	stops.value = [];
	currentRouteName.value = '';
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

// Copy the route link to clipboard
const copyRouteLink = async () => {
	const shareableUrl = generateShareableUrl();

	try {
		await navigator.clipboard.writeText(shareableUrl);
		copySuccess.value = true;
		setTimeout(() => {
			copySuccess.value = false;
		}, 2000);
	} catch (err) {
		alert('Failed to copy link to clipboard');
		console.error('Failed to copy: ', err);
	}
};

// Share route via email - updated to open in a new tab
const shareViaEmail = () => {
	const subject = encodeURIComponent(
		`Check out this route: ${currentRouteName.value || 'My Route'}`
	);
	const routeStopsText = stops.value
		.map((stop, index) => `${index + 1}. ${stop.name}`)
		.join('%0D%0A');
	const body = encodeURIComponent(
		`I've created a route with the following stops:%0D%0A%0D%0A${routeStopsText}%0D%0A%0D%0AOpen the route here: ${generateShareableUrl()}`
	);

	const mailtoUrl = `mailto:?subject=${subject}&body=${body}`;

	// Try to open in a new tab/window to prevent disrupting the current app
	const newWindow = window.open(mailtoUrl, '_blank');

	// If popup was blocked or failed, fall back to current window
	if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
		// Fallback - try to open in current window
		try {
			window.location.href = mailtoUrl;
		} catch (e) {
			// Show error message if even the fallback fails
			alert('Could not open your email client. Please try copying the link instead.');
		}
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

	// Check for shared route in URL
	loadRouteFromUrl();

	initMap();
});

watch(
	stops,
	newStops => {
		localStorage.setItem('savedStops', JSON.stringify(newStops));
		updateMapMarkers(newStops);
	},
	{ deep: true }
);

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
