import Konva from 'konva';
import { ref } from 'vue';
import { KONVA_ACTION, PARKING_SLOT_STATUS, SHAPE_ID } from '../../../../enums/Konva.ts';
import carIcon from '@/assets/icons/car.png';
import ParkingLotApi from '../../../../api/parking-lot-api.ts';

const CAR_IMAGE_ELEMENT = new Image();
CAR_IMAGE_ELEMENT.src = carIcon;

export function useKonvaStage() {
  const containerRef = ref<HTMLDivElement | null>(null);
  const currentElement = ref<Konva.Node | null>(null);
  const currentParkingSlot = ref<string>('');
  const drawEvent = ref<{ type: string } | null>(null);
  const currentClickPosition = ref();
  let scaleFit = 1;
  const rotateIconPos = ref({
    position: 'absolute',
    left: '0px',
    top: '0px',
    cursor: 'pointer',
    transition: '0.1s',
    zIndex: 1,
  });

  const deleteIconPos = ref({
    position: 'absolute',
    left: '0px',
    top: '0px',
    cursor: 'pointer',
    transition: '0.1s',
    zIndex: 1,
  });

  const parkingSlotInfoPos = ref({
    position: 'absolute',
    left: '0px',
    top: '0px',
    transition: '0.1s',
    zIndex: 1,
  });

  const stage = ref<Konva.Stage>();
  const layer = ref<Konva.Layer>();
  const transformer = ref<Konva.Transformer>();
  const currentAction = ref();
  let lastHighlightedShape: Konva.Shape | null = null;

  // Performance optimization refs
  const isDrawing = ref(false);
  const pendingBatchDraw = ref(false);

  // Throttled batch draw to reduce redraws
  const throttledBatchDraw = () => {
    if (pendingBatchDraw.value) return;
    pendingBatchDraw.value = true;
    requestAnimationFrame(() => {
      layer.value?.batchDraw();
      pendingBatchDraw.value = false;
    });
  };

  const initStage = (savedJson?: string, isAdmin = false) => {
    const container = containerRef.value;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    stage.value?.destroy();

    stage.value = savedJson
        ? Konva.Node.create(savedJson, container)
        : new Konva.Stage({
          container,
          width,
          height,
          listening: true,
          draggable: false,
        });

    layer.value = stage.value?.findOne('Layer') || new Konva.Layer();

    layer.value.listening(true);

    if (!savedJson) {
      stage.value?.add(layer.value);
      addBackgroundRect(width, height);
    }

    transformer.value = new Konva.Transformer({ rotateEnabled: false });
    layer.value.add(transformer.value);

    if (isAdmin) {
      if (savedJson) rebindEvents();
      initStageEvent();
    }

    throttledBatchDraw();
  };

  const attachStageZoomEvent = () => {
    let startDist = 0;
    let startScale = 1;
    let isZooming = false;

    stage.value?.on('touchstart', (e) => {
      const touches = e.evt.touches;

      if (touches.length === 2) {
        isZooming = true;
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;

        startDist = Math.sqrt(dx * dx + dy * dy);
        startScale = stage.value!.scaleX();

        layer.value?.listening(false);
      }
    });

    stage.value?.on('touchmove', (e) => {
      const touches = e.evt.touches;

      if (touches.length === 2 && isZooming) {
        e.evt.preventDefault();

        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;

        const dist = Math.sqrt(dx * dx + dy * dy);
        if (!startDist) return;

        let newScale = (dist / startDist) * startScale;
        newScale = Math.max(scaleFit, Math.min(newScale, 3));

        stage.value?.scale({ x: newScale, y: newScale });
        throttledBatchDraw();
      }
    });

    stage.value?.on('touchend', () => {
      if (isZooming) {
        layer.value?.listening(true);
        isZooming = false;
      }
      startDist = 0;
    });
  };

  const attachMoveStageEvent = () => {
    let isDragging = false;
    let lastPos = { x: 0, y: 0 };

    stage.value?.on('touchstart mousedown', (e) => {
      if (e.evt.touches && e.evt.touches.length !== 1) return;

      isDragging = true;
      const pos = stage.value!.getPointerPosition();
      if (pos) lastPos = pos;

      layer.value?.listening(false);
    });

    stage.value?.on('touchmove mousemove', (e) => {
      if (!isDragging) return;
      if (e.evt.touches && e.evt.touches.length === 2) return;

      if (e.evt.touches && e.evt.touches.length === 1) {
        e.evt.preventDefault();
      }

      const pos = stage.value!.getPointerPosition();
      if (!pos) return;

      const dx = pos.x - lastPos.x;
      const dy = pos.y - lastPos.y;

      stage.value!.x(stage.value!.x() + dx);
      stage.value!.y(stage.value!.y() + dy);

      lastPos = pos;
      throttledBatchDraw();
    });

    stage.value?.on('touchend mouseup mouseleave', () => {
      if (isDragging) {
        layer.value?.listening(true);
        isDragging = false;
      }
    });
  };

  const initStageEvent = () => {
    stage.value?.on('click', (e) => {
      const clicked = e.target;
      const id = clicked.attrs.id;
      currentElement.value = clicked;
      currentClickPosition.value = stage.value?.getPointerPosition();

      if (id === SHAPE_ID.BACKGROUND || clicked === stage.value) {
        clearSelection();
      }

      if (
          [
            SHAPE_ID.BOUNDARY,
            SHAPE_ID.U_BOUNDARY,
            SHAPE_ID.SEPARATOR,
            SHAPE_ID.CHECK_IN_GATE,
            SHAPE_ID.CHECK_OUT_GATE,
          ].includes(id)
      ) {
        toggleSelection(clicked);
      }

      if (id === SHAPE_ID.PARKING_SLOT || id === SHAPE_ID.PARKING_SLOT_RECT) {
        currentElement.value = clicked.parent;
      }

      drawKonvaObject();
    });

    stage.value?.on('mousemove', (e) => {});

    stage.value?.on('mouseenter', (e) => {});

    stage.value?.on('mouseleave', (e) => {});
  };

  const drawKonvaObject = () => {
    if (!currentAction.value || !currentClickPosition.value) return;
    const x = currentClickPosition.value.x;
    const y = currentClickPosition.value.y;
    switch (currentAction.value) {
      case KONVA_ACTION.DRAW_BOUNDARY:
        addBoundary(x, y);
        break;
      case KONVA_ACTION.DRAW_U_BOUNDARY:
        addUBoundary(x, y);
        break;
      case KONVA_ACTION.DRAW_SEPARATOR:
        addSeparator(x, y);
        break;
      case KONVA_ACTION.DRAW_PARKING_SLOT_GROUP:
        drawEvent.value = { type: KONVA_ACTION.DRAW_PARKING_SLOT_GROUP };
        break;
      case KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT:
        drawEvent.value = { type: KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT };
        break;
      case KONVA_ACTION.DRAW_CHECK_IN_GATE:
        addCheckinGate(x, y);
        break;
      case KONVA_ACTION.DRAW_CHECK_OUT_GATE:
        addCheckoutGate(x, y);
        break;
    }
    setAction('');
  };

  const addBackgroundRect = (width: number, height: number) => {
    const background = new Konva.Rect({
      id: SHAPE_ID.BACKGROUND,
      x: 0,
      y: 0,
      width,
      height,
      fill: '#828689',
    });
    layer.value?.add(background);
  };

  const addBoundary = (x: number, y: number) => {
    const rect = createRect(SHAPE_ID.BOUNDARY, x, y, 100, 50, 'white', true);
    addScaleFix(rect);
    setRotationCenter(rect);
    rect.on('click dragmove transform', () => updatePosition(rect));
  };

  const addSeparator = (x: number, y: number) => {
    const separator = createRect(SHAPE_ID.SEPARATOR, x, y, 100, 30, 'white', true, '#9bbd5f');
    addScaleFix(separator);
    setRotationCenter(separator);
    separator.on('click dragmove transform', () => updatePosition(separator));
  };

  const addUBoundary = (x: number, y: number) => {
    const points = [0, 0, 0, 100, 80, 100, 80, 0];
    const uShape = new Konva.Line({
      id: SHAPE_ID.U_BOUNDARY,
      x: x,
      y: y,
      points,
      stroke: 'white',
      strokeWidth: 3,
      draggable: true,
      closed: false,
    });

    layer.value?.add(uShape);
    setRotationCenter(uShape);

    uShape.on('click dragmove', () => updatePosition(uShape));
    uShape.on('transform', () => {
      const scaleX = uShape.scaleX();
      const scaleY = uShape.scaleY();

      const newPoints = uShape
          .points()
          .map((val, i) => (i % 2 === 0 ? val * scaleX : val * scaleY));

      uShape.points(newPoints);
      uShape.scale({ x: 1, y: 1 });

      updatePosition(uShape);
    });
  };

  const createParkingSlotGroup = (
      id: string,
      shape: Konva.Shape,
      slotCode: string,
      x: number,
      y: number,
  ) => {
    const box = shape.getClientRect();
    const centerX = box.width / 2;
    const centerY = box.height / 2;

    const group = new Konva.Group({
      id,
      x,
      y,
      draggable: true,
    });

    const text = new Konva.Text({
      text: slotCode,
      fontSize: 18,
      fill: 'white',
      fontStyle: 'bold',
      align: 'center',
      verticalAlign: 'middle',
      listening: false,
    });

    group.add(shape);
    adjustFreeSlotText(text, centerX, centerY);
    group.add(text);
    layer.value?.add(group);
    adjustGroup(group);
    group.on('click tap dragmove', () => {
      parkingSlotGroupInteractEvent(group);
    });
    return group;
  };

  const adjustFreeSlotText = (text: Konva.Text, centerX: number, centerY: number) => {
    text.x(centerX);
    text.y(centerY);
    text.offsetX(text.width() / 2);
    text.offsetY(text.height() / 2);
  };

  const adjustGroup = (group: Konva.Group) => {
    const groupBox = group.getClientRect();
    group.offsetX(groupBox.width / 2);
    group.offsetY(groupBox.height / 2);
    group.x(group.x() + groupBox.width / 2);
    group.y(group.y() + groupBox.height / 2);
  };

  const addParkingSlot = (slotCode: string, x: number, y: number) => {
    const points = [0, 0, 0, 100, 80, 100, 80, 0];

    const uShape = new Konva.Line({
      id: SHAPE_ID.PARKING_SLOT,
      points,
      stroke: 'white',
      strokeWidth: 3,
      closed: false,
    });

    createParkingSlotGroup(SHAPE_ID.PARKING_SLOT_GROUP, uShape, slotCode, x, y);
  };

  const addRectangleParkingSlot = (slotCode: string, x: number, y: number) => {
    const rect = new Konva.Rect({
      id: SHAPE_ID.PARKING_SLOT_RECT,
      stroke: 'white',
      strokeWidth: 3,
      width: 80,
      height: 100,
    });

    createParkingSlotGroup(SHAPE_ID.PARKING_SLOT_GROUP_RECT, rect, slotCode, x, y);
  };

  const addCheckinGate = (x: number, y: number) => {
    addGate(SHAPE_ID.CHECK_IN_GATE, 'IN', x, y);
  };

  const addCheckoutGate = (x: number, y: number) => {
    addGate(SHAPE_ID.CHECK_OUT_GATE, 'OUT', x, y);
  };

  const addGate = (id: string, text: string, x: number, y: number) => {
    const gate = new Konva.Text({
      id: id,
      x: x,
      y: y,
      text: text,
      fontSize: 30,
      fill: 'white',
      fontStyle: 'bold',
      align: 'center',
      verticalAlign: 'middle',
      draggable: true,
    });
    layer.value?.add(gate);
    setRotationCenter(gate);
    gate.on('click dragmove transform', () => updatePosition(gate));
  };

  const createRect = (
      id: string,
      x: number,
      y: number,
      width: number,
      height: number,
      stroke: string,
      draggable = true,
      fill?: string,
  ) => {
    const rect = new Konva.Rect({
      id,
      x,
      y,
      width,
      height,
      stroke,
      strokeWidth: 3,
      draggable,
      fill,
    });
    layer.value?.add(rect);
    return rect;
  };

  const addScaleFix = (node: Konva.Rect) => {
    node.on('transform', () => {
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      node.width(node.width() * scaleX);
      node.height(node.height() * scaleY);
      node.scale({ x: 1, y: 1 });
    });
  };

  const getNodePositionInDOM = () => {
    if (!stage.value || !currentElement.value) return;
    const stageBox = stage.value?.container().getBoundingClientRect();
    const box = currentElement.value?.getClientRect({ relativeTo: stage });
    return {
      centerX: stageBox.left + box.x + box.width / 2,
      topY: stageBox.top + box.y,
      bottomY: stageBox.top + box.y + box.height,
      leftX: stageBox.left + box.x,
      rightX: stageBox.left + box.x + box.width,
      width: box.width,
      height: box.height,
    };
  };

  const updateRotateIconPosition = () => {
    if (!stage.value || !currentElement.value) return;
    const pos = getNodePositionInDOM();
    if (!pos) return;

    rotateIconPos.value.left = `${pos?.centerX - 15}px`;
    rotateIconPos.value.top = `${pos?.topY - 30}px`;

    deleteIconPos.value.left = `${pos?.centerX + 10}px`;
    deleteIconPos.value.top = `${pos?.topY - 30}px`;
  };

  const clearSelection = () => {
    transformer.value?.nodes([]);
    throttledBatchDraw();
  };

  const toggleSelection = (node: any) => {
    const isSelected = transformer.value?.nodes().includes(node);
    transformer.value?.nodes(isSelected ? [] : [node]);
    throttledBatchDraw();
  };

  const isShowRotateButton = () => {
    const id = currentElement.value?.attrs.id;
    return [
      SHAPE_ID.U_BOUNDARY,
      SHAPE_ID.SEPARATOR,
      SHAPE_ID.PARKING_SLOT_GROUP,
      SHAPE_ID.CHECK_IN_GATE,
      SHAPE_ID.CHECK_OUT_GATE,
      SHAPE_ID.PARKING_SLOT_GROUP_RECT,
    ].includes(id);
  };

  const isShowDeleteButton = () => {
    const id = currentElement.value?.attrs.id;
    return [
      SHAPE_ID.BOUNDARY,
      SHAPE_ID.U_BOUNDARY,
      SHAPE_ID.SEPARATOR,
      SHAPE_ID.PARKING_SLOT_GROUP,
      SHAPE_ID.PARKING_SLOT_GROUP_RECT,
      SHAPE_ID.CHECK_IN_GATE,
      SHAPE_ID.CHECK_OUT_GATE,
    ].includes(id);
  };

  const isShowParkingSlotInfo = () => {
    const el = currentElement.value;
    if (!el) return false;

    if (!(el instanceof Konva.Group)) return false;

    const id = el.attrs.id;
    const hasIcon = el.findOne('Image');

    return [SHAPE_ID.PARKING_SLOT_GROUP, SHAPE_ID.PARKING_SLOT_GROUP_RECT].includes(id) && hasIcon;
  };

  const rotateShape = () => {
    const id = currentElement.value?.attrs.id;
    if (!currentElement.value) return;

    const newRotation = (currentElement.value.rotation() + 90) % 360;
    currentElement.value.rotation(newRotation);

    updateRotateIconPosition();

    if (id === SHAPE_ID.PARKING_SLOT_GROUP || id === SHAPE_ID.PARKING_SLOT_GROUP_RECT) {
      rotateParkingSlotName(currentElement.value as Konva.Group);
    }
  };

  const deleteShape = () => {
    if (!currentElement.value) return;
    currentElement.value?.destroy();
    currentElement.value = null;
    clearSelection();
  };

  const rotateParkingSlotName = (group: Konva.Group) => {
    const text = group.findOne<Konva.Text>('Text');
    if (!text) return;
    text.rotation(-group.rotation());
  };

  const setRotationCenter = (node: Konva.Node) => {
    const box = node.getClientRect();
    node.offsetX(box.width / 2);
    node.offsetY(box.height / 2);
    node.x(node.x() + box.width / 2);
    node.y(node.y() + box.height / 2);
  };

  const updatePosition = (object: any) => {
    currentElement.value = object;
    updateRotateIconPosition();
  };

  const updateParkingSlotInfoPosition = (object: any) => {
    currentElement.value = object;

    if (!stage.value || !currentElement.value) return;
    if (!(currentElement.value instanceof Konva.Group)) return;

    const pos = getNodePositionInDOM();
    if (!pos) return;

    const line = currentElement?.value?.findOne('Line');
    parkingSlotInfoPos.value.left = `${pos?.centerX - 80}px`;
    parkingSlotInfoPos.value.top = line ? `${pos?.topY - 30}px` : `${pos?.topY - 10}px`;
    const textNode = currentElement?.value?.findOne('Text') as Konva.Text;
    currentParkingSlot.value = textNode?.text();
  };

  const setAction = (action: string) => {
    currentAction.value = action;
  };

  const highlightSlotByCode = (slotCode: string): void => {
    const currentLayer = layer.value;
    if (!currentLayer) return;

    if (lastHighlightedShape?.getStage()) {
      lastHighlightedShape.stroke('white');
      lastHighlightedShape.strokeWidth(3);
    }

    const textNode = currentLayer.findOne(
        (node: any) => node instanceof Konva.Text && node.text() === slotCode,
    );

    const group = textNode?.findAncestor('Group') as Konva.Group;
    const shape = group?.findOne<Konva.Shape>('Line, Rect');

    if (shape) {
      shape.stroke('#FFEB3B');
      shape.strokeWidth(6);
      group.moveToTop();

      lastHighlightedShape = shape;
      throttledBatchDraw();
    }
  };

  const zoomIn = () => {
    const scaleBy = 1.1;
    const oldScale = stage.value?.scaleX();
    if (!oldScale) return;
    const newScale = oldScale * scaleBy;
    stage.value?.scale({ x: newScale, y: newScale });
    throttledBatchDraw();
  };

  const zoomOut = () => {
    const scaleBy = 1.1;
    const oldScale = stage.value?.scaleX();
    if (!oldScale) return;
    const newScale = oldScale / scaleBy;
    stage.value?.scale({ x: newScale, y: newScale });
    throttledBatchDraw();
  };

  const fitToScreen = () => {
    const container = containerRef.value!;
    const scaleX = container.clientWidth / stage.value?.width();
    const scaleY = container.clientHeight / stage.value?.height();
    const scale = Math.min(scaleX, scaleY);
    scaleFit = scale;
    stage.value?.scale({ x: scale, y: scale });
    stage.value?.position({ x: 0, y: 0 });
    throttledBatchDraw();
  };

  const rebindEvents = () => {
    if (!layer.value) return;

    layer.value.find('Rect, Line, Text, Group').forEach((node: Konva.Node) => {
      const id = node.attrs.id;

      switch (id) {
        case SHAPE_ID.BOUNDARY:
        case SHAPE_ID.SEPARATOR:
          node.on('click dragmove transform', () => updatePosition(node));
          break;

        case SHAPE_ID.U_BOUNDARY:
          node.on('click dragmove', () => updatePosition(node));
          node.on('transform', () => {
            const line = node as Konva.Line;
            const scaleX = line.scaleX();
            const scaleY = line.scaleY();
            const newPoints = line
                .points()
                .map((val, i) => (i % 2 === 0 ? val * scaleX : val * scaleY));
            line.points(newPoints);
            line.scale({ x: 1, y: 1 });
            updatePosition(line);
          });
          break;

        case SHAPE_ID.CHECK_IN_GATE:
        case SHAPE_ID.CHECK_OUT_GATE:
          node.on('click dragmove transform', () => updatePosition(node));
          break;

        case SHAPE_ID.PARKING_SLOT_GROUP:
        case SHAPE_ID.PARKING_SLOT_GROUP_RECT:
          node.on('click tap dragmove', () => parkingSlotGroupInteractEvent(node as Konva.Group));
          break;
      }
    });
  };

  const getAllSlotCodes = (): string[] => {
    const codes: string[] = [];
    const groups: Konva.Group[] = (layer.value?.find('Group') as Konva.Group[]) || [];

    groups.forEach((group) => {
      if (
          [SHAPE_ID.PARKING_SLOT_GROUP, SHAPE_ID.PARKING_SLOT_GROUP_RECT].includes(group.attrs.id)
      ) {
        const textNode = group.findOne('Text') as Konva.Text | null;
        if (textNode && typeof textNode.text() === 'string') {
          codes.push(textNode.text());
        }
      }
    });

    return codes;
  };

  const setParkingSlotStatus = async (parkingLotId: number) => {
    const slots = await ParkingLotApi.getSlots(parkingLotId);
    if (!slots) return;

    const mapSlotsStatus = new Map(slots.map((item: any) => [item.slotCode, item.status]));
    const groups: Konva.Group[] = (layer.value?.find('Group') as Konva.Group[]) || [];

    groups.forEach((group) => {
      const id = group.attrs.id;
      if ([SHAPE_ID.PARKING_SLOT_GROUP_RECT, SHAPE_ID.PARKING_SLOT_GROUP].includes(id)) {
        const textNode = group.findOne<Konva.Text>('Text');
        if (!textNode) return;

        const status = mapSlotsStatus.get(textNode.text());
        const hasIcon = !!group.findOne(`#${SHAPE_ID.SLOT_OCCUPIED_ICON}`);

        if (status === PARKING_SLOT_STATUS.OCCUPIED && !hasIcon) {
          addOccupiedIcon(group, textNode);
        }
      }
    });

    throttledBatchDraw();
  };

  const addOccupiedIcon = (group: Konva.Group, text: Konva.Text) => {
    const groupId = group.attrs.id;

    if (groupId === SHAPE_ID.PARKING_SLOT_GROUP_RECT) {
      const rect = group.findOne('Rect') as Konva.Rect;
      if (rect) rect.fill('black');
    } else {
      if (!group.findOne('#SLOT_BG_BLACK')) {
        const bgRect = new Konva.Rect({
          id: 'SLOT_BG_BLACK',
          width: 80,
          height: 100,
          fill: 'black',
          listening: false,
        });
        group.add(bgRect);
        bgRect.moveToBottom();
      }
    }

    const icon = new Konva.Image({
      id: SHAPE_ID.SLOT_OCCUPIED_ICON,
      image: CAR_IMAGE_ELEMENT,
      width: 100,
      height: 150,
      x: -10,
      y: -35,
      listening: false,
      perfectDrawEnabled: false,
    });
    group.add(icon);

    text.position({ x: icon.x() + icon.width() / 2, y: icon.y() + 120 });
  };

  const parkingSlotGroupInteractEvent = (group: Konva.Group) => {
    const icon = group.findOne('Image');
    if (icon) {
      return;
    }
    updatePosition(group);
  };

  const disableDraggableEvent = () => {
    layer.value?.find('Group, Rect, Line, Text').forEach((node: Konva.Node) => {
      node.draggable(false);
    });
  };

  const resetHighlightSlots = (): void => {
    const currentLayer = layer.value;
    if (!currentLayer) return;

    const shapes = currentLayer.find('Line, Rect');

    shapes.forEach((n) => {
      if (n instanceof Konva.Shape) {
        n.stroke('white');
        n.strokeWidth(3);
        n.shadowBlur(0);
        n.shadowColor('transparent');
      }
    });
    throttledBatchDraw();
  };

  const resetParkingSlotsStatus = (): void => {
    const currentLayer = layer.value;
    if (!currentLayer) return;

    const groups = (currentLayer.find('Group') as Konva.Group[]) || [];

    groups.forEach((group) => {
      const id = group.attrs.id;
      if (![SHAPE_ID.PARKING_SLOT_GROUP_RECT, SHAPE_ID.PARKING_SLOT_GROUP].includes(id)) return;

      const occupiedIcon = group.findOne(`#${SHAPE_ID.SLOT_OCCUPIED_ICON}`);
      if (occupiedIcon) occupiedIcon.destroy();

      const bgBlack = group.findOne('#SLOT_BG_BLACK');
      if (bgBlack) bgBlack.destroy();

      const textNode = group.findOne('Text') as Konva.Text | null;

      const mainShape = group
          .getChildren()
          .find(
              (node) => node.id() === SHAPE_ID.PARKING_SLOT || node.id() === SHAPE_ID.PARKING_SLOT_RECT,
          ) as Konva.Shape;

      if (id === SHAPE_ID.PARKING_SLOT_GROUP_RECT && mainShape) {
        mainShape.fill('transparent');
      }

      if (textNode && mainShape) {
        const centerX = mainShape.width() / 2;
        const centerY = mainShape.height() / 2;

        textNode.setAttrs({
          x: centerX,
          y: centerY,
          offsetX: textNode.width() / 2,
          offsetY: textNode.height() / 2,
        });
      }
    });

    throttledBatchDraw();
  };

  const updateParkingSlotStatus = async (parkingLotId: number) => {
    const slots = await ParkingLotApi.getSlots(parkingLotId);
    if (!slots) return;

    const mapSlotsStatus = new Map(slots.map((item: any) => [item.slotCode, item.status]));
    const groups = (layer.value?.find('Group') as Konva.Group[]) || [];

    let hasChanges = false;

    groups.forEach((group) => {
      const id = group.attrs.id;
      if (![SHAPE_ID.PARKING_SLOT_GROUP_RECT, SHAPE_ID.PARKING_SLOT_GROUP].includes(id)) return;

      const textNode = group.findOne('Text') as Konva.Text | null;
      if (!textNode) return;

      const slotCode = textNode.text();
      const status = mapSlotsStatus.get(slotCode);
      const hasIcon = !!group.findOne(`#${SHAPE_ID.SLOT_OCCUPIED_ICON}`);

      if (status === PARKING_SLOT_STATUS.OCCUPIED && !hasIcon) {
        addOccupiedIcon(group, textNode);
        hasChanges = true;
      } else if (status === PARKING_SLOT_STATUS.FREE && hasIcon) {
        removeOccupiedIcon(group, textNode);
        hasChanges = true;
      }
    });

    if (hasChanges) {
      throttledBatchDraw();
    }
  };

  const removeOccupiedIcon = (group: Konva.Group, text: Konva.Text) => {
    const icon = group.findOne(`#${SHAPE_ID.SLOT_OCCUPIED_ICON}`);
    if (icon) icon.destroy();

    const bgBlack = group.findOne('#SLOT_BG_BLACK');
    if (bgBlack) bgBlack.destroy();

    const mainShape = group
        .getChildren()
        .find(
            (n) => n.id() === SHAPE_ID.PARKING_SLOT || n.id() === SHAPE_ID.PARKING_SLOT_RECT,
        ) as Konva.Shape;

    if (mainShape) {
      if (group.id() === SHAPE_ID.PARKING_SLOT_GROUP_RECT) {
        mainShape.fill('transparent');
      }
      text.setAttrs({
        x: mainShape.width() / 2,
        y: mainShape.height() / 2,
        offsetX: text.width() / 2,
        offsetY: text.height() / 2,
      });
    }
  };

  return {
    stage,
    containerRef,
    rotateIconPos,
    deleteIconPos,
    currentElement,
    currentAction,
    drawEvent,
    currentClickPosition,
    parkingSlotInfoPos,
    currentParkingSlot,
    setAction,
    initStage,
    isShowRotateButton,
    isShowDeleteButton,
    isShowParkingSlotInfo,
    rotateShape,
    deleteShape,
    addBoundary,
    addUBoundary,
    addSeparator,
    addParkingSlot,
    addCheckinGate,
    addCheckoutGate,
    addRectangleParkingSlot,
    highlightSlotByCode,
    zoomIn,
    zoomOut,
    fitToScreen,
    getAllSlotCodes,
    setParkingSlotStatus: updateParkingSlotStatus,
    attachMoveStageEvent,
    attachStageZoomEvent,
    disableDraggableEvent,
    resetHighlightSlots,
    resetParkingSlotsStatus,
    throttledBatchDraw,
  };
}