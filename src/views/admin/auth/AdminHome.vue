<template>
  <v-app>
    <v-main>
      <v-container fluid class="pa-4">
        <v-row class="mb-2">
          <v-col cols="12" sm="6" md="3" v-for="(stat, index) in stats" :key="index">
            <v-card elevation="2" class="rounded-lg h-100 border-start-thick" :class="`border-${stat.color}`">
              <v-card-text class="d-flex align-center pa-4">
                <v-avatar :color="stat.bgColor" rounded size="50" class="mr-4">
                  <v-icon :color="stat.color" size="28">{{ stat.icon }}</v-icon>
                </v-avatar>
                <div>
                  <div class="text-caption text-grey-darken-1 font-weight-medium">{{ stat.title }}</div>
                  <div class="text-h5 font-weight-bold">{{ stat.value }}</div>
                </div>
              </v-card-text>
              <v-divider></v-divider>
              <v-sheet :color="stat.bgColor" class="px-4 py-2 text-caption">
                <v-icon size="small" :color="stat.color" class="mr-1">{{ stat.icon }}</v-icon>
                <span :class="`text-${stat.color}`">{{ stat.footerText }}</span>
              </v-sheet>
            </v-card>
          </v-col>
        </v-row>

        <v-row>
          <v-col cols="12" md="8">
            <v-card elevation="2" class="rounded-lg h-100">
              <v-card-title class="text-subtitle-1 font-weight-bold pt-4 px-4">
                Hourly Occupancy (Today)
              </v-card-title>
              <v-card-text>
                <div class="chart-container d-flex align-end justify-space-between mt-4 px-2" style="height: 300px;">
                  <div
                      v-for="(bar, i) in chartData"
                      :key="i"
                      class="d-flex flex-column align-center"
                      style="width: 5%;"
                  >
                    <v-tooltip activator="parent" location="top">{{ bar.value }}%</v-tooltip>
                    <div
                        class="bar rounded-t-sm"
                        :style="{ height: bar.value + '%', backgroundColor: '#2b5c92' }"
                    ></div>
                    <span class="text-caption mt-2 text-grey-darken-1" style="font-size: 10px;">{{ bar.label }}</span>
                  </div>
                </div>
                <div class="y-axis-labels">
                  <span>100%</span>
                  <span>50%</span>
                  <span>0%</span>
                </div>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="4">
            <v-card elevation="2" class="rounded-lg h-100">
              <v-card-title class="text-subtitle-1 font-weight-bold pt-4 px-4 bg-grey-lighten-5 border-bottom">
                Recent Activity & Upcoming Bookings
              </v-card-title>

              <v-table density="compact" class="custom-table">
                <thead>
                <tr>
                  <th class="text-left font-weight-bold">Time</th>
                  <th class="text-left font-weight-bold">Type</th>
                  <th class="text-left font-weight-bold">Plate</th>
                  <th class="text-left font-weight-bold">Slot</th>
                  <th class="text-left font-weight-bold">Status</th>
                </tr>
                </thead>
                <tbody>
                <tr v-for="(item, index) in activities" :key="index">
                  <td class="text-caption">{{ item.time }}</td>
                  <td class="text-caption">{{ item.type }}</td>
                  <td class="font-weight-medium text-body-2">{{ item.plate }}</td>
                  <td class="text-center">{{ item.slot }}</td>
                  <td>
                    <v-chip size="x-small" :color="getStatusColor(item.status)" label>
                      {{ item.status }}
                    </v-chip>
                  </td>
                </tr>
                </tbody>
              </v-table>
            </v-card>
          </v-col>
        </v-row>

      </v-container>
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
  import {ref} from 'vue';

  const stats = ref([
    {
      title: 'Available Slots',
      value: '45',
      icon: 'mdi-car',
      color: 'green-darken-1',
      bgColor: 'green-lighten-5',
      footerText: 'Available Slots: 45'
    },
    {
      title: 'Occupied Slots',
      value: '155',
      icon: 'mdi-parking',
      color: 'red-darken-1',
      bgColor: 'red-lighten-5',
      footerText: 'Occupied Slots: 155'
    },
    {
      title: "Today's Revenue",
      value: '$1,250',
      icon: 'mdi-cash',
      color: 'purple-darken-1',
      bgColor: 'purple-lighten-5',
      footerText: "Today's Revenue: $1,250"
    },
    {
      title: "Today's Traffic (In/Out)",
      value: '320',
      icon: 'mdi-swap-vertical',
      color: 'orange-darken-2',
      bgColor: 'orange-lighten-5',
      footerText: "Today's Traffic: 320"
    }
  ]);

  const chartData = ref([
    {label: '7AM', value: 25},
    {label: '8AM', value: 20},
    {label: '9AM', value: 30},
    {label: '10AM', value: 50},
    {label: '11AM', value: 70},
    {label: '12PM', value: 80},
    {label: '1PM', value: 75},
    {label: '2PM', value: 65},
    {label: '3PM', value: 70},
    {label: '4PM', value: 85},
    {label: '5PM', value: 95},
    {label: '6PM', value: 80},
    {label: '7PM', value: 60},
    {label: '8PM', value: 45},
    {label: '9PM', value: 35},
  ]);

  const activities = ref([
    {time: '00-09:23 AM', type: 'Entry', plate: 'YY2JXX', slot: '01', status: 'Booking'},
    {time: '17-09:23 AM', type: 'Entry', plate: 'YY2JXA', slot: '02', status: 'Booking'},
    {time: '04-08:23 AM', type: 'Exit', plate: 'NZK333', slot: '05', status: 'Review'},
    {time: '01-06:23 AM', type: 'Booking', plate: 'A12FIXIL', slot: '01', status: 'Status'},
    {time: '02-06:23 AM', type: 'Entry', plate: 'B52KJO', slot: '12', status: 'Booking'},
    {time: '03-06:23 AM', type: 'Exit', plate: 'C88HUA', slot: '08', status: 'Review'},
  ]);


  const getStatusColor = (status: string) => {
    if (status === 'Booking') return 'success';
    if (status === 'Review') return 'warning';
    return 'info';
  };
</script>

<style scoped lang="scss">
  .border-start-thick {
    border-left: 5px solid !important;
  }

  .border-green-darken-1 {
    border-color: #43A047 !important;
  }

  .border-red-darken-1 {
    border-color: #E53935 !important;
  }

  .border-purple-darken-1 {
    border-color: #8E24AA !important;
  }

  .border-orange-darken-2 {
    border-color: #F57C00 !important;
  }

  /* CSS cho biểu đồ giả lập */
  .chart-container {
    position: relative;
    border-bottom: 1px solid #e0e0e0;
    border-left: 1px solid #e0e0e0;
  }

  .bar {
    width: 100%;
    transition: height 0.5s ease;
  }

  .bar:hover {
    opacity: 0.8;
    cursor: pointer;
  }

  .y-axis-labels {
    position: absolute;
    top: 70px; /* Chỉnh tùy vị trí */
    left: 20px;
    height: 300px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    color: #9e9e9e;
    font-size: 10px;
    pointer-events: none;
    opacity: 0.5;
  }

  /* Tinh chỉnh bảng */
  .custom-table :deep(th) {
    font-size: 13px !important;
    color: #424242 !important;
  }
</style>