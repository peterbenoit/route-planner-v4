<template>
	<div class="bottom-drawer" :class="{ open: isOpen }" :style="drawerStyle" @click.self="toggle">
		<div
			class="handle"
			@click="toggle"
			@mousedown="onDragStart"
			@mousemove="onDragMove"
			@mouseup="onDragEnd"
			@mouseleave="onDragEnd"
			@touchstart="onDragStart"
			@touchmove="onDragMove"
			@touchend="onDragEnd"
		></div>
		<div
			class="flex items-center mb-2 ml-3 gap-2 cursor-pointer text-gray-400 mt-[-10px]"
			@click="toggle"
			:class="{ hidden: isOpen }"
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
		</div>
	</div>
</template>

<script setup>
import { ref } from 'vue';

const isOpen = ref(false);
const toggle = () => (isOpen.value = !isOpen.value);
const open = () => (isOpen.value = true);
const close = () => (isOpen.value = false);

defineExpose({ toggle, open, close });

let startY = 0;
let currentY = 0;
let dragging = false;
const drawerStyle = ref({});

const onDragStart = event => {
	event.preventDefault();
	event.stopPropagation();
	dragging = true;
	startY = event.touches ? event.touches[0].clientY : event.clientY;
};

const onDragMove = event => {
	if (!dragging) return;
	currentY = event.touches ? event.touches[0].clientY : event.clientY;
	const deltaY = currentY - startY;
	if (deltaY > 0) {
		drawerStyle.value = {
			transform: `translateY(${Math.min(deltaY, 300)}px)`,
		};
	}
};

const onDragEnd = () => {
	if (!dragging) return;
	const deltaY = currentY - startY;
	if (deltaY > 50) {
		close();
	}
	drawerStyle.value = {};
	dragging = false;
};
</script>

<style scoped>
.bottom-drawer {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: white;
	box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.15);
	border-top-left-radius: 12px;
	border-top-right-radius: 12px;
	transform: translateY(70%);
	transition: transform 0.3s ease;
	z-index: 999;
}

.bottom-drawer.open {
	transform: translateY(0%);
}

.handle {
	width: 30px;
	height: 5px;
	background: #ccc;
	border-radius: 2.5px;
	margin: 10px auto;
	cursor: grab;
	touch-action: none;
	user-select: none;
}

.drawer-content {
	max-height: 60vh;
	overflow-y: auto;
	padding: 16px;
}
</style>
