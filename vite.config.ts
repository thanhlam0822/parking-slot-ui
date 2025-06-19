import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import mkcert from 'vite-plugin-mkcert'

export default defineConfig({
    server: {
        https: true,
        host: true
    },
    plugins: [vue(), vuetify({autoImport: true}), mkcert()],
})
