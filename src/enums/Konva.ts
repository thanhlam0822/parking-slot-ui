export const SHAPE_ID = {
    BACKGROUND: 'backgroundRect',
    BOUNDARY: 'boundary',
    U_BOUNDARY: 'u_boundary',
    SEPARATOR: 'separator',
    PARKING_SLOT: 'parking_slot',
    PARKING_SLOT_RECT: 'parking_slot_rect',
    PARKING_SLOT_GROUP_RECT: 'parking_slot_group_rect',
    PARKING_SLOT_GROUP: 'parking_slot_group',
    CHECK_IN_GATE: 'check_in_gate',
    CHECK_OUT_GATE: 'check_out_gate',
    SLOT_OCCUPIED_ICON: 'slot_occupied_icon'
} as const

export const KONVA_ACTION = {
    DRAW_BOUNDARY: 'draw_boundary',
    DRAW_U_BOUNDARY: 'draw_u_boundary',
    DRAW_SEPARATOR: 'draw_separator',
    DRAW_PARKING_SLOT_GROUP: 'draw_parking_slot_group',
    DRAW_PARKING_SLOT_GROUP_RECT: 'draw_parking_slot_group_rect',
    DRAW_CHECK_IN_GATE: 'draw_check_in_gate',
    DRAW_CHECK_OUT_GATE: 'draw_check_out_gate'
} as const

export const PARKING_SLOT_STATUS = {
    OCCUPIED: 'OCCUPIED',
    FREE: 'FREE'
}