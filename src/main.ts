import {createApp} from 'vue';
import App from './App.vue';
import '@mdi/font/css/materialdesignicons.css';
import 'leaflet/dist/leaflet.css'
import 'vuetify/styles/main.sass';
import {createVuetify} from 'vuetify';
import router from "./router";

const app = createApp(App);

const vuetify = createVuetify()
app.use(router)
    .use(vuetify)
    .mount("#app")