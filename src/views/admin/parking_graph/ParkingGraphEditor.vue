<template>
  <div class="toolbar pb-4" v-if="isAdmin">
    <v-btn-toggle
        v-model="currentAction"
        mandatory
        color="primary"
        rounded="lg"
        border
        divided
    >
      <v-btn
          :value="KONVA_ACTION.DRAW_BOUNDARY"
          @click="setAction(KONVA_ACTION.DRAW_BOUNDARY)">
        Đường bao
      </v-btn>
      <v-btn
          :value="KONVA_ACTION.DRAW_U_BOUNDARY"
          @click="setAction(KONVA_ACTION.DRAW_U_BOUNDARY)">
        Đường bao chữ U
      </v-btn>
      <v-btn
          :value="KONVA_ACTION.DRAW_SEPARATOR"
          @click="setAction(KONVA_ACTION.DRAW_SEPARATOR)">
        Dải phân cách
      </v-btn>
      <v-btn
          :value="KONVA_ACTION.DRAW_PARKING_SLOT_GROUP"
          @click="setAction(KONVA_ACTION.DRAW_PARKING_SLOT_GROUP)">
        Điểm đỗ xe
      </v-btn>
      <v-btn
          :value="KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT"
          @click="setAction(KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT)">
        Điểm đỗ xe chữ nhật
      </v-btn>
      <v-btn
          :value="KONVA_ACTION.DRAW_CHECK_IN_GATE"
          @click="setAction(KONVA_ACTION.DRAW_CHECK_IN_GATE)">
        Cổng vào
      </v-btn>
      <v-btn
          :value="KONVA_ACTION.DRAW_CHECK_OUT_GATE"
          @click="setAction(KONVA_ACTION.DRAW_CHECK_OUT_GATE)">
        Cổng ra
      </v-btn>
    </v-btn-toggle>
    <v-btn @click="saveLayout">
      Lưu Layout
    </v-btn>
  </div>
  <v-icon
      v-if="isShowRotateButton()"
      :style="rotateIconPos"
      @click="rotateShape">
    mdi-rotate-right
  </v-icon>
  <v-icon
      v-if="isShowDeleteButton()"
      :style="deleteIconPos"
      @click="deleteShape">
    mdi-close-circle-outline
  </v-icon>
  <!--  <div :style="parkingSlotInfoPos" v-if="isShowParkingSlotInfo()">-->
  <!--    <v-card class="parking-card">-->
  <!--      <p>Vị trí: {{ currentParkingSlot }}</p>-->
  <!--      <p>Biển số: 37A07383</p>-->
  <!--      <p>Giờ vào: 8h45</p>-->
  <!--    </v-card>-->
  <!--  </div>-->
  <div ref="containerRef" class="konva-container" id="container">
  </div>
  <div>
    <save-parking-slot-dialog ref="saveParkingSlotDialog"
                              @submit="submitSaveParkingSlotDialog"/>
  </div>

</template>

