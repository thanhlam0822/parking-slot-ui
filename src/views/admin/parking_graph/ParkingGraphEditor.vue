<template>
  <v-icon
      v-if="isShowRotateButton()"
      :style="iconStyle"
      class="rotate-icon"
      @click="rotateShape">
    mdi-rotate-right
  </v-icon>
  <div ref="containerRef" class="konva-container" id="container">
  </div>
</template>

<script setup lang="ts">
  import {onMounted, ref} from "vue";
  import ParkingLotApi from "@/api/parking-lot-api.ts";
  import {useRoute} from "vue-router";
  import {useKonvaStage} from "@/views/admin/parking_graph/composables/useKonvaStage.ts";


  const route = useRoute();
  const {iconStyle, containerRef, initStage, isShowRotateButton, rotateShape} = useKonvaStage();
  const isAdmin = ref(false);
  const isOnMobile = ref(false);

  function setIsAdmin() {
    const path: string = route.path;
    isAdmin.value = path.includes('admin');
  }

  function setIsOnMobile() {
    const onMobile = route.query.isOnMobile;
    isOnMobile.value = onMobile === 'true';
  }

  async function getNearestParkingSlot() {
    return await ParkingLotApi.getNearestParkingSlot(1, 'checkin_1');
  }

  onMounted(() => {
    initStage()
  })
</script>

<style scoped>
  .konva-container {
    width: 100%;
    height: 600px;
    overflow: hidden;
    display: flex;
    justify-content: center;
  }
</style>
