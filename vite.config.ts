import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import mkcert from 'vite-plugin-mkcert'
import {resolve} from 'node:path';

export default defineConfig({
    server: {
        https: false,
        host: '0.0.0.0',
        proxy: {
            '/api': {
                target: 'https://c5e4-171-224-181-59.ngrok-free.app',
                changeOrigin: true,
                secure: false,
            },
        },
    },
    plugins: [vue(), vuetify({autoImport: true}), mkcert()],
    resolve: {
        alias: [{find: "@", replacement: resolve(__dirname, "./src")}]
    },
    ssr: {
        noExternal: ['leaflet-routing-machine']
    },
    optimizeDeps: {
        include: ['leaflet-routing-machine']
    }
})
