<template>
  <v-card elevation="2" class="rounded-lg pa-3 h-100 d-flex flex-column">
    <div class="text-subtitle-2 font-weight-bold mb-2 text-uppercase">Bản đồ vị trí bãi đỗ xe</div>
    <div ref="mapEl" class="map-wrapper flex-grow-1" />
  </v-card>
</template>

<script setup lang="ts">
  import { onMounted, onUnmounted, ref } from 'vue';
  import 'leaflet/dist/leaflet.css';
  import L from 'leaflet';
  import markerIconUrl from '@/assets/icons/parking-lot-icon1.png';
  import ParkingLotApi from '@/api/parking-lot-api.ts';

  interface ParkingPoint {
    lat: number;
    lng: number;
    name: string;
    occupancy: number; // 0-100
    capacity: number;
  }

  const mapEl = ref<HTMLElement | null>(null);
  let map: L.Map | null = null;
  let markersLayer: L.LayerGroup | null = null;
  let pollTimer: number | null = null;

  const customIcon = L.icon({
    iconUrl: markerIconUrl,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

  const points = ref<ParkingPoint[]>([]);
  const getColor = (occupancy: number) => {
    if (occupancy >= 80) return '#e53935';
    if (occupancy >= 60) return '#fb8c00';
    if (occupancy >= 40) return '#43a047';
    return '#1e88e5';
  };

  const updatePoints = async () => {
    try {
      const { data } = await ParkingLotApi.getAllActiveParkingLots();
      points.value = data.map((item: any) => ({
        lat: item.latitude,
        lng: item.longitude,
        name: item.name,
        occupancy:
          ((parseInt(item.capacity) - parseInt(item.available)) / parseInt(item.capacity)) * 100,
        capacity: item.capacity,
      }));
      if (!markersLayer) return;
      markersLayer?.clearLayers();

      points.value.forEach((p) => {
        const marker = L.marker([p.lat, p.lng], { icon: customIcon }).bindPopup(
          `<div style="font-size:13px;line-height:1.5">
          <b>${p.name}</b><br/>
          Sức chứa: ${p.capacity} chỗ<br/>
          Lấp đầy: <b style="color:${getColor(p.occupancy)}">${p.occupancy}%</b>
        </div>`,
        );

        markersLayer?.addLayer(marker);
      });
    } catch (error) {
      console.error('Lỗi cập nhật dữ liệu bản đồ:', error);
    }
  };

  const initMap = () => {
    if (!mapEl.value) return;

    map = L.map(mapEl.value, {
      zoomControl: false,
      attributionControl: true,
      minZoom: 4,
      maxZoom: 18,
    }).setView([16.0, 106.0], 5);

    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; Leaflet | Dữ liệu bởi © OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const seaMaskCoords: [number, number][] = [
      [22.5, 108.0],
      [22.5, 120.0],
      [3.0, 120.0],
      [3.0, 103.5],
      [8.5, 103.5],
      [10.5, 107.5],
      [16.5, 108.5],
      [21.5, 108.0],
    ];

    L.polygon(seaMaskCoords, {
      color: '#aad3df',
      weight: 1,
      fillColor: '#aad3df',
      fillOpacity: 1,
      interactive: false,
    }).addTo(map);

    const sovereigntyLabels = [
      { lat: 16.5, lng: 112.0, title: 'QUẦN ĐẢO HOÀNG SA<br/>(VIỆT NAM)' },
      { lat: 10.0, lng: 114.5, title: 'QUẦN ĐẢO TRƯỜNG SA<br/>(VIỆT NAM)' },
    ];

    sovereigntyLabels.forEach((item) => {
      L.marker([item.lat, item.lng], {
        icon: L.divIcon({
          className: 'sovereignty-label',
          html: `<div style="
          color: #0b3964;
          font-weight: 700;
          font-size: 11px;
          text-align: center;
          line-height: 1.3;
          letter-spacing: 0.5px;
          text-shadow: 1px 1px 2px #ffffff, -1px -1px 2px #ffffff;
          pointer-events: none;
          white-space: nowrap;
        ">${item.title}</div>`,
        }),
        interactive: false,
      }).addTo(map!);
    });

    markersLayer = L.layerGroup().addTo(map);
    updatePoints();

    pollTimer = window.setInterval(updatePoints, 60000);
  };

  onMounted(() => {
    initMap();
  });

  onUnmounted(() => {
    if (pollTimer) clearInterval(pollTimer);
    if (map) map.remove();
  });
</script>

<style scoped lang="scss">
  .map-wrapper {
    min-height: 340px;
    border-radius: 8px;
    overflow: hidden;
  }

  :deep(.leaflet-control-zoom) {
    border: none !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15) !important;
    border-radius: 8px !important;
    overflow: hidden;

    a {
      background-color: #ffffff !important;
      color: #333 !important;
      border-bottom: 1px solid #f0f0f0 !important;
      width: 32px !important;
      height: 32px !important;
      line-height: 32px !important;
      font-size: 16px !important;

      &:hover {
        background-color: #f5f5f5 !important;
        color: #1976d2 !important;
      }
    }
  }
</style>
