<template>
  <v-container fluid class="pa-6">
    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="3" v-for="(stat, idx) in stats" :key="idx">
        <v-card
          elevation="2"
          class="rounded-lg pa-4 border-start-lg"
          :style="{ borderBottom: `4px solid ${stat.color} !important` }"
        >
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-grey-darken-1 font-weight-bold">{{ stat.title }}</div>
              <div class="text-h5 font-weight-black mt-1">{{ stat.value }}</div>
            </div>
            <v-avatar :color="stat.bgColor" rounded size="48">
              <v-icon :color="stat.darkColor">{{ stat.icon }}</v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card elevation="2" class="rounded-lg">
      <v-card-title class="pa-4 bg-grey-lighten-5 d-flex align-center justify-space-between">
        <span class="text-subtitle-1 font-weight-bold">Danh sách yêu cầu phê duyệt</span>
        <div class="d-flex ga-2" style="width: 350px">
          <v-text-field
            v-model="search"
            density="compact"
            variant="outlined"
            placeholder="Tìm bãi đỗ, chủ bãi..."
            hide-details
            prepend-inner-icon="mdi-magnify"
            class="bg-white"
            @keyup.enter="getParkingLotsByVerificationStatus(0, pageSize, statusFilter, search)"
          />
          <v-select
            v-model="statusFilter"
            :items="statusOptions"
            density="compact"
            variant="outlined"
            hide-details
            style="width: 160px"
            class="bg-white"
            @update:model-value="
              getParkingLotsByVerificationStatus(0, pageSize, statusFilter, search)
            "
          />
        </div>
      </v-card-title>
      <v-divider />

      <v-data-table-server
        height="300px"
        fixed-header
        :headers="headers"
        :items="parkingLotVerifications"
        :items-length="totalElements"
        :items-per-page="pageSize"
        :items-per-page-options="[10, 15, 20, 25]"
        :loading="loading"
        density="compact"
        hover
        class="parking-table elevation-0"
        @update:options="handleOptionsUpdate"
      >
        <template #item.status="{ item }">
          <v-chip
            :color="getStatusColor(item.status)"
            size="x-small"
            label
            class="font-weight-bold px-2"
          >
            {{ getStatusText(item.status) }}
          </v-chip>
        </template>

        <template #item.actions="{ item }">
          <v-btn
            size="x-small"
            color="primary"
            variant="flat"
            class="text-none px-3"
            @click="goToDetail(item.parkingLotId)"
          >
            Xem chi tiết
          </v-btn>
        </template>
      </v-data-table-server>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import pages from '@/router/pages.ts';
  import ParkingLotApi from '@/api/parking-lot-api.ts';
  import { useToastStore } from '@/store/toast.js';

  const router = useRouter();
  const toastStore = useToastStore();
  const search = ref('');
  const statusFilter = ref('');
  const loading = ref(false);
  const parkingLotVerifications = ref([]);
  const currentPage = ref(1);
  const pageSize = ref(10);
  const totalElements = ref(0);
  const headers = [
    { title: 'TÊN BÃI', key: 'parkingLotName' },
    { title: 'ĐỊA ĐIỂM', key: 'parkingLotAddress' },
    { title: 'CHỦ BÃI', key: 'ownerName' },
    { title: 'NGÀY GỬI', key: 'createdDate' },
    { title: 'TRẠNG THÁI', key: 'status', sortable: false },
    { title: '', key: 'actions', sortable: false, align: 'center' as const },
  ];

  const stats = ref();

  const statusOptions = [
    { title: 'Chờ phê duyệt', value: 'PENDING' },
    { title: 'Đã phê duyệt', value: 'APPROVED' },
    { title: 'Đã từ chối', value: 'REJECTED' },
    { title: 'Tất cả', value: '' },
  ];

  const getStatusColor = (s: string) =>
    ({
      PENDING: 'warning',
      APPROVED: 'success',
      REJECTED: 'error',
    })[s] || 'grey';
  const getStatusText = (s: string) =>
    ({
      PENDING: 'Chờ phê duyệt',
      APPROVED: 'Đã phê duyệt',
      REJECTED: 'Đã từ chối',
    })[s] || s;

  const goToDetail = (id: number) => {
    router.push({
      name: pages.approvalParkingLotDetail.name,
      params: { id: id },
    });
  };

  const handleOptionsUpdate = (options: { page: number; itemsPerPage: number; sortBy: any[] }) => {
    currentPage.value = options.page;
    pageSize.value = options.itemsPerPage;
    getParkingLotsByVerificationStatus(
      currentPage.value - 1,
      pageSize.value,
      statusFilter.value,
      search.value,
    );
  };

  const getParkingLotsByVerificationStatus = async (
    page: number,
    size: number,
    status: string,
    keyword: string,
  ) => {
    try {
      loading.value = true;
      const { content, totalElements: total } =
        await ParkingLotApi.getParkingLotsByVerificationStatus(page, size, status, keyword);
      parkingLotVerifications.value = content;
      totalElements.value = total;
    } catch (error) {
      toastStore.triggerToast(error, 'error');
    } finally {
      loading.value = false;
    }
  };

  const getVerificationStats = async () => {
    try {
      const response = await ParkingLotApi.getVerificationStats();

      stats.value = [
        {
          title: 'YÊU CẦU ĐANG CHỜ',
          value: response.waitingRequest,
          icon: 'mdi-clock-outline',
          color: '#1E88E5',
          bgColor: 'blue-lighten-5',
          darkColor: 'blue-darken-2',
        },
        {
          title: 'YÊU CẦU MỚI (HÔM NAY)',
          value: response.newRequestToday,
          icon: 'mdi-file-document-outline',
          color: '#00ACC1',
          bgColor: 'cyan-lighten-5',
          darkColor: 'cyan-darken-2',
        },
        {
          title: 'ĐÃ PHÊ DUYỆT (HÔM NAY)',
          value: response.verifiedRequestToday,
          icon: 'mdi-check-circle-outline',
          color: '#43A047',
          bgColor: 'green-lighten-5',
          darkColor: 'green-darken-2',
        },
        {
          title: 'ĐÃ TỪ CHỐI (HÔM NAY)',
          value: response.rejectedRequestToday,
          icon: 'mdi-close-circle-outline',
          color: '#E53935',
          bgColor: 'red-lighten-5',
          darkColor: 'red-darken-2',
        },
      ];
    } catch (error) {
      toastStore.triggerToast(error, 'error');
    }
  };

  onMounted(getVerificationStats);
</script>
<style scoped lang="scss">
  :deep(.parking-table .v-data-table__tr td) {
    height: 42px !important;
    font-size: 13px !important;
    color: #2c3e50 !important;
    border-bottom: 1px solid #f0f0f0 !important;
    vertical-align: middle !important;
  }

  :deep(.v-data-table th) {
    background-color: #f5f5f5 !important;
    vertical-align: middle;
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