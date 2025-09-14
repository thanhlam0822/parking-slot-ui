<template>
  <div class="map-container">
    <div class="search-wrapper">
      <v-autocomplete
          class="search-parking-lot"
          variant="solo"
          density="compact"
          item-title="name"
          item-value="name"
          return-object
          chips
          v-model="selectedItem"
          :items="result"
          :loading="loading"
          @update:modelValue="onItemSelected"
      >
        <template v-slot:item="{ props, item }">
          <div class="list" v-bind="props">
            <p>{{ item.raw.name }}</p>
            <p>10km</p>
          </div>
        </template>
      </v-autocomplete>
    </div>

    <div id="map"/>
  </div>
  <div>
    <booking-form-dialog ref="bookingFormDialog"/>
  </div>
</template>

<script setup lang="ts">
  import {onActivated, onDeactivated, onMounted, ref} from 'vue';
  import {useLeaflet} from "@/composables/useLeaflet.js";
  import ParkingLotApi from "@/api/parking-lot-api.js";
  import BookingFormDialog from "@/views/end_user/components/BookingFormDialog.vue";

  defineOptions({
    name: 'UserHome'
  })
  const leaflet = useLeaflet();
  const keyword = ref('');
  const loading = ref(false);
  const result = ref([]);
  const selectedItem = ref(null);
  const bookingFormDialog = ref(BookingFormDialog);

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

  // const debouncedSearch = useDebounceFn(filterParkingLots, 500);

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

  // watch(keyword, () => {
  //   debouncedSearch();
  // });

  onMounted(async () => {
    await leaflet.getCurrentPosition();
    leaflet.initMap();
    await leaflet.getParkingLots(openBookingFormDialog);
    await filterParkingLots();
  })

  onActivated(() => {
    console.log('Component UserHome Active')
  })

  onDeactivated(() => {
    console.log('Component UserHome Deactive')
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
      top: 75vh;
      left: 80vw;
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

  .list {
    display: flex;
    justify-content: space-between;
    padding: 15px
  }
</style>