import Konva from "konva";
import {ref} from "vue";
import {KONVA_ACTION, SHAPE_ID} from "../../../../enums/Konva.ts";

export function useKonvaStage() {
    const containerRef = ref<HTMLDivElement | null>(null);
    const currentElement = ref<Konva.Node | null>(null);
    const drawEvent = ref<{ type: string } | null>(null);
    const currentClickPosition = ref();
    const rotateIconPos = ref({
        position: "absolute",
        left: "0px",
        top: "0px",
        cursor: "pointer",
        transition: "0.1s",
        zIndex: 1,
    });

    const deleteIconPos = ref({
        position: "absolute",
        left: "0px",
        top: "0px",
        cursor: "pointer",
        transition: "0.1s",
        zIndex: 1,
    });

    const stage = ref<Konva.Stage>();
    const layer = ref<Konva.Layer>();
    const transformer = ref<Konva.Transformer>();
    const currentAction = ref();

    const initStage = (savedJson?: string) => {
        const container = containerRef.value;
        if (!container) return;

        const width = container.clientWidth;
        const height = container.clientHeight;

        stage.value?.destroy();

        if (savedJson) {
            stage.value = Konva.Node.create(savedJson, container);
            layer.value = stage.value?.findOne('Layer');
            rebindEvents();
        } else {
            stage.value = new Konva.Stage({
                container,
                width,
                height,
            });
            layer.value = new Konva.Layer();
            stage.value.add(layer.value);
            addBackgroundRect(width, height);
        }
        transformer.value = new Konva.Transformer({
            rotateEnabled: false,
        });
        layer.value?.add(transformer.value);
        initStageEvent();
        layer.value?.batchDraw();
    };


    const initStageEvent = () => {
        stage.value?.on("click", (e) => {
            const clicked = e.target;
            const id = clicked.attrs.id;
            currentElement.value = clicked;
            currentClickPosition.value = stage.value?.getPointerPosition();

            if (id === SHAPE_ID.BACKGROUND || clicked === stage.value) {
                clearSelection();
            }

            if ([SHAPE_ID.BOUNDARY,
                SHAPE_ID.U_BOUNDARY,
                SHAPE_ID.SEPARATOR,
                SHAPE_ID.CHECK_IN_GATE,
                SHAPE_ID.CHECK_OUT_GATE].includes(id)) {
                toggleSelection(clicked);
            }

            if (id === SHAPE_ID.PARKING_SLOT || id === SHAPE_ID.PARKING_SLOT_RECT) {
                currentElement.value = clicked.parent;
            }

            drawKonvaObject();
        });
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
                drawEvent.value = {type: KONVA_ACTION.DRAW_PARKING_SLOT_GROUP};
                break;
            case KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT:
                drawEvent.value = {type: KONVA_ACTION.DRAW_PARKING_SLOT_GROUP_RECT};
                break;
            case KONVA_ACTION.DRAW_CHECK_IN_GATE:
                addCheckinGate(x, y);
                break;
            case KONVA_ACTION.DRAW_CHECK_OUT_GATE:
                addCheckoutGate(x, y);
                break;
        }
        setAction('');
    }

    const addBackgroundRect = (width: number, height: number) => {
        const background = new Konva.Rect({
            id: SHAPE_ID.BACKGROUND,
            x: 0,
            y: 0,
            width,
            height,
            fill: "#828689",
        });
        layer.value?.add(background);
    };

    const addBoundary = (x: number, y: number) => {
        const rect = createRect(SHAPE_ID.BOUNDARY, x, y, 100, 50, "white", true);
        addScaleFix(rect);
        setRotationCenter(rect);
        rect.on("click dragmove transform", () => updatePosition(rect));
    };

    const addSeparator = (x: number, y: number) => {
        const separator = createRect(SHAPE_ID.SEPARATOR, x, y, 100, 30, "white", true, "#9bbd5f");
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
            stroke: "white",
            strokeWidth: 3,
            draggable: true,
            closed: false,
        });

        layer.value?.add(uShape);
        setRotationCenter(uShape)

        uShape.on("click dragmove", () => updatePosition(uShape));
        uShape.on("transform", () => {
            const scaleX = uShape.scaleX();
            const scaleY = uShape.scaleY();

            const newPoints = uShape.points().map((val, i) =>
                i % 2 === 0 ? val * scaleX : val * scaleY
            );

            uShape.points(newPoints);
            uShape.scale({x: 1, y: 1});

            updatePosition(uShape);
        });
    };

    const createParkingSlotGroup = (
        id: string,
        shape: Konva.Shape,
        slotCode: string,
        x: number,
        y: number
    ) => {

        const box = shape.getClientRect();
        const centerX = box.width / 2;
        const centerY = box.height / 2;

        const text = new Konva.Text({
            text: slotCode,
            fontSize: 18,
            fill: "white",
            fontStyle: "bold",
            align: "center",
            verticalAlign: "middle",
            listening: false,
        });

        text.x(centerX);
        text.y(centerY);
        text.offsetX(text.width() / 2);
        text.offsetY(text.height() / 2);

        const group = new Konva.Group({
            id,
            x,
            y,
            draggable: true,
        });

        group.add(shape);
        group.add(text);
        layer.value?.add(group);

        const groupBox = group.getClientRect();
        group.offsetX(groupBox.width / 2);
        group.offsetY(groupBox.height / 2);
        group.x(group.x() + groupBox.width / 2);
        group.y(group.y() + groupBox.height / 2);

        group.on("click dragmove", () => updatePosition(group));

        return group;
    };

    const addParkingSlot = (slotCode: string, x: number, y: number) => {
        const points = [0, 0, 0, 100, 80, 100, 80, 0];

        const uShape = new Konva.Line({
            id: SHAPE_ID.PARKING_SLOT,
            points,
            stroke: "white",
            strokeWidth: 3,
            closed: false,
        });

        createParkingSlotGroup(SHAPE_ID.PARKING_SLOT_GROUP, uShape, slotCode, x, y);
    };

    const addRectangleParkingSlot = (slotCode: string, x: number, y: number) => {
        const rect = new Konva.Rect({
            id: SHAPE_ID.PARKING_SLOT_RECT,
            stroke: "white",
            strokeWidth: 3,
            width: 80,
            height: 100,
        });

        createParkingSlotGroup(
            SHAPE_ID.PARKING_SLOT_GROUP_RECT,
            rect,
            slotCode,
            x,
            y
        );
    };

    const addCheckinGate = (x: number, y: number) => {
        addGate(SHAPE_ID.CHECK_IN_GATE, 'IN', x, y);
    }

    const addCheckoutGate = (x: number, y: number) => {
        addGate(SHAPE_ID.CHECK_OUT_GATE, 'OUT', x, y);
    }

    const addGate = (id: string, text: string, x: number, y: number) => {
        const gate = new Konva.Text({
            id: id,
            x: x,
            y: y,
            text: text,
            fontSize: 30,
            fill: "white",
            fontStyle: "bold",
            align: "center",
            verticalAlign: "middle",
            draggable: true
        });
        layer.value?.add(gate);
        setRotationCenter(gate)
        gate.on("click dragmove transform", () => updatePosition(gate));
    }

    const createRect = (
        id: string,
        x: number,
        y: number,
        width: number,
        height: number,
        stroke: string,
        draggable = true,
        fill?: string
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
        node.on("transform", () => {
            const scaleX = node.scaleX();
            const scaleY = node.scaleY();

            node.width(node.width() * scaleX);
            node.height(node.height() * scaleY);
            node.scale({x: 1, y: 1});
        });
    };
    const getNodePositionInDOM = () => {
        if (!stage.value || !currentElement.value) return;
        const stageBox = stage.value?.container().getBoundingClientRect();
        const box = currentElement.value?.getClientRect({relativeTo: stage});
        return {
            centerX: stageBox.left + box.x + box.width / 2,
            topY: stageBox.top + box.y,
            bottomY: stageBox.top + box.y + box.height,
            leftX: stageBox.left + box.x,
            rightX: stageBox.left + box.x + box.width,
            width: box.width,
            height: box.height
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
        layer.value?.batchDraw();
    };

    const toggleSelection = (node: any) => {
        const isSelected = transformer.value?.nodes().includes(node);
        transformer.value?.nodes(isSelected ? [] : [node]);
        layer.value?.batchDraw();
    };

    const isShowRotateButton = () => {
        const id = currentElement.value?.attrs.id;
        return [SHAPE_ID.U_BOUNDARY,
            SHAPE_ID.SEPARATOR,
            SHAPE_ID.PARKING_SLOT_GROUP,
            SHAPE_ID.CHECK_IN_GATE,
            SHAPE_ID.CHECK_OUT_GATE,
            SHAPE_ID.PARKING_SLOT_GROUP_RECT].includes(id);
    };

    const isShowDeleteButton = () => {
        const id = currentElement.value?.attrs.id;
        return [SHAPE_ID.BOUNDARY,
            SHAPE_ID.U_BOUNDARY,
            SHAPE_ID.SEPARATOR,
            SHAPE_ID.PARKING_SLOT_GROUP,
            SHAPE_ID.PARKING_SLOT_GROUP_RECT,
            SHAPE_ID.CHECK_IN_GATE,
            SHAPE_ID.CHECK_OUT_GATE].includes(id);
    }

    const rotateShape = () => {
        const id = currentElement.value?.attrs.id;
        if (!currentElement.value) return;

        const newRotation = (currentElement.value.rotation() + 90) % 360;
        currentElement.value.rotation(newRotation);

        updateRotateIconPosition();

        if (id === SHAPE_ID.PARKING_SLOT_GROUP
            || id === SHAPE_ID.PARKING_SLOT_GROUP_RECT) {
            rotateParkingSlotName(currentElement.value as Konva.Group);
        }
    };

    const deleteShape = () => {
        if (!currentElement.value) return;
        currentElement.value?.destroy();
        currentElement.value = null;
        clearSelection();
    }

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
    const setAction = (action: string) => {
        currentAction.value = action;
    };
    const highlightSlotByCode = (slotCode: string): void => {
        const currentLayer = layer.value;
        if (!currentLayer) return;

        const textNode = currentLayer.findOne<Konva.Text>((node: Konva.Text) => {
            return node instanceof Konva.Text && node.text() === slotCode;
        });

        if (!textNode) {
            console.warn(`Không tìm thấy slot có mã: ${slotCode}`);
            return;
        }

        const ancestor = textNode.findAncestor('Group');
        if (!ancestor) return;

        const group = ancestor as Konva.Group;

        const shape = group.findOne<Konva.Shape>((n: Konva.Shape) => {
            return n instanceof Konva.Line || n instanceof Konva.Rect;
        });

        if (!shape) return;

        currentLayer.find('Line, Rect').forEach((n) => {
            if (n instanceof Konva.Shape) {
                n.stroke('white');
                n.strokeWidth(3);
            }
        });
        shape.stroke('yellow');
        shape.strokeWidth(5);
        shape.shadowColor('yellow');
        shape.shadowBlur(10);
        group.moveToTop();
        currentLayer.batchDraw();
    };

    const zoomIn = () => {
        const scaleBy = 1.1;
        const oldScale = stage.value?.scaleX();
        if (!oldScale) return;
        const newScale = oldScale * scaleBy;
        stage.value?.scale({x: newScale, y: newScale});
        stage.value?.batchDraw();
    };

    const zoomOut = () => {
        const scaleBy = 1.1;
        const oldScale = stage.value?.scaleX();
        if (!oldScale) return;
        const newScale = oldScale / scaleBy;
        stage.value?.scale({x: newScale, y: newScale});
        stage.value?.batchDraw();
    };

    const fitToScreen = () => {
        const container = containerRef.value!;
        const scaleX = container.clientWidth / stage.value?.width();
        const scaleY = container.clientHeight / stage.value?.height();
        const scale = Math.min(scaleX, scaleY);
        stage.value?.scale({x: scale, y: scale});
        stage.value?.position({x: 0, y: 0});
        stage.value?.batchDraw();
    };

    const rebindEvents = () => {
        if (!layer.value) return;

        layer.value.find('Rect, Line, Text, Group').forEach((node: Konva.Node) => {
            const id = node.attrs.id;

            switch (id) {
                case SHAPE_ID.BOUNDARY:
                case SHAPE_ID.SEPARATOR:
                    node.on("click dragmove transform", () => updatePosition(node));
                    break;

                case SHAPE_ID.U_BOUNDARY:
                    node.on("click dragmove", () => updatePosition(node));
                    node.on("transform", () => {
                        const line = node as Konva.Line;
                        const scaleX = line.scaleX();
                        const scaleY = line.scaleY();
                        const newPoints = line.points().map((val, i) =>
                            i % 2 === 0 ? val * scaleX : val * scaleY
                        );
                        line.points(newPoints);
                        line.scale({x: 1, y: 1});
                        updatePosition(line);
                    });
                    break;

                case SHAPE_ID.CHECK_IN_GATE:
                case SHAPE_ID.CHECK_OUT_GATE:
                    node.on("click dragmove transform", () => updatePosition(node));
                    break;

                case SHAPE_ID.PARKING_SLOT_GROUP:
                case SHAPE_ID.PARKING_SLOT_GROUP_RECT:
                    node.on("click dragmove", () => updatePosition(node));
                    break;
            }
        });
    };

    const getAllSlotCodes = (): string[] => {
        const codes: string[] = [];
        const groups: Konva.Group[] = layer.value?.find("Group") as Konva.Group[] || [];

        groups.forEach((group) => {
            if (
                [SHAPE_ID.PARKING_SLOT_GROUP, SHAPE_ID.PARKING_SLOT_GROUP_RECT].includes(group.attrs.id)
            ) {
                const textNode = group.findOne("Text") as Konva.Text | null;
                if (textNode && typeof textNode.text() === "string") {
                    codes.push(textNode.text());
                }
            }
        });

        return codes;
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
        setAction,
        initStage,
        isShowRotateButton,
        isShowDeleteButton,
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
        getAllSlotCodes
    };
}
