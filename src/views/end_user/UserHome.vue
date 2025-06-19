<template>
  <div id="map"></div>
</template>

<script setup lang="ts">
  import {onMounted} from 'vue'
  import L from 'leaflet'
  import 'leaflet/dist/leaflet.css'

  // Fix icon path cho marker
  import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
  import markerIcon from 'leaflet/dist/images/marker-icon.png'
  import markerShadow from 'leaflet/dist/images/marker-shadow.png'


  onMounted(() => {
    delete L.Icon.Default.prototype._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: markerIcon2x,
      iconUrl: markerIcon,
      shadowUrl: markerShadow,
    })
    const defaultLatLng = [10.775, 106.7] // fallback center (TP.HCM)

    const map = L.map('map').setView(defaultLatLng, 13)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    // Lấy vị trí hiện tại
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
          position => {
            const lat = position.coords.latitude
            const lng = position.coords.longitude
            const accuracy = position.coords.accuracy

            console.log('📍 Tọa độ:', lat, lng)
            console.log('🎯 Độ chính xác (m):', accuracy)

            let marker = L.marker([lat, lng]).addTo(map)
            var res = [[51.4, -0.03], [53.5, -0.39], [52.5, -0.39]];

            for (var i = 0; i < res.length; i++) {
              marker = new L.marker(res[i])
                  .addTo(map);
            }
            marker.bindPopup(`📍 Bạn đang ở đây<br>🎯 Độ chính xác: ${Math.round(accuracy)}m`).openPopup()

            map.setView([lat, lng], 16)
          },
          error => {
            console.error('Lỗi khi lấy vị trí:', error)
            alert('⚠️ Không thể lấy vị trí. Hãy kiểm tra quyền truy cập vị trí trong trình duyệt.')
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          }
      )
    } else {
      alert('⚠️ Trình duyệt không hỗ trợ geolocation.')
    }
  })
</script>

<style lang="scss">
  #map {
    position: unset;
    height: 100vh;
  }
</style>