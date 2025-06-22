import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import mkcert from 'vite-plugin-mkcert'
import {resolve} from 'node:path';
export default defineConfig({
    server: {
        https: true,
        host: true
    },
    plugins: [vue(), vuetify({autoImport: true}), mkcert()],
    resolve: {
        alias: [{ find: "@", replacement: resolve(__dirname, "./src") }]
    }
})
