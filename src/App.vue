<template>
	<div class="text-center space-y-6">
		<div>
			<img src="/favicon.svg" alt="Logo" class="w-24 h-24 mx-auto mb-4" />
			<h1 class="text-4xl font-bold text-indigo-600">Vercel + Vite + Vue</h1>
			<p class="text-lg text-gray-600">
				A streamlined Bash script to scaffold a modern Vue 3 project with Vite, Tailwind
				CSS, serverless API endpoints, and a complete development setup.
			</p>
		</div>
		<div class="space-y-4">
			<button
				@click="loadMessage"
				class="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
			>
				Call Test API
			</button>
			<p v-if="message" class="text-gray-700">{{ message }}</p>
		</div>
		<div class="space-y-4">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="24"
				height="24"
				viewBox="0 0 24 24"
				class="inline-block mr-1 text-gray-800"
			>
				<path
					fill="currentColor"
					d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2"
				/>
			</svg>
			<a
				href="https://github.com/peterbenoit/vvv-init"
				target="_blank"
				class="text-indigo-600 hover:underline text-sm"
			>
				GitHub
			</a>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useHead } from '@unhead/vue';

useHead({
	title: 'Vercel + Vite + Vue',
	meta: [
		{
			name: 'description',
			content:
				'Scaffold a modern Vue 3 project with Vite and Tailwind CSS, using a single script.',
		},
		{ name: 'keywords', content: 'Vue, Vite, Tailwind, Vercel, SPA, Bash' },
	],
});

const message = ref('');
const apiBase = import.meta.env.VITE_API_BASE;

onMounted(() => {
	console.log('Frontend var:', import.meta.env.VITE_PUBLIC_MESSAGE);
});

async function loadMessage() {
	const res = await fetch(`${apiBase}/hello`);
	const data = await res.json();
	message.value = data.message;
}
</script>
