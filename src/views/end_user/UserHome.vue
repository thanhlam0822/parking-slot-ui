<template>
  <div id="map"></div>
</template>

<script setup lang="ts">
  import {onMounted} from 'vue';
  import {useLeaflet} from "../../composables/useLeaflet.ts";

  const leaflet = useLeaflet();
  onMounted(() => {
    leaflet.initMap();
  })
</script>

<style lang="scss">
  #map {
    position: unset;
    height: 100vh;
  }

  .custom-locate-button {
    background: white;
    padding: 6px 10px;
    border: 1px solid #999;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.2);
  }

  .get-current-position-btn {
    position: relative;
    top: 0;
    right: 100px;
  }
</style>