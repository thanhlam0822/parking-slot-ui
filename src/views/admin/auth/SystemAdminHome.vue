<template>
  <v-container fluid class="pa-4">
    <v-row dense class="mb-3">
      <v-col v-for="(stat, i) in stats" :key="i" cols="12" sm="6" md="3">
        <v-card elevation="2" class="rounded-lg pa-3 stat-card" :class="stat.borderClass">
          <div class="d-flex align-center ga-3">
            <div class="stat-icon" :style="{ backgroundColor: stat.iconBg }">
              <v-icon :color="stat.iconColor" size="26">{{ stat.icon }}</v-icon>
            </div>

            <div class="flex-grow-1">
              <div class="stat-label">{{ stat.label }}</div>
              <div class="stat-value">{{ stat.value }}</div>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row dense style="margin-top: 70px">
      <v-col cols="12" md="7">
        <v-card elevation="2" class="rounded-lg pa-3 h-100 d-flex flex-column">
          <div class="text-subtitle-2 font-weight-bold mb-3 text-uppercase">
            Doanh thu hệ thống (Năm {{ new Date().getFullYear() }})
          </div>

          <div
            v-if="chartLoading"
            class="d-flex justify-center align-center flex-grow-1"
            style="min-height: 340px"
          >
            <v-progress-circular indeterminate color="primary" />
          </div>

          <div
            v-else-if="!chartData.length"
            class="d-flex flex-column justify-center align-center flex-grow-1 text-grey"
            style="min-height: 340px"
          >
            <v-icon size="64" color="grey-lighten-1">mdi-chart-bar</v-icon>
            <div class="mt-2">Chưa có dữ liệu doanh thu</div>
          </div>
          <VueApexCharts
            ref="chartRef"
            v-else
            type="bar"
            height="340"
            :options="chartOptions"
            :series="chartSeries"
          />
        </v-card>
      </v-col>

      <v-col cols="12" md="5">
        <ParkingLotMap class="h-100" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref, nextTick } from 'vue';
  import ParkingLotMap from '@/views/admin/auth/components/ParkingLotMap.vue';
  import ParkingLotApi from '@/api/parking-lot-api.ts';
  import AuthApi from '@/api/auth-api.ts';
  import { useToastStore } from '@/store/toast.js';
  import VueApexCharts from 'vue3-apexcharts';

  const toast = useToastStore();
  let intervalId: ReturnType<typeof setInterval> | null = null;

  const stats = ref([
    {
      label: 'SỐ LƯỢNG BÃI XE ĐANG HOẠT ĐỘNG',
      value: '0',
      icon: 'mdi-parking',
      iconBg: '#e3f2fd',
      iconColor: '#1976d2',
      borderClass: 'border-blue',
    },
    {
      label: 'DOANH THU TOÀN HỆ THỐNG (Hôm nay)',
      value: '0',
      icon: 'mdi-cash-multiple',
      iconBg: '#e8f5e9',
      iconColor: '#2e7d32',
      borderClass: 'border-green',
    },
    {
      label: 'TỔNG GIAO DỊCH (HÔM NAY)',
      value: '0',
      icon: 'mdi-chart-timeline-variant',
      iconBg: '#fce4ec',
      iconColor: '#c2185b',
      borderClass: 'border-pink',
    },
    {
      label: 'SỐ LƯỢT ĐĂNG KÝ OWNER (Hôm nay)',
      value: '0',
      icon: 'mdi-account-plus',
      iconBg: '#fff3e0',
      iconColor: '#ef6c00',
      borderClass: 'border-orange',
    },
  ]);

  interface RevenuePoint {
    label: string;
    revenue: number;
  }

  const chartData = ref<RevenuePoint[]>([]);
  const chartLoading = ref(false);
  const chartRef = ref<any>(null);
  const formatCurrency = (value: number) => new Intl.NumberFormat('vi-VN').format(value) + ' VNĐ';

  const formatShortCurrency = (value: number) => {
    console.log(value)
    if (value >= 1_000_000_000) return (value / 1_000_000_000).toFixed(1) + ' tỷ';
    if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + ' tr';
    if (value >= 1_000) return (value / 1_000).toFixed(0) + ' k';
    return String(value);
  };

  const chartSeries = computed(() => [
    {
      name: 'Doanh thu',
      data: chartData.value.map((d) => d.revenue),
    },
  ]);

  const chartOptions = computed(() => ({
    chart: {
      type: 'bar',
      toolbar: { show: false },
      fontFamily: 'Roboto, sans-serif',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 600,
      },
    },
    plotOptions: {
      bar: {
        columnWidth: '45%',
        borderRadius: 4,
        borderRadiusApplication: 'end',
      },
    },
    colors: ['#1e88e5'],
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'vertical',
        shadeIntensity: 0.2,
        gradientToColors: ['#64b5f6'],
        opacityFrom: 1,
        opacityTo: 0.85,
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: false },
    xaxis: {
      categories: chartData.value.map((d) => d.label),
      labels: {
        style: {
          fontSize: '12px',
          fontWeight: 600,
          colors: '#666',
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        formatter: (val: number) => formatShortCurrency(val),
        style: {
          fontSize: '11px',
          colors: '#888',
        },
      },
    },
    grid: {
      borderColor: '#f0f0f0',
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    tooltip: {
      theme: 'light',
      y: {
        formatter: (val: number) => formatCurrency(val),
      },
    },
    legend: {
      show: true,
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '12px',
      markers: { size: 8 },
    },
  }));

  const getSystemAdminStat = async () => {
    try {
      const { data } = await ParkingLotApi.getSystemAdminStat();
      stats.value[0].value = String(data.totalActiveParkingLot);
      stats.value[1].value = formatCurrency(data.totalRevenue);
      stats.value[2].value = String(data.totalTransaction);
    } catch (e: any) {
      toast.triggerToast(e?.response?.data?.message, 'error');
    }
  };

  const getTotalOwnerRegister = async () => {
    try {
      const { data } = await AuthApi.getTotalOwnerRegister();
      stats.value[3].value = String(data);
    } catch (e: any) {
      toast.triggerToast(e?.response?.data?.message, 'error');
    }
  };

  const getRevenueByMonth = async () => {
    chartLoading.value = true;
    try {
      const { data } = await ParkingLotApi.getRevenueByMonth();
      chartData.value = data;

      // Đợi DOM update xong
      await nextTick();

      // Update lại categories cho chart
      if (chartRef.value?.chart) {
        chartRef.value.chart.updateOptions({
          xaxis: {
            categories: data.map((d: any) => d.label),
          },
        });
      }
    } catch (e: any) {
      toast.triggerToast(e?.response?.data?.message, 'error');
    } finally {
      chartLoading.value = false;
    }
  };

  const fetchAll = async () => {
    await Promise.all([getSystemAdminStat(), getTotalOwnerRegister(), getRevenueByMonth()]);
  };

  onMounted(() => {
    fetchAll();
    intervalId = setInterval(fetchAll, 60000);
  });

  onUnmounted(() => {
    if (intervalId) clearInterval(intervalId);
  });
</script>

<style scoped lang="scss">
  .stat-card {
    border-left: 4px solid transparent;
    transition: transform 0.15s;

    &:hover {
      transform: translateY(-2px);
    }
  }

  .border-blue {
    border-left-color: #1976d2;
  }

  .border-green {
    border-left-color: #2e7d32;
  }

  .border-pink {
    border-left-color: #c2185b;
  }

  .border-orange {
    border-left-color: #ef6c00;
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .stat-label {
    font-size: 11px;
    color: #666;
    font-weight: 600;
    line-height: 1.3;
    text-transform: uppercase;
  }

  .stat-value {
    font-size: 22px;
    font-weight: 700;
    color: #1a237e;
    margin-top: 2px;
  }
</style>
