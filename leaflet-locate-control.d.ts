// src/types/leaflet-locate-control.d.ts
import * as L from 'leaflet';

declare module 'leaflet' {
    namespace control {
        function locate(options?: any): Control.Locate;
    }

    namespace Control {
        interface Locate extends L.Control {
        }
    }
}
