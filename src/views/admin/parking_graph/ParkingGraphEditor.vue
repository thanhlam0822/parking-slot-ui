<template>
  <div class="toolbar pb-4" v-if="isAdmin">
    <v-btn-toggle v-model="currentAction" mandatory color="primary" rounded="lg" border divided>
      <v-btn :value="KONVA_ACTION.DRAW_BOUNDARY" @click="setAction(KONVA_ACTION.DRAW_BOUNDARY)">
        Đường bao
      </v-btn>
      <v-btn :value="KONVA_ACTION.DRAW_U_BOUNDARY" @click="setAction(KONVA_ACTION.DRAW_U_BOUNDARY)">
        Đường bao chữ U
      </v-btn>
      <v-btn :value="KONVA_ACTION.DRAW_SEPARATOR" @click="setAction(KONVA_ACTION.DRAW_SEPARATOR)">
        Dải phân cách
      </v-btn>
      <v-btn
        :value="KONVA_ACTION.DRAW_PARKING_SLOT_GROUP"
        @click="setAction(KONVA_ACTION.DRAW_PARKING_SLOT_GROUP)"
      >
        Điểm đỗ xe
      </v-btn>
      <v-btn
        :value="KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT"
        @click="setAction(KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT)"
      >
        Điểm đỗ xe chữ nhật
      </v-btn>
      <v-btn
        :value="KONVA_ACTION.DRAW_CHECK_IN_GATE"
        @click="setAction(KONVA_ACTION.DRAW_CHECK_IN_GATE)"
      >
        Cổng vào
      </v-btn>
      <v-btn
        :value="KONVA_ACTION.DRAW_CHECK_OUT_GATE"
        @click="setAction(KONVA_ACTION.DRAW_CHECK_OUT_GATE)"
      >
        Cổng ra
      </v-btn>
    </v-btn-toggle>
    <v-btn @click="saveLayout">Lưu Layout</v-btn>
  </div>
  <v-icon v-if="isShowRotateButton()" :style="rotateIconPos" @click="rotateShape">
    mdi-rotate-right
  </v-icon>
  <v-icon v-if="isShowDeleteButton()" :style="deleteIconPos" @click="deleteShape">
    mdi-close-circle-outline
  </v-icon>
  <div ref="containerRef" class="konva-container" id="container"></div>
  <div>
    <save-parking-slot-dialog ref="saveParkingSlotDialog" @submit="submitSaveParkingSlotDialog" />
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, watch, onUnmounted } from 'vue';
  import { useRoute } from 'vue-router';
  import { useKonvaStage } from '@/views/admin/parking_graph/composables/useKonvaStage.ts';
  import { KONVA_ACTION, PARKING_SLOT_STATUS } from '@/enums/Konva.ts';
  import SaveParkingSlotDialog from '@/views/admin/parking_graph/components/SaveParkingSlotDialog.vue';
  import ParkingLotApi from '@/api/parking-lot-api.ts';
  import SockJS from 'sockjs-client';
  import Stomp from 'stompjs';

  const {
    stage,
    rotateIconPos,
    deleteIconPos,
    containerRef,
    currentAction,
    drawEvent,
    currentClickPosition,
    initStage,
    isShowRotateButton,
    isShowDeleteButton,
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
    disableDraggableEvent,
    resetHighlightSlots,
    resetParkingSlotsStatus,
  } = useKonvaStage();

  const route = useRoute();
  const isAdmin = ref(false);
  const canViewSlotStatus = ref(false);
  const parkingLotId = route.params.id;
  const connectionStatus = ref('DISCONNECTED'); // CONNECTING, CONNECTED, DISCONNECTED
  let stompClient = null;

  const saveParkingSlotDialog = ref(SaveParkingSlotDialog);

  function setIsAdmin() {
    const path: string = route.path;
    isAdmin.value = path.includes('admin');
  }

  function setCanViewSlotStatus() {
    const canViewSlot = route.query.canViewSlotStatus;
    canViewSlotStatus.value = canViewSlot === 'true';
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
        addParkingSlot(slotCode, currentClickPosition.value.x, currentClickPosition.value.y);
        break;
      }
      case KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT: {
        addRectangleParkingSlot(
          slotCode,
          currentClickPosition.value.x,
          currentClickPosition.value.y,
        );
        break;
      }
    }
  }

  async function saveLayout() {
    await Promise.all([saveGraph(), saveSlots()]);
  }

  const saveGraph = async () => {
    const payload = {
      parkingLotId: parkingLotId,
      graphJson: stage.value.toJSON(),
    };
    await ParkingLotApi.saveGraph(payload);
  };

  const saveSlots = async () => {
    const oldSlots = await ParkingLotApi.getSlots(parkingLotId);
    const oldCodes = oldSlots.map((s: any) => s.slotCode);

    const currentCodes = getAllSlotCodes();

    const deletedSlots = oldCodes.filter((code: string) => !currentCodes.includes(code));
    const newSlots = currentCodes.filter((code: string) => !oldCodes.includes(code));

    const payload = {
      parkingLotId: parkingLotId,
      deletedSlots,
      newSlots,
    };

    await ParkingLotApi.saveSlots(payload);
  };

  async function findGraphByParkingLotId() {
    return await ParkingLotApi.findGraphByParkingLotId(parkingLotId);
  }

  async function initializeStage() {
    setIsAdmin();
    setCanViewSlotStatus();
    const { graphJson } = await findGraphByParkingLotId();
    initStage(graphJson, isAdmin.value);
  }

  function handleUserPermissions() {
    if (!isAdmin.value) {
      disableDraggableEvent();
    }
  }

  const highlightParkingSlot = async () => {
    const slot = await ParkingLotApi.getSlotByStatus(parkingLotId, PARKING_SLOT_STATUS.FREE);
    if (!slot) return;
    highlightSlotByCode(slot?.slotCode);
  };

  async function handleDeviceSpecificFeatures() {
    if (canViewSlotStatus.value) {
      attachMoveStageEvent();
      attachStageZoomEvent();
      await highlightParkingSlot();
      await setParkingSlotStatus(parkingLotId);
    }
  }

  const connectWebSocket = () => {
    if (!canViewSlotStatus.value) return;
    connectionStatus.value = 'CONNECTING';

    // URL trỏ đến Gateway (Port 8088 hoặc link ngrok)
    const socket = new SockJS('http://192.168.1.91:8088/ws-parking');
    stompClient = Stomp.over(socket);

    stompClient.heartbeat.outgoing = 10000;
    stompClient.heartbeat.incoming = 10000;

    stompClient.connect(
      {},
      (frame) => {
        connectionStatus.value = 'CONNECTED';
        console.log('Connected to WebSocket!');

        stompClient.subscribe('/topic/parking-update', async (message) => {
          if (message.body === 'REFRESH_DATA') {
            await handleRefreshData();
          }
        });
      },
      (error) => {
        connectionStatus.value = 'DISCONNECTED';
        setTimeout(connectWebSocket, 5000);
      },
    );
  };

  const handleRefreshData = async () => {
    resetHighlightSlots();
    resetParkingSlotsStatus();
    await highlightParkingSlot();
    await setParkingSlotStatus(parkingLotId);
  };

  const updateSlotStatus = async (status) => {
    await ParkingLotApi.updateSlotStatus(status);
  };

  watch(drawEvent, (val) => {
    if (
      val?.type === KONVA_ACTION.DRAW_PARKING_SLOT_GROUP ||
      val?.type === KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT
    ) {
      showSaveParkingSlotDialog();
    }
  });

  onMounted(async () => {
    await initializeStage();
    handleUserPermissions();
    await handleDeviceSpecificFeatures();
    fitToScreen();
    connectWebSocket();
  });

  onUnmounted(() => {
    if (stompClient) stompClient.disconnect();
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
