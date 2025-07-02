<template>
  <div class="map-container">
    <div id="map"/>
    <div style="display: flex" class="btn-container">
      <v-btn icon @click="navigateToRegisterParkingLotPage">
        <v-icon>mdi-parking</v-icon>
        <v-icon size="16" class="plus-icon">mdi-plus</v-icon>
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
  import {onMounted} from 'vue';
  import {useLeaflet} from "@/composables/useLeaflet.ts";
  import {useRouter} from "vue-router";
  import pages from "@/router/pages.ts";

  const leaflet = useLeaflet();
  const router = useRouter();
  onMounted(() => {
    leaflet.initMap();
    leaflet.mockParkingLot()
    leaflet.initMapEvent();
  })

  function navigateToRegisterParkingLotPage() {
    router.push(pages.registerParkingLot.path);
  }
</script>

<style lang="scss" scoped>
  #map-container {
    position: relative;
    height: 100vh;
  }

  #map {
    position: unset;
    height: 100vh;
  }

  .btn-container {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 999;
    gap: 20px;
  }

  .plus-icon {
    position: absolute;
    bottom: 5px;
    right: 10px;
  }
</style>