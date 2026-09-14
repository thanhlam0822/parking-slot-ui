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
                @click="openPreview(img)"
                :src="getImageUrl(img)"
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
            <span class="value">#{{ lot.parkingLotId }}</span>
          </div>
          <div class="info-row">
            <span class="label">Tên bãi:</span>
            <span class="value font-weight-bold">{{ lot.name }}</span>
          </div>
          <div class="info-row">
            <span class="label">Trạng thái duyệt:</span>
            <v-chip
              :color="getStatusColor(lot.verifyStatus)"
              size="x-small"
              label
              class="font-weight-bold"
            >
              {{ getStatusText(lot.verifyStatus) }}
            </v-chip>
          </div>
          <div class="info-row">
            <span class="label">Chủ bãi:</span>
            <span class="value">{{ lot.ownerName }}</span>
          </div>
        </v-card>

        <v-card elevation="2" class="rounded-lg pa-4 mb-3">
          <div class="d-flex align-center font-weight-bold text-subtitle-2 mb-3 border-b pb-2">
            <v-icon size="18" class="mr-2" color="grey-darken-2">mdi-cash-multiple</v-icon>
            Sức chứa & giá
          </div>
          <div class="info-row">
            <span class="label">Sức chứa:</span>
            <span class="value">{{ lot.capacity }} chỗ</span>
          </div>
          <div class="info-row">
            <span class="label">Giá mặc định:</span>
            <span class="value text-primary font-weight-bold">
              {{ formatCurrency(lot.priceDefault) }} VNĐ / giờ
            </span>
          </div>
        </v-card>

        <v-card elevation="2" class="rounded-lg pa-4 mb-3">
          <div class="d-flex align-center font-weight-bold text-subtitle-2 mb-3 border-b pb-2">
            <v-icon size="18" class="mr-2" color="grey-darken-2">mdi-map-marker-outline</v-icon>
            Vị trí chi tiết & thời gian
          </div>
          <div class="info-row align-start">
            <span class="label">Địa chỉ chi tiết:</span>
            <span class="value text-right" style="max-width: 60%">{{ lot.address }}</span>
          </div>
          <div class="info-row">
            <span class="label">Ngày tạo:</span>
            <span class="value">{{ formatDateTime(lot.createdAt) }}</span>
          </div>
          <div class="info-row">
            <span class="label">Cập nhật:</span>
            <span class="value">{{ formatDateTime(lot.updatedAt) }}</span>
          </div>
        </v-card>

        <v-card elevation="2" class="rounded-lg pa-4">
          <div class="font-weight-bold text-subtitle-2 mb-3 border-b pb-2 text-uppercase">
            Phê duyệt & ghi chú
          </div>

          <v-textarea
            v-if="lot.verifyStatus === 'PENDING'"
            v-model="rejectReason"
            label="Lý do phê từ chối"
            rows="2"
            variant="outlined"
            density="compact"
            hide-details
            class="mb-3"
          />

          <template
            v-if="lot.parkingLotStatus === 'PENDING_VERIFICATION' || lot.verifyStatus === 'PENDING'"
          >
            <div class="d-flex ga-2">
              <v-btn
                color="success"
                class="flex-grow-1 action-btn"
                prepend-icon="mdi-check-circle"
                @click="approveLot"
              >
                PHÊ DUYỆT BÃI ĐỖ
              </v-btn>
              <v-btn
                color="error"
                class="flex-grow-1 action-btn"
                prepend-icon="mdi-close-circle"
                @click="rejectLot"
              >
                TỪ CHỐI BÃI ĐỖ
              </v-btn>
            </div>
          </template>

          <template v-else-if="lot.verifyStatus === 'APPROVED'">
            <v-alert
              type="success"
              variant="tonal"
              density="compact"
              class="mb-3 text-caption"
              text="Bãi đỗ này đã được phê duyệt và đang hoạt động."
            />
          </template>

          <template v-else-if="lot.verifyStatus === 'REJECTED'">
            <v-alert
              type="error"
              variant="tonal"
              density="compact"
              class="text-caption"
              text="Yêu cầu bãi đỗ này đã bị từ chối."
            />
            <div v-if="lot.verifyStatus === 'REJECTED' && rejectReason" class="reject-reason-box">
              <div class="reject-reason-title">Nguyên nhân từ chối:</div>
              <div class="reject-reason">
                {{ rejectReason }}
              </div>
            </div>
          </template>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="isDialogOpen" max-width="900px">
      <v-card class="bg-grey-darken-4">
        <v-card-text class="pa-2 text-right">
          <v-btn icon="mdi-close" variant="text" color="white" @click="isDialogOpen = false" />
          <v-img :src="getImageUrl(currentImage)" contain max-height="80vh"></v-img>
        </v-card-text>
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
  import { getImageUrl } from '@/utils/images.ts';

  const toast = useToastStore();
  const route = useRoute();
  const rejectReason = ref('');
  let map: L.Map | null = null;
  const isDialogOpen = ref(false);
  const currentImage = ref('');

  const lot = ref({
    parkingLotId: '',
    verificationId: '',
    name: '',
    ownerName: '',
    verifyStatus: '',
    parkingLotStatus: '',
    capacity: '',
    availableSlots: '',
    priceDefault: '',
    address: '',
    createdAt: '',
    updatedAt: '',
    lat: '',
    lng: '',
    images: [],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'success';
      case 'PENDING':
        return 'warning';
      case 'REJECTED':
        return 'error';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'Đã duyệt';
      case 'PENDING':
        return 'Chờ duyệt';
      case 'REJECTED':
        return 'Bị từ chối';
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

  const handleVerify = async ({ api, note = '', successMessage }) => {
    try {
      const payload = {
        parkingLotId: lot.value.parkingLotId,
        verificationId: lot.value.verificationId,
        note,
      };

      await api(payload);
      await getApprovalParkingLotDetail(lot.value.parkingLotId);
      toast.triggerToast(successMessage, 'success');
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || error?.message || 'Có lỗi xảy ra, vui lòng thử lại';
      toast.triggerToast(errorMessage, 'error');
    }
  };

  const approveLot = () =>
    handleVerify({
      api: ParkingLotApi.verifyParkingLot,
      successMessage: 'Đã phê duyệt bãi đỗ',
    });

  const rejectLot = async () => {
    if (!rejectReason.value) {
      toast.triggerToast('Lý do từ chối không được bỏ trống', 'error');
      return;
    }
    await handleVerify({
      api: ParkingLotApi.rejectParkingLot,
      note: rejectReason.value,
      successMessage: 'Đã từ chối phê duyệt bãi đỗ',
    });
  };

  const getApprovalParkingLotDetail = async (parkingLotId: number) => {
    if (!parkingLotId) return;
    try {
      const response = await ParkingLotApi.getApprovalParkingLotDetail(parkingLotId);
      lot.value = {
        parkingLotId: response.parkingLotId,
        name: response.parkingLotName,
        verificationId: response.verificationId,
        ownerName: response.ownerName,
        verifyStatus: response.verifyStatus,
        parkingLotStatus: response.parkingLotStatus,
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
      rejectReason.value = response.note;
    } catch (e) {
      toast.triggerToast(e, 'error');
    }
  };

  function openPreview(imgUrl: string) {
    currentImage.value = imgUrl;
    isDialogOpen.value = true;
  }

  function formatDateTime(utcString: string, timezone = 'Asia/Ho_Chi_Minh') {
    if (!utcString) return '';
    const d = new Date(utcString);
    if (isNaN(d.getTime())) return utcString;

    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(d);

    const get = (type) => parts.find((p) => p.type === type)?.value;

    const day = get('day');
    const month = get('month');
    const year = get('year');
    const hour = get('hour') === '24' ? '00' : get('hour');
    const minute = get('minute');
    const second = get('second');

    return `${day}/${month}/${year} ${hour}:${minute}:${second}`;
  }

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

  :deep(.v-btn) {
    text-transform: none;
    letter-spacing: 0;
  }

  .action-btn {
    height: 30px !important;
    font-size: 13px !important;
    font-weight: 700 !important;
    border-radius: 6px !important;
  }

  .reject-reason-box {
    margin-top: 10px;
    background-color: #f3dfe1;
    border-radius: 8px;
    padding: 14px 16px;
  }

  .reject-reason-title {
    color: #c62828;
    font-weight: 700;
    font-size: 14px;
    margin-bottom: 8px;
  }

  .reject-reason {
    margin: 0;
    padding-left: 18px;
    color: #5d1a1a;
  }
</style>