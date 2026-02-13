<template>
  <div class="chart-container">
    <div class="bar-chart">
      <div v-for="(item, index) in chartData" :key="index" class="bar-wrapper">
        <div class="bar" :style="{ height: calculateHeight(item.value) }" :title="item.value">
          <span class="value-label">{{ item.value }}</span>
        </div>
        <div class="label">{{ item.label }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { computed } from 'vue';

  const props = defineProps({
    chartData: {
      type: Array,
      required: true,
      default: () => [],
    },
  });

  const maxValue = computed(() => {
    if (!props.chartData || props.chartData.length === 0) return 1;

    const max = Math.max(...props.chartData.map((item) => Number(item.value)));

    return max > 0 ? max : 1;
  });

  const calculateHeight = (value) => {
    const percentage = (Number(value) / maxValue.value) * 100;
    return `${percentage}%`;
  };
</script>

<style scoped>
  .chart-container {
    width: 100%;
    height: 100%;
    padding: 20px;
    /* border: 1px solid #ddd;  (Tùy chọn: bỏ border để clean hơn khi nhúng) */
    /* border-radius: 8px; */
  }

  .bar-chart {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    height: 300px;
    gap: 10px;
    padding-bottom: 10px;
    border-bottom: 2px solid #ccc;
  }

  .bar-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
    height: 100%;
    justify-content: flex-end;
  }

  .bar {
    width: 100%;
    background-color: #4caf50;
    border-radius: 4px 4px 0 0;
    transition: height 0.5s ease-in-out;
    position: relative;
    min-height: 2px;
  }

  .bar:hover {
    background-color: #66bb6a;
    cursor: pointer;
  }

  .value-label {
    position: absolute;
    top: -25px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 12px;
    font-weight: bold;
    color: #333;
  }

  .label {
    margin-top: 8px;
    font-size: 13px;
    color: #555;
    text-align: center;
  }
</style>
