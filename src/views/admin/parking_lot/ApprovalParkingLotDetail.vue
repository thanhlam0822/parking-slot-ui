<template>
  <v-container fluid>
    <v-row>
      <v-col cols="12" md="7" lg="8">
        <v-card elevation="2" class="rounded-lg mb-4 overflow-hidden">
          <div id="map" style="height: 380px; width: 100%; z-index: 1"></div>
        </v-card>

        <v-card elevation="2" class="rounded-lg pa-4">
          <div class="text-subtitle-2 font-weight-bold mb-3 text-grey-darken-2">
            Hình ảnh thực tế bãi đỗ
          </div>
          <v-row dense>
            <v-col v-for="(img, i) in lot.images" :key="i" cols="6" sm="4" md="2">
              <v-img
                :src="img"
                height="90"
                cover
                class="rounded bg-grey-lighten-2 cursor-pointer hover-img"
              />
            </v-col>
          </v-row>
        </v-card>
      </v-col>

      <v-col cols="12" md="5" lg="4">
        <v-card elevation="2" class="rounded-lg pa-4 mb-3">
          <div class="d-flex align-center font-weight-bold text-subtitle-2 mb-3 border-b pb-2">
            <v-icon size="18" class="mr-2" color="grey-darken-2">mdi-information-outline</v-icon>
            Thông tin chung
          </div>
          <div class="info-row">
            <span class="label">ID:</span>
            <span class="value">#{{ lot.id }}</span>
          </div>
          <div class="info-row">
            <span class="label">Tên bãi:</span>
            <span class="value font-weight-bold">{{ lot.name }}</span>
          </div>
          <div class="info-row">
            <span class="label">Trạng thái:</span>
            <v-chip
              :color="getStatusColor(lot.status)"
              size="x-small"
              label
              class="font-weight-bold"
            >
              {{ lot.status }}
            </v-chip>
          </div>
          <div class="info-row">
            <span class="label">Chủ bãi:</span>
            <span class="value">{{ lot.ownerName }}</span>
          </div>
        </v-card>

        <!-- Box 2: Công suất & Giá -->
        <v-card elevation="2" class="rounded-lg pa-4 mb-3">
          <div class="d-flex align-center font-weight-bold text-subtitle-2 mb-3 border-b pb-2">
            <v-icon size="18" class="mr-2" color="grey-darken-2">mdi-cash-multiple</v-icon>
            Công suất & Giá
          </div>
          <div class="info-row">
            <span class="label">Sức chứa:</span>
            <span class="value">{{ lot.capacity }} chỗ</span>
          </div>
          <div class="info-row">
            <span class="label">Chỗ trống:</span>
            <span class="value">
              {{ lot.availableSlots }} chỗ
              <span class="text-caption text-amber-darken-3 font-weight-medium ml-1">
                (Gần đầy)
              </span>
            </span>
          </div>
          <div class="info-row">
            <span class="label">Giá mặc định:</span>
            <span class="value text-primary font-weight-bold">
              {{ formatCurrency(lot.priceDefault) }} VNĐ / giờ
            </span>
          </div>
        </v-card>

        <!-- Box 3: Vị trí chi tiết & Thời gian -->
        <v-card elevation="2" class="rounded-lg pa-4 mb-3">
          <div class="d-flex align-center font-weight-bold text-subtitle-2 mb-3 border-b pb-2">
            <v-icon size="18" class="mr-2" color="grey-darken-2">mdi-map-marker-outline</v-icon>
            Vị trí chi tiết & Thời gian
          </div>
          <div class="info-row align-start">
            <span class="label">Địa chỉ chi tiết:</span>
            <span class="value text-right" style="max-width: 60%">{{ lot.address }}</span>
          </div>
          <div class="info-row">
            <span class="label">Ngày tạo:</span>
            <span class="value">{{ lot.createdAt }}</span>
          </div>
          <div class="info-row">
            <span class="label">Cập nhật:</span>
            <span class="value">{{ lot.updatedAt }}</span>
          </div>
        </v-card>

        <!-- Box 4: Hành động Phê duyệt -->
        <v-card elevation="2" class="rounded-lg pa-4">
          <div class="font-weight-bold text-subtitle-2 mb-3 border-b pb-2 text-uppercase">
            Hành động phê duyệt
          </div>

          <template v-if="lot.status === 'PENDING_VERIFICATION'">
            <div class="d-flex ga-2">
              <v-btn
                color="success"
                block
                class="flex-grow-1 font-weight-bold text-none"
                prepend-icon="mdi-check"
                @click="approveLot"
              >
                PHÊ DUYỆT BÃI ĐỖ
              </v-btn>
              <v-btn
                color="error"
                block
                class="flex-grow-1 font-weight-bold text-none"
                prepend-icon="mdi-close"
                @click="rejectDialog = true"
              >
                TỪ CHỐI BÃI ĐỖ
              </v-btn>
            </div>
          </template>

          <template v-else-if="lot.status === 'ACTIVE'">
            <v-alert
              type="success"
              variant="tonal"
              density="compact"
              class="mb-3 text-caption"
              text="Bãi đỗ này đã được phê duyệt và đang hoạt động."
            />
            <v-btn
              color="warning"
              block
              variant="outlined"
              prepend-icon="mdi-lock"
              size="small"
              @click="suspendLot"
            >
              Tạm khoá bãi đỗ này
            </v-btn>
          </template>

          <template v-else-if="lot.status === 'REJECTED'">
            <v-alert
              type="error"
              variant="tonal"
              density="compact"
              class="text-caption"
              text="Yêu cầu bãi đỗ này đã bị từ chối."
            />
          </template>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="rejectDialog" max-width="480">
      <v-card class="rounded-lg pa-4">
        <v-card-title class="font-weight-bold px-0 text-subtitle-1">
          Lý do từ chối phê duyệt
        </v-card-title>
        <v-card-text class="px-0 py-2">
          <v-textarea
            v-model="rejectReason"
            label="Nhập lý do cụ thể *"
            rows="3"
            variant="outlined"
            density="compact"
            placeholder="Ví dụ: Hình ảnh mờ, Tọa độ bản đồ bị sai vị trí..."
          />
        </v-card-text>
        <v-card-actions class="px-0">
          <v-spacer />
          <v-btn variant="text" @click="rejectDialog = false">Hủy</v-btn>
          <v-btn color="error" :disabled="!rejectReason.trim()" @click="confirmReject">
            Xác nhận Từ chối
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import { useRoute } from 'vue-router';
  import L from 'leaflet';
  import 'leaflet/dist/leaflet.css';
  import { formatCurrency } from '@/utils/formatter.ts';
  import { useToastStore } from '@/store/toast.js';
  import ParkingLotApi from '@/api/parking-lot-api.ts';

  const toast = useToastStore();
  const route = useRoute();
  const rejectDialog = ref(false);
  const rejectReason = ref('');
  let map: L.Map | null = null;

  const lot = ref({
    id: 101,
    name: 'Bãi đỗ Sông Hồng',
    ownerName: 'Owner #505',
    status: 'PENDING_VERIFICATION',
    capacity: 100,
    availableSlots: 8,
    priceDefault: 50000,
    address: '123 Đường Trần Hưng Đạo, Hoàn Kiếm, Hà Nội',
    createdAt: '15/10/2023',
    updatedAt: '16/10/2023',
    lat: 21.02851,
    lng: 105.8542,
    images: [
      'https://picsum.photos/300/200?random=1',
      'https://picsum.photos/300/200?random=2',
      'https://picsum.photos/300/200?random=3',
      'https://picsum.photos/300/200?random=4',
      'https://picsum.photos/300/200?random=5',
      'https://picsum.photos/300/200?random=6',
    ],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'success';
      case 'PENDING_VERIFICATION':
        return 'warning';
      case 'REJECTED':
        return 'error';
      default:
        return 'grey';
    }
  };

  const initMap = () => {
    if (!lot.value.lat || !lot.value.lng) return;

    map = L.map('map', { zoomControl: false }).setView([lot.value.lat, lot.value.lng], 16);
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const customIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
    });

    const marker = L.marker([lot.value.lat, lot.value.lng], { icon: customIcon }).addTo(map);
    marker
      .bindPopup(
        `
      <div style="font-size: 13px;">
        <b>Tọa độ:</b><br/>
        Lat: ${lot.value.lat}<br/>
        Long: ${lot.value.lng}
      </div>
    `,
      )
      .openPopup();
  };

  const approveLot = () => {
    lot.value.status = 'ACTIVE';
  };

  const confirmReject = () => {
    lot.value.status = 'REJECTED';
    rejectDialog.value = false;
  };

  const suspendLot = () => {
    lot.value.status = 'SUSPENDED';
  };

  const getApprovalParkingLotDetail = async (parkingLotId: number) => {
    if (!parkingLotId) return;
    try {
      const response = await ParkingLotApi.getApprovalParkingLotDetail(parkingLotId);
      lot.value = {
        id: response.parkingLotId,
        name: response.parkingLotName,
        ownerName: response.ownerName,
        status: response.parkingLotName,
        capacity: response.capacity,
        availableSlots: response.availableSlots,
        priceDefault: response.priceDefault,
        address: response.address,
        createdAt: response.createdAt,
        updatedAt: response.updatedAt,
        lat: response.lat,
        lng: response.lng,
        images: response.images,
      };
    } catch (e) {
      toast.triggerToast(e, 'error');
    }
  };

  onMounted(async () => {
    await getApprovalParkingLotDetail(route.params.id);
    setTimeout(() => {
      initMap();
    }, 100);
  });
</script>

<style scoped lang="scss">
  .info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    font-size: 13px;

    .label {
      color: #666;
    }

    .value {
      color: #2c3e50;
    }
  }

  .hover-img {
    transition: opacity 0.2s;

    &:hover {
      opacity: 0.85;
    }
  }

  :deep(.leaflet-control-zoom) {
    border: none !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15) !important;
    border-radius: 8px !important;
    overflow: hidden;

    a {
      background-color: #ffffff !important;
      color: #333333 !important;
      border-bottom: 1px solid #f0f0f0 !important;
      width: 32px !important;
      height: 32px !important;
      line-height: 32px !important;
      font-size: 16px !important;

      &:hover {
        background-color: #f5f5f5 !important;
        color: #1976d2 !important;
      }
    }
  }
</style>