import Konva from "konva";
import {ref} from "vue";
import {SHAPE_ID} from "../../../../enums/Konva.ts";

export function useKonvaStage() {
    const containerRef = ref<HTMLDivElement | null>(null);
    const currentElement = ref<Konva.Node | null>(null);
    const iconStyle = ref({
        position: "absolute",
        left: "0px",
        top: "0px",
        cursor: "pointer",
        transition: "0.1s",
        zIndex: 10,
    });

    const stage = ref<Konva.Stage>();
    const layer = ref<Konva.Layer>();
    const transformer = ref<Konva.Transformer>();

    const initStage = () => {
        const container = containerRef.value;
        if (!container) return;

        const width = container.clientWidth;
        const height = container.clientHeight;

        stage.value?.destroy(); // cleanup old stage

        stage.value = new Konva.Stage({
            container,
            width,
            height,
        });

        layer.value = new Konva.Layer();
        stage.value.add(layer.value);

        addBackgroundRect(width, height);
        addBoundary();
        addUBoundary();
        addSeparator();
        addParkingSlot();
        initStageEvent();
        transformer.value = new Konva.Transformer({
            rotateEnabled: false,
        });
        layer.value.add(transformer.value);
        layer.value.batchDraw();
    };

    const initStageEvent = () => {
        stage.value?.on("click", (e) => {
            const clicked = e.target;
            const id = clicked.attrs.id;
            currentElement.value = clicked;

            if (id === SHAPE_ID.BACKGROUND || clicked === stage.value) {
                clearSelection();
                return;
            }

            if ([SHAPE_ID.BOUNDARY, SHAPE_ID.U_BOUNDARY, SHAPE_ID.SEPARATOR].includes(id)) {
                toggleSelection(clicked);
            }

            if (id === SHAPE_ID.PARKING_SLOT) {
                currentElement.value = clicked.parent;
            }
        });
    };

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

    const addBoundary = () => {
        const rect = createRect(SHAPE_ID.BOUNDARY, 20, 20, 100, 50, "white", true);
        addScaleFix(rect);
        setRotationCenter(rect);
    };

    const addSeparator = () => {
        const separator = createRect(SHAPE_ID.SEPARATOR, 0, 0, 100, 30, "white", true, "#9bbd5f");
        addScaleFix(separator);
        setRotationCenter(separator);
        const updatePosition = () => {
            currentElement.value = separator;
            updateRotateIconPosition();
        };
        separator.on("click", updatePosition);
        separator.on("dragmove", updatePosition);
    };

    const addUBoundary = () => {
        const points = [0, 0, 0, 100, 80, 100, 80, 0];
        const uShape = new Konva.Line({
            id: SHAPE_ID.U_BOUNDARY,
            x: 100,
            y: 100,
            points,
            stroke: "white",
            strokeWidth: 3,
            draggable: true,
            closed: false,
        });

        layer.value?.add(uShape);
        setRotationCenter(uShape)
        // Common handler
        const updatePosition = () => {
            currentElement.value = uShape;
            updateRotateIconPosition();
        };

        uShape.on("click", updatePosition);
        uShape.on("dragmove", updatePosition);
        uShape.on("transform", () => {
            const scaleX = uShape.scaleX();
            const scaleY = uShape.scaleY();

            const newPoints = uShape.points().map((val, i) =>
                i % 2 === 0 ? val * scaleX : val * scaleY
            );

            uShape.points(newPoints);
            uShape.scale({x: 1, y: 1});

            updatePosition();
        });
    };

    const addParkingSlot = () => {
        const points = [0, 0, 0, 100, 80, 100, 80, 0];

        const parkingSlotShape = new Konva.Line({
            id: SHAPE_ID.PARKING_SLOT,
            points,
            stroke: "white",
            strokeWidth: 3,
            closed: false,
        });

        const box = parkingSlotShape.getClientRect();

        const text = new Konva.Text({
            text: "A1",
            fontSize: 18,
            fill: "#9bbd5f",
            fontStyle: "bold",
            align: "center",
            verticalAlign: "middle",
            listening: false
        });

        text.x(box.x + box.width / 2 - text.width() / 2);
        text.y(box.y + box.height / 2 - text.height() / 2);

        const group = new Konva.Group({
            id: SHAPE_ID.PARKING_SLOT_GROUP,
            x: 100,
            y: 100,
            draggable: true,
        });

        group.add(parkingSlotShape);
        group.add(text);
        layer.value?.add(group);

        const groupBox = group.getClientRect();
        group.offsetX(groupBox.width / 2);
        group.offsetY(groupBox.height / 2);

        group.x(group.x() + groupBox.width / 2);
        group.y(group.y() + groupBox.height / 2);

        const updatePosition = () => {
            currentElement.value = group;
            updateRotateIconPosition();
        };
        group.on("click", () => {
            updatePosition();
        });
        group.on("dragmove", updatePosition);
    };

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

    const updateRotateIconPosition = () => {
        if (!stage.value || !currentElement.value) return;

        const node = currentElement.value;
        const stageBox = stage.value.container().getBoundingClientRect();
        const box = node.getClientRect({relativeTo: stage.value});

        const domX = stageBox.left + box.x + box.width / 2;
        const domY = stageBox.top + box.y;

        iconStyle.value.left = `${domX - 15}px`;
        iconStyle.value.top = `${domY - 30}px`;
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
        return [SHAPE_ID.U_BOUNDARY, SHAPE_ID.SEPARATOR, SHAPE_ID.PARKING_SLOT_GROUP].includes(id);
    };

    const rotateShape = () => {
        currentElement.value?.rotate(90);
        updateRotateIconPosition();
    };

    const setRotationCenter = (node: Konva.Node) => {
        const box = node.getClientRect();
        node.offsetX(box.width / 2);
        node.offsetY(box.height / 2);
        node.x(node.x() + box.width / 2);
        node.y(node.y() + box.height / 2);
    };
    return {
        containerRef,
        iconStyle,
        currentElement,
        initStage,
        isShowRotateButton,
        rotateShape,
    };
}
