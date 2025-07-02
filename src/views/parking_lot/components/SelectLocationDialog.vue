<template>
  <div class="select-location-dialog-wrapper">
    <v-dialog
        v-model="dialogVisible"
        @after-enter="openDialogEvent"
        width="100%"
    >
      <v-card>
        <div id="map"/>
      </v-card>
    </v-dialog>
  </div>
</template>
<script setup lang="ts">
  import {ref, watch, defineEmits} from "vue";
  import {useLeaflet} from "@/composables/useLeaflet.ts";

  const dialogVisible = ref(false);
  const leaflet = useLeaflet();
  const emits = defineEmits([
    'get-current-location'
  ])
  watch(
      leaflet.currentLocation,
      (location) => {
        emits('get-current-location', location);
      },
      {deep: true}
  );

  function show() {
    dialogVisible.value = true;
  }

  function hide() {
    dialogVisible.value = false;
  }

  function openDialogEvent() {
    leaflet.initMap();
    leaflet.initMapEvent();
  }

  defineExpose({
    show, hide
  })
</script>
<style scoped lang="scss">
  #map {
    height: 300px;
    width: 100%;
  }
</style>