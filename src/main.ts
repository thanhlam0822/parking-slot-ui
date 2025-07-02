import {createApp} from 'vue';
import App from './App.vue';
import './assets/style/main.css'
import vuetify from "./plugins/vuetify.ts";
import router from "./router";
import 'leaflet/dist/leaflet.css';
import 'leaflet.locatecontrol/dist/L.Control.Locate.css';
import "leaflet.locatecontrol/dist/L.Control.Locate.min.css";
import {createPinia} from 'pinia'

const app = createApp(App);
const pinia = createPinia()
app.use(router)
    .use(vuetify)
    .use(pinia)
    .mount("#app")