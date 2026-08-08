<template>
  <v-card elevation="2" class="rounded-lg h-100">
    <v-card-title class="font-weight-bold pa-4 bg-grey-lighten-5">Danh sách bãi đỗ</v-card-title>

    <v-divider></v-divider>

    <v-table class="parking-table">
      <thead>
        <tr>
          <th id="" class="text-left font-weight-bold align-middle">Tên bãi</th>
          <th id="" class="text-left font-weight-bold align-middle">Địa điểm</th>
          <th id="" class="text-left font-weight-bold align-middle">Sức chứa</th>
          <th id="" class="text-left font-weight-bold align-middle">Chỗ trống</th>
          <th id="" class="text-left font-weight-bold align-middle">Trạng thái</th>
          <th id="" class="text-left font-weight-bold align-middle" />
        </tr>
      </thead>
      <tbody>
        <tr v-for="lot in parkingLots" :key="lot.id" class="hover-row align-middle">
          <td class="font-weight-medium">{{ lot.name }}</td>
          <td class="text-body-2 text-grey-darken-1">{{ lot?.address }}</td>
          <td>{{ lot.capacity }}</td>
          <td class="font-weight-bold">{{ lot.available }}</td>
          <td>
            <div class="d-flex align-center">
              <v-icon size="10" :color="lot.statusColor" class="mr-2">mdi-circle</v-icon>
              <span :class="`text-${lot.statusColor}`" class="text-caption font-weight-bold">
                {{ lot.statusConvert }}
              </span>
            </div>
          </td>
          <td class="text-center">
            <div class="d-flex justify-center ga-2">
              <v-btn
                v-if="lot.status === PARKING_LOT_STATUS.ACTIVE"
                variant="outlined"
                color="primary"
                size="small"
                class="text-capitalize"
                @click="navigateToParkingLotMap(lot.id)"
              >
                <v-icon>mdi-image-edit-outline</v-icon>
              </v-btn>
              <v-btn
                v-if="lot.status === PARKING_LOT_STATUS.ACTIVE"
                variant="outlined"
                color="primary"
                size="small"
                class="text-capitalize"
                @click="navigateToViewSlotStatusPage(lot.id)"
              >
                <v-icon>mdi-map-legend</v-icon>
              </v-btn>
            </div>
          </td>
        </tr>
      </tbody>
    </v-table>
    <v-divider></v-divider>
    <div class="d-flex justify-center pa-4">
      <v-pagination
        v-model="page"
        :length="totalPages"
        :total-visible="5"
        density="compact"
        active-color="primary"
        @update:model-value="getOwnerParkingLots(page, pageSize)"
      ></v-pagination>
    </div>
  </v-card>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import ParkingLotApi from '@/api/parking-lot-api.ts';
  import pages from '@/router/pages.ts';
  import { PARKING_LOT_STATUS } from '@/utils/constants.ts';
  import { useRouter } from 'vue-router';

  const parkingLots = ref([]);
  const router = useRouter();

  const page = ref(1);
  const totalPages = ref(0);
  const pageSize = ref(5);
  const getOwnerParkingLots = async (page: number, size: number) => {
    const { content, totalPages: total } = await ParkingLotApi.getOwnerParkingLots(page, size);
    parkingLots.value = content.map((item: any) => ({
      ...item,
      statusConvert: getStatus(item.status),
      statusColor: getStatusColor(item.status),
    }));
    totalPages.value = total;
  };

  const navigateToParkingLotMap = (parkingLotId: number) => {
    router.push({
      name: pages.parkingGraphEditorAdmin.name,
      params: { id: parkingLotId },
    });
  };

  const navigateToViewSlotStatusPage = (parkingLotId: number) => {
    router.push({
      name: pages.parkingGraphEditor.name,
      params: { id: parkingLotId },
      query: { canViewSlotStatus: 'true' },
    });
  };

  const getStatus = (status: string) => {
    switch (status) {
      case PARKING_LOT_STATUS.ACTIVE:
        return 'Hoạt động';
      case PARKING_LOT_STATUS.INACTIVE:
        return 'Dừng hoạt động';
      case PARKING_LOT_STATUS.PENDING_VERIFICATION:
        return 'Chờ xác thực';
    }
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case PARKING_LOT_STATUS.ACTIVE:
        return 'success';
      case PARKING_LOT_STATUS.INACTIVE:
        return 'error';
      case PARKING_LOT_STATUS.PENDING_VERIFICATION:
        return 'warning';
    }
  };
  onMounted(() => {
    getOwnerParkingLots(page.value, pageSize.value);
  });
</script>

<style scoped lang="scss">
  .parking-table {
    :deep(th) {
      font-size: 0.85rem;
      color: #424242 !important;
      text-transform: uppercase;
    }

    :deep(td) {
      height: 60px !important;
    }

    tr.hover-row:hover {
      background-color: #fafafa;
    }
  }

  .chart-bar {
    transition: height 0.6s ease-out;
    cursor: pointer;

    &:hover {
      opacity: 0.8;
    }
  }

  .align-middle,
  td {
    vertical-align: middle !important;
  }
</style>