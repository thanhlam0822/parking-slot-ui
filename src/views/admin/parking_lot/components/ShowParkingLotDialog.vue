<template>
  <div class="show-parking-lot-dialog-container">
    <v-dialog v-model="dialogVisible"
              width="50%"
              height="70%">
      <v-card class="map-container">
        <div id="map"/>
      </v-card>
    </v-dialog>
  </div>
</template>
<script setup lang="ts">
  import {ref, nextTick} from "vue";
  import {useLeaflet} from "@/composables/useLeaflet.ts";

  const leaflet = useLeaflet();
  const dialogVisible = ref(false);

  async function show(longitude: number, latitude: number) {
    dialogVisible.value = true;
    await nextTick(() => {
      initMap();
    })
    leaflet.showParkingLotByLocation(longitude, latitude);
  }

  function hide() {
    dialogVisible.value = false;
  }

  function initMap() {
    leaflet.initMap();
  }

  defineExpose({
    show, hide
  })
</script>

<style scoped lang="scss">
  .show-parking-lot-dialog-container {
    .map-container {
      width: 100%;
      height: 100%;
    }
  }

  #map {
    width: 100%;
    height: 100%;
  }
</style>