<script setup lang="ts">
  import {onMounted, ref, watch} from "vue";
  import {useRoute} from "vue-router";
  import {useKonvaStage} from "@/views/admin/parking_graph/composables/useKonvaStage.ts";
  import {KONVA_ACTION, PARKING_SLOT_STATUS} from "@/enums/Konva.ts";
  import SaveParkingSlotDialog from "@/views/admin/parking_graph/components/SaveParkingSlotDialog.vue";
  import ParkingLotApi from "@/api/parking-lot-api.ts";

  const {
    stage,
    rotateIconPos,
    deleteIconPos,
    containerRef,
    currentAction,
    drawEvent,
    currentClickPosition,
    parkingSlotInfoPos,
    currentParkingSlot,
    initStage,
    isShowRotateButton,
    isShowDeleteButton,
    isShowParkingSlotInfo,
    rotateShape,
    deleteShape,
    setAction,
    addParkingSlot,
    addRectangleParkingSlot,
    highlightSlotByCode,
    fitToScreen,
    getAllSlotCodes,
    setParkingSlotStatus,
    attachMoveStageEvent,
    attachStageZoomEvent,
    disableDraggableEvent
  } = useKonvaStage();

  const route = useRoute();
  const isAdmin = ref(false);
  const isOnMobile = ref(false);

  const saveParkingSlotDialog = ref(SaveParkingSlotDialog);

  function setIsAdmin() {
    const path: string = route.path;
    isAdmin.value = path.includes('admin');
  }

  function setIsOnMobile() {
    const onMobile = route.query.isOnMobile;
    isOnMobile.value = onMobile === 'true';
  }

  function showSaveParkingSlotDialog() {
    saveParkingSlotDialog.value?.show();
  }

  function hideSaveParkingSlotDialog() {
    saveParkingSlotDialog.value?.hide();
  }

  function submitSaveParkingSlotDialog(slotCode: string) {
    hideSaveParkingSlotDialog();
    const type = drawEvent.value?.type;
    if (!type) return;
    switch (type) {
      case KONVA_ACTION.DRAW_PARKING_SLOT_GROUP: {
        addParkingSlot(
            slotCode,
            currentClickPosition.value.x,
            currentClickPosition.value.y);
        break;
      }
      case KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT: {
        addRectangleParkingSlot(
            slotCode,
            currentClickPosition.value.x,
            currentClickPosition.value.y);
        break;
      }
    }
  }

  async function saveLayout() {
    await Promise.all([
      saveGraph(),
      saveSlots()
    ]);
  }

  const saveGraph = async () => {
    const payload = {
      parkingLotId: 1,
      graphJson: stage.value.toJSON()
    }
    await ParkingLotApi.saveGraph(payload);
  }

  const saveSlots = async () => {
    const oldSlots = await ParkingLotApi.getSlots(1);
    const oldCodes = oldSlots.map((s: any) => s.slotCode);

    const currentCodes = getAllSlotCodes();

    const deletedSlots = oldCodes.filter((code: string) => !currentCodes.includes(code));
    const newSlots = currentCodes.filter((code: string) => !oldCodes.includes(code));

    const payload = {
      parkingLotId: 1,
      deletedSlots,
      newSlots
    };

    await ParkingLotApi.saveSlots(payload);
  };


  async function findGraphByParkingLotId() {
    return await ParkingLotApi.findGraphByParkingLotId(1);
  }

  async function initializeStage() {
    setIsAdmin();
    setIsOnMobile();

    const {graphJson} = await findGraphByParkingLotId();
    initStage(graphJson, isAdmin.value);
  }

  function handleUserPermissions() {
    if (!isAdmin.value) {
      disableDraggableEvent();
    }
  }

  const highlightParkingSlot = async () => {
    const slot = await ParkingLotApi.getSlotByStatus(1, PARKING_SLOT_STATUS.FREE);
    if (!slot) return;
    highlightSlotByCode(slot?.slotCode);
  }

  async function handleDeviceSpecificFeatures() {
    if (isOnMobile.value) {
      attachMoveStageEvent();
      attachStageZoomEvent();
      await highlightParkingSlot();
      await setParkingSlotStatus(1);
    }
  }

  watch(drawEvent, (val) => {
    if (val?.type === KONVA_ACTION.DRAW_PARKING_SLOT_GROUP
        || val?.type === KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT) {
      showSaveParkingSlotDialog();
    }
  })

  onMounted(async () => {
    await initializeStage();
    handleUserPermissions();
    await handleDeviceSpecificFeatures();
    fitToScreen();
  });
</script>

<style scoped lang="scss">
  .konva-container {
    width: 100%;
    height: 600px;
    overflow: hidden;
    display: flex;
    justify-content: center;
  }

  .toolbar {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }

  .parking-card {
    padding: 0 10px !important;
    font-weight: bold;
  }

  .parking-card p {
    margin: 8px 0;
  }
</style>
