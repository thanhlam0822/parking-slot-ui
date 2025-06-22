import '@mdi/font/css/materialdesignicons.css';
import 'leaflet/dist/leaflet.css'
import 'vuetify/styles/main.sass';
import {createVuetify} from 'vuetify'
import {VDateInput} from 'vuetify/labs/VDateInput'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

const vuetify = createVuetify({
    components: {
        ...components,
        VDateInput,
    },
    directives,
})

export default vuetify
