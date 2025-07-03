import { createApp } from 'vue';
import App from './App.vue';
import './style.css';
import { createHead } from '@unhead/vue';

const head = createHead();
createApp(App).use(head).mount('#app');
