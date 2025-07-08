import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig({
	plugins: [vue()],
	resolve: {
		alias: {
			'@': resolve(__dirname, 'src'),
		},
	},
	build: {
		target: 'es2015',
		minify: 'terser',
		sourcemap: false,
		rollupOptions: {
			output: {
				manualChunks: {
					vendor: ['vue', '@googlemaps/js-api-loader'],
					draggable: ['vuedraggable'],
				},
				chunkFileNames: 'js/[name]-[hash].js',
				entryFileNames: 'js/[name]-[hash].js',
				assetFileNames: '[ext]/[name]-[hash].[ext]',
			},
		},
		terserOptions: {
			compress: {
				drop_console: true,
				drop_debugger: true,
			},
		},
	},
	server: {
		port: 3000,
		open: true,
		cors: true,
	},
	preview: {
		port: 4173,
		open: true,
	},
	optimizeDeps: {
		include: ['vue', '@googlemaps/js-api-loader', 'vuedraggable'],
	},
});
