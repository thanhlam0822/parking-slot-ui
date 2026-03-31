<template>
  <v-container fluid class="h-100">
    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="3" v-for="(stat, index) in stats" :key="index">
        <v-card elevation="2" class="rounded-lg h-100 position-relative overflow-hidden">
          <div
            class="position-absolute bottom-0 w-100"
            :style="{ height: '4px', backgroundColor: stat.color }"
          ></div>

          <div class="d-flex pa-4">
            <v-avatar rounded size="56" :color="stat.bgColor" class="mr-4">
              <v-icon :color="stat.darkColor" size="28">{{ stat.icon }}</v-icon>
            </v-avatar>

            <div class="d-flex flex-column justify-center">
              <span class="text-caption text-grey-darken-1 font-weight-bold text-uppercase mb-1">
                {{ stat.title }}
              </span>
              <span class="text-h5 font-weight-black text-grey-darken-3">
                {{ stat.value }}
              </span>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="8">
        <v-card elevation="2" class="rounded-lg h-100">
          <v-card-title class="font-weight-bold pa-4 bg-grey-lighten-5">
            Danh sách bãi đỗ
          </v-card-title>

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
                      {{ lot.status }}
                    </span>
                  </div>
                </td>
                <td class="text-center">
                  <div class="d-flex justify-center ga-2">
                    <v-btn
                      variant="outlined"
                      color="primary"
                      size="small"
                      class="text-capitalize"
                      @click="navigateToParkingLotMap(lot.id)"
                    >
                      <v-icon>mdi-image-edit-outline</v-icon>
                    </v-btn>
                    <v-btn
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
      </v-col>

      <v-col cols="12" md="4">
        <v-card elevation="2" class="rounded-lg h-100 d-flex flex-column">
          <v-card-title class="font-weight-bold pa-4 bg-grey-lighten-5">
            Doanh thu tuần này
          </v-card-title>

          <v-divider></v-divider>

          <v-card-text class="flex-grow-1 d-flex align-center justify-center pt-8">
            <column-chart :chart-data="revenueData" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import ParkingLotApi from '@/api/parking-lot-api.ts';
  import { convertDayToVi, formatCurrency } from '@/utils/formatter.ts';
  import ColumnChart from '@/components/ColumnChart.vue';
  import { PARKING_LOT_STATUS } from '@/utils/constants.ts';
  import { useRouter } from 'vue-router';
  import pages from '@/router/pages.ts';

  const router = useRouter();

  const page = ref(1);
  const totalPages = ref(0);
  const pageSize = ref(5);

  const stats = ref([
    {
      title: 'Tổng số bãi đỗ',
      value: '0',
      icon: 'mdi-domain',
      color: '#1E88E5',
      darkColor: 'blue-darken-2',
      bgColor: 'blue-lighten-5',
    },
    {
      title: 'Tổng vị trí trống',
      value: '0 / 0',
      icon: 'mdi-car',
      color: '#43A047',
      darkColor: 'green-darken-2',
      bgColor: 'green-lighten-5',
    },
    {
      title: 'Doanh thu hôm nay',
      value: '0 VNĐ',
      icon: 'mdi-cash',
      color: '#8E24AA',
      darkColor: 'purple-darken-2',
      bgColor: 'purple-lighten-5',
    },
    {
      title: 'Lưu lượng hôm nay',
      value: '0 Ra/Vào',
      icon: 'mdi-swap-vertical',
      color: '#FB8C00',
      darkColor: 'orange-darken-2',
      bgColor: 'orange-lighten-5',
    },
  ]);

  const parkingLots = ref([]);
  const revenueData = ref([]);
  const getParkingLotStats = async () => {
    const data = await ParkingLotApi.getParkingLotStats();
    stats.value[0].value = data.totalParkingLots;
    stats.value[1].value = data.totalFreeSlots + ' / ' + data.totalParkingSlots;
    stats.value[2].value = formatCurrency(data.totalRevenue) + ' VNĐ';
    stats.value[3].value = data.totalTraffic;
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

  const getOwnerParkingLots = async (page: number, size: number) => {
    const { content, totalPages: total } = await ParkingLotApi.getOwnerParkingLots(page, size);
    parkingLots.value = content.map((item: any) => ({
      ...item,
      status: getStatus(item.status),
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

  const getWeeklyRevenueForOwner = async () => {
    const data = await ParkingLotApi.getWeeklyRevenueForOwner();
    revenueData.value = data.map((item: any) => {
      return {
        label: convertDayToVi(item.dayOfWeek),
        value: item.amount,
      };
    });
    console.log(revenueData.value);
  };

  const navigateToViewSlotStatusPage = (parkingLotId: number) => {
    router.push({
      name: pages.parkingGraphEditor.name,
      params: { id: parkingLotId },
      query: { canViewSlotStatus: 'true' },
    });
  };

  onMounted(async () => {
    await Promise.all([
      getParkingLotStats(),
      getOwnerParkingLots(page.value, pageSize.value),
      getWeeklyRevenueForOwner(),
    ]);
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
