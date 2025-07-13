import * as L from "leaflet";
import {LocateControl} from "leaflet.locatecontrol";
import {ref} from 'vue';
import parkingIconUrl from '@/assets/icons/parking-lot-icon1.png'

const customIcon = L.icon({
    iconUrl: parkingIconUrl,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
});

export function useLeaflet() {
    const map = ref<L.Map | null>();
    const currentMarker = ref<L.Marker | null>(null);
    const currentLocation = ref({
        lat: "",
        lng: ""
    })

    function initMap() {
        map.value = L.map('map', {
            zoomControl: false
        }).setView([0, 0], 19)

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map.value);

        const locateControl = new LocateControl({
            position: 'topleft',
            flyTo: true,
            keepCurrentZoomLevel: false,
            locateOptions: {
                enableHighAccuracy: true,
            },
        });

        locateControl.addTo(map.value);
        locateControl.start();
    }

    function initMapEvent() {
        map.value?.on('click', getLocation)
    }

    function getLocation(e: any) {
        const {lat, lng} = e.latlng;
        currentLocation.value.lat = lat;
        currentLocation.value.lng = lng;
        if (currentMarker.value) {
            currentMarker.value.remove()
        }
        currentMarker.value = L.marker([lat, lng]).addTo(map.value!)
    }

    function mockParkingLot() {
        const locations = [
            {lat: 21.0285, lng: 105.8542, name: 'Hồ Gươm'},
            {lat: 21.0307, lng: 105.8471, name: 'Nhà thờ Lớn'},
            {lat: 21.0359, lng: 105.8342, name: 'Lăng Bác'}
        ];

        locations.forEach((loc) => {
            L.marker([loc.lat, loc.lng], {icon: customIcon})
                .addTo(map.value!)
                .bindPopup(`<b>${loc.name}</b>`);
        });
    }

    function showParkingLotByLocation(longitude: number, latitude: number) {
        console.log(map.value)
        if (!longitude || !latitude) return;
        L.marker([latitude, longitude], {icon: customIcon})
            .addTo(map.value!);
    }

    return {
        initMap,
        initMapEvent,
        mockParkingLot,
        currentLocation,
        showParkingLotByLocation
    }
}