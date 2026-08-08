<template>
  <v-container fluid class="pa-6" style="height: calc(100vh - 64px)">
    <v-row class="mb-2">
      <v-col cols="12" sm="6" md="3" v-for="(stat, index) in stats" :key="index">
        <v-card elevation="2" class="rounded-lg position-relative overflow-hidden">
          <div
            class="position-absolute bottom-0 w-100"
            :style="{ height: '4px', backgroundColor: stat.color }"
          ></div>

          <div class="d-flex pa-3">
            <v-avatar rounded size="48" :color="stat.bgColor" class="mr-3">
              <v-icon :color="stat.darkColor" size="24">{{ stat.icon }}</v-icon>
            </v-avatar>

            <div class="d-flex flex-column justify-center">
              <span class="text-caption text-grey-darken-1 font-weight-bold text-uppercase">
                {{ stat.title }}
              </span>
              <span class="text-h6 font-weight-black text-grey-darken-3">
                {{ stat.value }}
              </span>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row style="height: calc(100% - 90px)">
      <v-col cols="12" md="8" class="h-100">
        <v-card elevation="2" class="rounded-lg h-100 d-flex flex-column overflow-hidden">
          <v-card-title class="pa-3 bg-grey-lighten-5">
            <div class="d-flex flex-wrap align-center justify-space-between ga-2">
              <div class="d-flex align-center">
                <v-icon color="primary" class="mr-2" size="20">mdi-radar</v-icon>
                <span class="font-weight-bold text-subtitle-1">Giám sát bãi đỗ xe</span>
              </div>

              <div class="d-flex align-center ga-2" style="max-width: 400px; width: 100%">
                <v-text-field
                  v-model="searchQuery"
                  density="compact"
                  variant="outlined"
                  placeholder="Tìm kiếm bãi đỗ..."
                  prepend-inner-icon="mdi-magnify"
                  hide-details
                  clearable
                  class="bg-white"
                ></v-text-field>

                <v-select
                  v-model="selectedStatus"
                  :items="statusOptions"
                  density="compact"
                  variant="outlined"
                  hide-details
                  style="width: 150px"
                  class="bg-white"
                ></v-select>
              </div>
            </div>
          </v-card-title>

          <v-divider></v-divider>

          <v-card-text class="flex-grow-1 pa-3 overflow-y-auto custom-scroll">
            <v-progress-linear
              v-if="loadingLots"
              indeterminate
              color="primary"
              class="mb-3"
            ></v-progress-linear>

            <v-row v-if="parkingLots.length > 0" dense>
              <v-col cols="12" sm="6" md="4" v-for="lot in parkingLots" :key="lot.id">
                <v-card variant="outlined" class="rounded-lg d-flex flex-column hover-card">
                  <div class="pa-2 px-3 d-flex justify-space-between align-center border-b">
                    <div class="text-truncate">
                      <div class="font-weight-bold text-subtitle-2 text-truncate" :title="lot.name">
                        {{ lot.name }}
                      </div>
                      <div class="text-caption text-grey d-flex align-center mt-0">
                        <v-icon size="11" class="mr-1">mdi-map-marker</v-icon>
                        <span class="text-truncate" style="font-size: 11px">{{ lot.address }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="py-1 d-flex justify-center align-center position-relative">
                    <apexchart
                      type="radialBar"
                      height="130"
                      :options="getChartOptions(lot)"
                      :series="[calculateOccupancy(lot)]"
                    ></apexchart>
                  </div>

                  <v-divider></v-divider>
                  <div
                    class="pa-2 px-3 bg-grey-lighten-5 d-flex justify-space-between align-center"
                  >
                    <span class="text-caption text-grey" style="font-size: 11px">Giá mặc định</span>
                    <span class="text-caption font-weight-bold text-primary">
                      {{ formatCurrency(lot.priceDefault) }}đ/h
                    </span>
                  </div>
                </v-card>
              </v-col>
            </v-row>

            <div v-else-if="!loadingLots" class="text-center py-8 text-grey">
              <v-icon size="40" color="grey-lighten-1">mdi-parking-off</v-icon>
              <div class="mt-1 text-caption">Không tìm thấy bãi đỗ xe phù hợp</div>
            </div>
            <div v-if="remainingCount > 0" class="text-center my-4">
              <v-btn
                variant="outlined"
                color="primary"
                size="small"
                rounded="pill"
                class="px-5"
                @click="loadMore"
              >
                Xem thêm {{ totalElements - displayLimit }} bãi đỗ khác
                <v-icon end size="16">mdi-chevron-down</v-icon>
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="4" class="h-100">
        <v-card elevation="2" class="rounded-lg h-100 d-flex flex-column overflow-hidden">
          <v-card-title class="font-weight-bold pa-3 bg-grey-lighten-5 text-subtitle-1">
            Doanh thu tuần này
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="flex-grow-1 d-flex align-center justify-center pa-4">
            <column-chart :chart-data="revenueData" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref } from 'vue';
  import VueApexCharts from 'vue3-apexcharts';
  import ParkingLotApi from '@/api/parking-lot-api.ts';
  import { convertDayToVi, formatCurrency } from '@/utils/formatter.ts';
  import ColumnChart from '@/components/ColumnChart.vue';
  import { useToastStore } from '@/store/toast.js';

  const apexchart = VueApexCharts;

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

  const toastStore = useToastStore();
  const revenueData = ref([]);
  const loadingLots = ref(false);
  const searchQuery = ref('');
  const selectedStatus = ref('ALL');
  const displayLimit = ref(6);
  const parkingLots = ref<any[]>([]);
  const currentPage = ref(0);
  const pageSize = ref(6);
  const totalElements = ref(0);
  const isLastPage = ref(false);
  const loadingMore = ref(false);

  let pollInterval: any = null;

  const statusOptions = [
    { title: 'Tất cả trạng thái', value: 'ALL' },
    { title: 'Đang hoạt động', value: 'ACTIVE' },
    { title: 'Chờ duyệt', value: 'PENDING_VERIFICATION' },
    { title: 'Tạm đóng', value: 'CLOSED' },
  ];

  const remainingCount = computed(() => {
    return Math.max(0, totalElements.value - parkingLots.value.length);
  });

  const calculateOccupancy = (lot: any) => {
    if (!lot.capacity || lot.capacity === 0) return 0;
    const occupied = lot.capacity - (lot.available ?? lot.capacity);
    return Math.round((occupied / lot.capacity) * 100);
  };

  const getOccupancyColor = (percentage: number) => {
    if (percentage >= 90) return '#E53935';
    if (percentage >= 70) return '#FB8C00';
    return '#43A047';
  };

  const getChartOptions = (lot: any) => {
    const percentage = calculateOccupancy(lot);
    const color = getOccupancyColor(percentage);
    const available = lot.available;

    return {
      chart: { type: 'radialBar', sparkline: { enabled: true } },
      colors: [color],
      plotOptions: {
        radialBar: {
          hollow: { size: '55%' },
          track: { background: '#F2F2F2' },
          dataLabels: {
            name: { show: false },
            value: {
              offsetY: 4,
              fontSize: '12px',
              fontWeight: 'bold',
              formatter: () => `${available}/${lot.capacity} trống`,
            },
          },
        },
      },
      labels: ['Sức chứa'],
    };
  };

  const fetchParkingLots = async (page = 0) => {
    console.log(page);
    console.log(pageSize.value);
    try {
      if (page === 0) loadingLots.value = true;
      else loadingMore.value = true;

      // const res = await ParkingLotApi.getMyActiveParkingLots({
      //   page: page,
      //   size: pageSize.value,
      //   keyword: searchQuery.value || null,
      // });

      const res = await ParkingLotApi.getMyActiveParkingLots(page, pageSize.value);

      if (page === 0) {
        parkingLots.value = res.content;
      } else {
        parkingLots.value = [...parkingLots.value, ...res.content];
      }

      totalElements.value = res.totalElements;
      isLastPage.value = res.last;
      currentPage.value = res.pageable.pageNumber;
    } catch (error) {
      toastStore.triggerToast(error, 'error');
    } finally {
      loadingLots.value = false;
      loadingMore.value = false;
    }
  };

  const loadMore = () => {
    if (!isLastPage.value && !loadingMore.value) {
      fetchParkingLots(currentPage.value + 1);
    }
  };

  const getParkingLotStats = async () => {
    const data = await ParkingLotApi.getParkingLotStats();
    stats.value[0].value = data.totalParkingLots;
    stats.value[1].value = data.totalFreeSlots + ' / ' + data.totalParkingSlots;
    stats.value[2].value = formatCurrency(data.totalRevenue) + ' VNĐ';
    stats.value[3].value = data.totalTraffic;
  };

  const getWeeklyRevenueForOwner = async () => {
    const data = await ParkingLotApi.getWeeklyRevenueForOwner();
    revenueData.value = data.map((item: any) => {
      return {
        label: convertDayToVi(item.dayOfWeek),
        value: item.amount,
      };
    });
  };

  onMounted(async () => {
    await Promise.all([
      getParkingLotStats(),
      getWeeklyRevenueForOwner(),
      fetchParkingLots(currentPage.value),
    ]);

    pollInterval = setInterval(() => {
      fetchParkingLots(currentPage.value);
      getParkingLotStats();
    }, 60000);
  });

  onUnmounted(() => {
    if (pollInterval) clearInterval(pollInterval);
  });
</script>

<style scoped>
  .hover-card {
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;
  }

  .hover-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08) !important;
  }

  .custom-scroll::-webkit-scrollbar {
    width: 5px;
  }

  .custom-scroll::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }

  .custom-scroll::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 4px;
  }

  .custom-scroll::-webkit-scrollbar-thumb:hover {
    background: #999;
  }
</style>