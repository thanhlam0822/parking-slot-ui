import * as L from "leaflet";
import {LocateControl} from "leaflet.locatecontrol";
import {ref} from 'vue';
import parkingIconUrl from '@/assets/icons/parking-lot-icon1.png'
import ParkingLotApi from "../api/parking-lot-api.ts";
import "leaflet-routing-machine";
import {Marker} from "leaflet";

const customIcon = L.icon({
    iconUrl: parkingIconUrl,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
});
const currentLatitude = ref();
const currentLongitude = ref();

export function useLeaflet() {
    const map = ref<L.Map | null>();
    const currentMarker = ref<L.Marker | null>(null);
    const currentLocation = ref({
        lat: "",
        lng: ""
    })
    let routingControl = ref();
    const selectedParkingLotId = ref();

    function initMap() {
        if (map.value) {
            return;
        }
        map.value = L.map('map', {
            zoomControl: false
        }).setView([currentLatitude.value, currentLongitude.value], 19)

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

    function showParkingLotByLocation(longitude: number,
                                      latitude: number,
                                      name: string,
                                      available: number,
                                      id: number,
                                      customEvt: any) {
        if (!longitude || !latitude) return;
        const marker = L.marker([latitude, longitude], {icon: customIcon})
            .addTo(map.value!)
            .bindPopup(`
    <div>
        <span><strong>Tên bãi:</strong> ${name}</span><br>
        <span><strong>Còn trống:</strong> ${available}</span>
    </div>
    <div>
    <button id="btn-booking-slot-${id}" style="
                background: #1976d2;
                color: white;
                border: none;
                padding: 4px 8px;
                border-radius: 4px;
                cursor: pointer;
            ">Đặt chô</button>
    </div>
`);
        initMarkerEvent(marker, id, customEvt);
    }

    async function getCurrentPosition(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                console.error('Geolocation is not supported by this browser.');
                reject(new Error('Geolocation not supported'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const latitude = position.coords.latitude;
                    const longitude = position.coords.longitude;
                    currentLatitude.value = latitude;
                    currentLongitude.value = longitude;
                    resolve();
                },
                (error) => {
                    console.error('Error getting location:', error);
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0,
                }
            );
        });
    }

    async function getParkingLots(customEvt: void) {
        const parkingLots = await ParkingLotApi.getParkingLots(currentLatitude.value, currentLongitude.value) as any;
        parkingLots.forEach((parkingLot: any) => {
            showParkingLotByLocation(
                parkingLot.longitude,
                parkingLot.latitude,
                parkingLot.name,
                parkingLot.available,
                parkingLot.id,
                customEvt);
        });
    }

    function drawRouteTo(destinationLat: number, destinationLng: number) {
        if (!map.value || !currentLatitude.value || !currentLongitude.value) return;

        // Xóa route cũ nếu có
        if (routingControl.value) {
            map.value.removeControl(routingControl.value);
            routingControl.value = null;
        }

        routingControl.value = L.Routing.control({
            waypoints: [
                L.latLng(currentLatitude.value, currentLongitude.value),
                L.latLng(destinationLat, destinationLng)
            ],
            routeWhileDragging: false,
            addWaypoints: false,
            draggableWaypoints: false,
            show: false,
            lineOptions: {
                styles: [{color: 'blue', opacity: 0.8, weight: 6}] // ✅ Đường màu xanh
            }
        }).addTo(map.value);

        // Optional: Tự zoom theo route
        map.value.fitBounds([
            [currentLatitude.value, currentLongitude.value],
            [destinationLat, destinationLng]
        ]);
    }

    function initMarkerEvent(marker: Marker, id: number, customEvt: any) {
        marker.on("popupopen", () => {
            const btn = document.getElementById(`btn-booking-slot-${id}`);
            if (btn) {
                btn.addEventListener("click", () => {
                    selectedParkingLotId.value = id;
                    customEvt();
                });
            }
        });
    }

    return {
        initMap,
        initMapEvent,
        mockParkingLot,
        currentLocation,
        showParkingLotByLocation,
        getParkingLots,
        getCurrentPosition,
        currentLatitude,
        currentLongitude,
        drawRouteTo,
        selectedParkingLotId
    }
}