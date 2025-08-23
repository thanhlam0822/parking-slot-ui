<template>
  <div class="map-container">
    <div class="search-wrapper">
      <v-autocomplete
          v-model="selectedItem"
          :items="result"
          class="search-parking-lot"
          variant="solo"
          density="compact"
          :loading="loading"
          item-title="name"
          item-value="id"
          return-object
          @update:search="onSearchUpdate"
          @update:modelValue="onItemSelected"
      >
        <!--        <template #item="{ item }">-->
        <!--          <div style="display: flex;justify-content: space-between;padding: 10px 20px">-->
        <!--            <div>-->
        <!--              {{ item.value.name }}-->
        <!--            </div>-->
        <!--            <div>-->
        <!--              {{ item.value.status }}-->
        <!--            </div>-->
        <!--          </div>-->
        <!--        </template>-->
      </v-autocomplete>

    </div>

    <div id="map"/>
    <div style="display: flex" class="btn-container">
      <v-btn icon @click="navigateToRegisterParkingLotPage">
        <v-icon>mdi-parking</v-icon>
        <v-icon size="16" class="plus-icon">mdi-plus</v-icon>
      </v-btn>
    </div>
  </div>
  <div>
    <booking-form-dialog ref="bookingFormDialog"/>
  </div>
</template>

<script setup lang="ts">
  import {onMounted, ref, watch} from 'vue';
  import {useLeaflet} from "@/composables/useLeaflet.ts";
  import {useRouter} from "vue-router";
  import pages from "@/router/pages.ts";
  import ParkingLotApi from "@/api/parking-lot-api.ts";
  import {useDebounceFn} from '@vueuse/core';
  import BookingFormDialog from "@/views/end_user/components/BookingFormDialog.vue";
  import VnpayApi from "@/api/vnpay-api.ts";

  const leaflet = useLeaflet();
  const router = useRouter();
  const keyword = ref();
  const loading = ref(false);
  const result = ref([]);
  const selectedItem = ref(null);
  const bookingFormDialog = ref(BookingFormDialog);

  function navigateToRegisterParkingLotPage() {
    router.push(pages.registerParkingLot.path);
  }

  const filterParkingLots = async () => {
    loading.value = true;
    const payload = {
      latitude: leaflet.currentLatitude.value,
      longitude: leaflet.currentLongitude.value,
      keyword: keyword.value
    };

    try {
      result.value = await ParkingLotApi.filterParkingLots(payload);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      loading.value = false;
    }
  };

  const debouncedSearch = useDebounceFn(filterParkingLots, 500);

  function onSearchUpdate(val: string) {
    keyword.value = val;
  }

  function onItemSelected(item: any) {
    leaflet.drawRouteTo(item.latitude, item.longitude);
  }

  function openBookingFormDialog() {
    bookingFormDialog.value.show();
    bookingFormDialog.value.setParkingLotId(leaflet.selectedParkingLotId.value);
  }

  watch(keyword, () => {
    debouncedSearch();
  });

  onMounted(async () => {
    await leaflet.getCurrentPosition();
    leaflet.initMap();
    await leaflet.getParkingLots(openBookingFormDialog);
  })
</script>
<style lang="scss" scoped>
  #map-container {
    position: relative;
    height: 100vh;
  }

  #map {
    position: unset;
    height: 100vh;
  }

  .btn-container {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 999;
    gap: 20px;
  }

  .plus-icon {
    position: absolute;
    bottom: 5px;
    right: 10px;
  }

  :deep {
    a.leaflet-bar-part.leaflet-bar-part-single {
      position: absolute;
      top: 60px;
      left: -5px;
    }
  }

  .search-parking-lot {
    position: absolute;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 999;
    width: 95%
  }

  .suggestions-list {
    position: absolute;
    top: 122px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 999;
    width: 95%;
    height: auto;
  }
</style>