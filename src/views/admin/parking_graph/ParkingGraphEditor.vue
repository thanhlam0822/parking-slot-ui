<template>
  <div class="toolbar">
    <button
        v-for="tool in tools"
        :key="tool.value"
        :class="{ active: currentTool === tool.value }"
        @click="handleToolSelect(tool.value)"
    >
      {{ tool.icon }} {{ tool.label }}
    </button>

    <button
        v-if="currentTool === 'path'"
        class="done-btn"
        @click="finishPathDrawing"
    >
      ✅ Xong
    </button>
    <button
        @click="saveLayout"
    >
      Save layout
    </button>
  </div>
  <div class="zoom-controls" v-if="isOnMobile">
    <v-fab @click="zoomIn" icon="mdi-plus"/>
    <v-fab @click="fitToScreen" icon="mdi-fit-to-screen"/>
    <v-fab @click="zoomOut" icon="mdi-minus"/>
  </div>
  <div ref="containerRef" class="konva-container" id="container"></div>
</template>

<script setup lang="ts">
  import {onMounted, ref} from "vue";
  import Konva from "konva";
  import ParkingLotApi from "@/api/parking-lot-api.ts";
  import {useRoute} from "vue-router";

  const containerRef = ref<HTMLDivElement | null>(null);
  const route = useRoute();
  const isAdmin = ref(false);
  const isOnMobile = ref(false);
  const currentTool = ref("checkin");
  const tools = [
    {label: "Check-in", value: "checkin", icon: "🏁"},
    {label: "Slot đỗ xe", value: "slot", icon: "🚗"},
    {label: "Vẽ đường đi", value: "path", icon: "🧭"},
  ];

  const cellSize = 25;
  let stage: Konva.Stage;
  let layer: Konva.Layer;
  let isDrawing = false;
  let checkinGroup: Konva.Group | null = null;

  const slots = ref<{ name: string; x: number; y: number; group: Konva.Group }[]>(
      []
  );

  // 🧭 State vẽ đường
  const drawingPath = ref(false);
  const currentPath = ref<{ x: number; y: number }[]>([]);
  const tempPathLines = ref<Konva.Line[]>([]);
  const pathsData = ref<
      { checkinId: string; slotCode: string; path: { x: number; y: number }[] }[]
  >([]);
  const targetSlotCode = ref<string | null>(null);

  /**
   * Xử lý chọn công cụ
   */
  const handleToolSelect = (tool: string) => {
    if (tool === "path") {
      const code = prompt("Nhập mã slot muốn vẽ đường đến:");
      if (!code) return;
      targetSlotCode.value = code;
      drawingPath.value = true;
      currentTool.value = "path";

      // Ẩn các slot khác
      slots.value.forEach((s) => {
        if (s.name !== code) s.group.visible(false);
      });
      layer.draw();
    } else {
      currentTool.value = tool;
    }
  };

  /**
   * Bấm “Xong” để hoàn thành vẽ đường
   */
  const finishPathDrawing = () => {
    if (currentTool.value === "path" && currentPath.value.length > 1) {
      const checkinId = checkinGroup?.id() || "checkin_1";
      const slotCode = targetSlotCode.value!;
      pathsData.value.push({
        checkinId,
        slotCode,
        path: [...currentPath.value],
      });
    }

    // Ẩn các đường đi tạm
    tempPathLines.value.forEach((l) => l.destroy());
    tempPathLines.value = [];

    // Reset trạng thái
    drawingPath.value = false;
    targetSlotCode.value = null;
    currentPath.value = [];
    currentTool.value = "draw";

    // Hiện lại tất cả slot
    slots.value.forEach((s) => s.group.visible(true));
    layer.batchDraw();

    console.log("✅ Đã lưu đường đi:", JSON.stringify(pathsData.value, null, 2));
  };

  /**
   * Khởi tạo grid
   */
  const initGrid = () => {
    const width = containerRef.value?.clientWidth || 0;
    const height = containerRef.value?.clientHeight || 0;
    if (stage) stage.destroy();

    stage = new Konva.Stage({
      container: containerRef.value!,
      width,
      height,
    });

    layer = new Konva.Layer();
    stage.add(layer);

    const cols = Math.floor(width / cellSize);
    const rows = Math.floor(height / cellSize);
    const gridWidth = cols * cellSize;
    const gridHeight = rows * cellSize;
    const offsetX = (width - gridWidth) / 2;
    const offsetY = (height - gridHeight) / 2;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const rect = new Konva.Rect({
          x: offsetX + x * cellSize,
          y: offsetY + y * cellSize,
          width: cellSize,
          height: cellSize,
          stroke: "#ccc",
          fill: "#fff",
          strokeWidth: 1,
        });

        rect.on("mousedown", () => handleMouseDown(rect));
        rect.on("mouseenter", () => handleMouseEnter(rect));
        layer.add(rect);
      }
    }

    stage.on("mouseup", handleMouseUp);
    layer.draw();
  };

  /**
   * Sự kiện khi click ô
   */
  const handleMouseDown = (rect: Konva.Rect) => {
    if (currentTool.value === "checkin") {
      createOrMoveCheckin(rect);
    } else if (currentTool.value === "slot") {
      addParkingSlot(rect);
    } else if (currentTool.value === "path" && drawingPath.value) {
      currentPath.value = [{x: rect.x(), y: rect.y()}];
      isDrawing = true;
    }
  };

  /**
   * Kéo chuột để vẽ đường
   */
  const handleMouseEnter = (rect: Konva.Rect) => {
    if (currentTool.value === "path" && isDrawing) {
      currentPath.value.push({x: rect.x(), y: rect.y()});
      drawTempPath();
    }
  };

  /**
   * Ngừng vẽ
   */
  const handleMouseUp = () => {
    isDrawing = false;
  };


  /**
   * Vẽ tạm đường khi kéo chuột
   */
  const drawTempPath = () => {
    tempPathLines.value.forEach((l) => l.destroy());
    tempPathLines.value = [];

    const line = new Konva.Line({
      points: currentPath.value.flatMap((p) => [
        p.x + cellSize / 2,
        p.y + cellSize / 2,
      ]),
      stroke: "red",
      strokeWidth: 3,
      lineCap: "round",
      lineJoin: "round",
    });

    layer.add(line);
    tempPathLines.value.push(line);
    layer.batchDraw();
  };

  /**
   * Tạo hoặc di chuyển cổng checkin
   */
  const createOrMoveCheckin = (rect: Konva.Rect) => {
    const cx = rect.x();
    const cy = rect.y();
    const size = cellSize * 2;

    if (checkinGroup) {
      checkinGroup.position({x: cx, y: cy});
    } else {
      const group = new Konva.Group({
        x: cx,
        y: cy,
        draggable: true,
        id: "checkin_1",
      });

      const rectCheckin = new Konva.Rect({
        width: size,
        height: size,
        fill: "#4caf50",
        opacity: 0.75,
        stroke: "#000",
        strokeWidth: 1,
        cornerRadius: 4,
      });

      const text = new Konva.Text({
        text: "Cổng vào",
        fontSize: 14,
        fill: "#fff",
        width: size,
        height: size,
        align: "center",
        verticalAlign: "middle",
      });

      group.add(rectCheckin);
      group.add(text);
      layer.add(group);
      checkinGroup = group;
    }

    layer.batchDraw();
  };

  /**
   * Tạo slot đỗ xe
   */
  const addParkingSlot = (rect: Konva.Rect) => {
    const slotName = prompt("Nhập mã slot (VD: A01, B02):");
    if (!slotName) return;

    const cx = rect.x();
    const cy = rect.y();
    const size = cellSize * 2;

    const group = new Konva.Group({
      x: cx,
      y: cy,
      draggable: true,
    });

    const slotRect = new Konva.Rect({
      width: size,
      height: size,
      fill: "#1976d2",
      opacity: 0.85,
      stroke: "#000",
      strokeWidth: 1,
      cornerRadius: 4,
      name: 'parkingSlot'
    });

    const text = new Konva.Text({
      text: slotName,
      fontSize: 14,
      fill: "#fff",
      width: size,
      height: size,
      align: "center",
      verticalAlign: "middle",
    });

    group.add(slotRect);
    group.add(text);
    layer.add(group);
    slots.value.push({name: slotName, x: cx, y: cy, group});
    layer.batchDraw();
  };

  /**
   * Hàm vẽ lại đường đi từ DB
   */
  const drawPathForSlot = (slotCode: string) => {
    const pathData = pathsData.value.find((p) => p.slotCode === slotCode);
    if (!pathData) return;

    const line = new Konva.Line({
      points: pathData.path.flatMap((p) => [p.x + cellSize / 2, p.y + cellSize / 2]),
      stroke: "orange",
      strokeWidth: 3,
      lineCap: "round",
      lineJoin: "round",
    });

    layer.add(line);
    layer.batchDraw();
    console.log(`🎯 Đã vẽ lại đường cho slot ${slotCode}`);
  };

  const loadStage = async () => {
    try {
      const {graphJson} = await ParkingLotApi.findGraphByParkingLotId(1);
      const parsed = JSON.parse(graphJson);
      if (!parsed.konva) return;
      if (stage) stage.destroy();
      stage = Konva.Node.create(JSON.stringify(parsed.konva), containerRef.value!);

      layer = stage.getLayers()[0];

      layer.find('Rect').forEach((rect) => {
        if (rect.getAttr('name') !== 'parkingSlot') {
          rect.on('mousedown', () => handleMouseDown(rect));
          rect.on('mouseenter', () => handleMouseEnter(rect));
        }
      });

      stage.on('mouseup', handleMouseUp);

      pathsData.value = parsed.dataPaths || [];
      layer.batchDraw();
      console.log('✅ Stage đã load lại thành công!');
    } catch (e) {
      console.error('❌ Lỗi khi load stage:', e);
    }
  };

  const saveLayout = async () => {
    const konvaJson = stage.toJSON();

    const customData = {
      konva: JSON.parse(konvaJson),
      dataPaths: pathsData.value,
    };

    const json = JSON.stringify(customData);
    const payload = {
      parkingLotId: 1,
      graphJson: json
    }
    await ParkingLotApi.saveGraph(payload)
    await savePaths();
  };

  const savePaths = async () => {
    const payload: any = [];
    pathsData.value.forEach((item => {
      const distance = calcDistance(item.path)
      const request = {
        from: item.checkinId,
        to: item.slotCode,
        distance: distance,
        parkingLotId: 1
      }
      payload.push(request)
    }))
    if (payload.length == 0) return;
    await ParkingLotApi.savePaths(payload);
  }

  function calcDistance(path: any) {
    let total = 0;
    for (let i = 1; i < path.length; i++) {
      const dx = path[i].x - path[i - 1].x;
      const dy = path[i].y - path[i - 1].y;
      total += Math.sqrt(dx * dx + dy * dy);
    }
    return total;
  }

  const zoomIn = () => {
    const scaleBy = 1.1;
    const oldScale = stage.scaleX();
    const newScale = oldScale * scaleBy;
    stage.scale({x: newScale, y: newScale});
    stage.batchDraw();
  };

  const zoomOut = () => {
    const scaleBy = 1.1;
    const oldScale = stage.scaleX();
    const newScale = oldScale / scaleBy;
    stage.scale({x: newScale, y: newScale});
    stage.batchDraw();
  };

  const fitToScreen = () => {
    const container = containerRef.value!;
    const scaleX = container.clientWidth / stage.width();
    const scaleY = container.clientHeight / stage.height();
    const scale = Math.min(scaleX, scaleY);
    stage.scale({x: scale, y: scale});
    stage.position({x: 0, y: 0});
    stage.batchDraw();
  };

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

  onMounted(async () => {
    setIsOnMobile();
    setIsAdmin();
    initGrid();
    await loadStage();
    stage.listening(isAdmin.value);
    if (isOnMobile.value) {
      const nearestSlot = await getNearestParkingSlot();
      drawPathForSlot(nearestSlot);
    }
  });

  defineExpose({drawPathForSlot});
</script>

<style scoped>
  .konva-container {
    width: 100%;
    height: 600px;
    overflow: hidden;
    display: flex;
    justify-content: center;
  }

  .toolbar {
    display: flex;
    gap: 10px;
    padding: 8px;
    background: #fff;
    border-bottom: 1px solid #ddd;
  }

  .toolbar button {
    padding: 6px 12px;
    border: 1px solid #ccc;
    background: #eee;
    border-radius: 4px;
    cursor: pointer;
    transition: 0.2s;
  }

  .toolbar button.active {
    background: #007bff;
    color: white;
  }

  .toolbar button:hover {
    background: #ddd;
  }

  .done-btn {
    margin-left: auto;
    background: #4caf50 !important;
    color: #fff !important;
    border-color: #4caf50 !important;
  }

  .zoom-controls {
    display: flex;
    flex-direction: column;
    position: absolute;
    left: 84%;
    top: 500px;
    z-index: 1;
    gap: 15px;
  }

</style>
