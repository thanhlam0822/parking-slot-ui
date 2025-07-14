<template>
  <div class="wrapper">
    <v-data-table :items="data" :headers="headers">
      <template #header.gmail>
        <strong>Gmail</strong>
      </template>
      <template #header.phone>
        <strong>Phone</strong>
      </template>
      <template #header.ownerName>
        <strong>Owner Name</strong>
      </template>
      <template #header.parkingLotName>
        <strong>Parking Lot Name</strong>
      </template>
      <template #header.address>
        <strong>Address</strong>
      </template>
      <template #header.locationOnMap>
        <strong>Location On Map</strong>
      </template>
      <template #header.totalSlots>
        <strong>Total Slots</strong>
      </template>
      <template #header.pricePerHour>
        <strong>Price Per Hour</strong>
      </template>
      <template #header.createdTime>
        <strong>Created Time</strong>
      </template>
      <template #header.actions>

      </template>
      <template #item.gmail="{ item }">
        {{ item?.gmail }}
      </template>
      <template #item.phone="{ item }">
        {{ item?.userDto.phoneNumber }}
      </template>
      <template #item.ownerName="{ item }">
        {{ item?.userDto.name }}
      </template>
      <template #item.parkingLotName="{ item }">
        {{ item?.parkingLot.name }}
      </template>
      <template #item.address="{ item }">
        {{ item?.parkingLot.address }}
      </template>
      <template #item.locationOnMap="{ item }">
        <div class="show-parking-lot-btn"
             @click="showParkingLotOnMap(item?.parkingLot.longitude,item?.parkingLot.latitude )">
          <v-icon>mdi-map-legend</v-icon>
        </div>
      </template>
      <template #item.totalSlots="{ item }">
        {{ item?.parkingLot.totalSlots }}
      </template>
      <template #item.pricePerHour="{ item }">
        {{ item?.parkingLot.pricePerHour }}
      </template>
      <template #item.createdTime="{ item }">
        {{ dayjs(item?.parkingLot.createdAt).format('YYYY-MM-DD HH:mm:ss') }}
      </template>
      <template #item.actions="{ item }">
        <div class="action-buttons">
          <v-icon size="32" color="blue"
                  @click="openConfirmParkingLotDialog(false,item.parkingLot.id,item.parkingLotVerification.id)">
            mdi-check
          </v-icon>
          <v-icon size="32" color="red"
                  @click="openConfirmParkingLotDialog(true,item.parkingLot.id,item.parkingLotVerification.id)">
            mdi-close
          </v-icon>
        </div>
      </template>
    </v-data-table>
  </div>
  <div>
    <show-parking-lot-dialog ref="showParkingLotDialog"/>
  </div>
  <div>
    <confirm-parking-lot-dialog ref="confirmParkingLotDialog" @reload-table="getUnverifiedParkingLots"/>
  </div>
</template>
<script setup lang="ts">
  import ParkingLotApi from "@/api/parking-lot-api.ts";
  import {ref, onMounted} from "vue";
  import dayjs from "dayjs";
  import ShowParkingLotDialog from "@/views/admin/parking_lot/components/ShowParkingLotDialog.vue";
  import ConfirmParkingLotDialog from "@/views/admin/parking_lot/components/ConfirmParkingLotDialog.vue";

  const data = ref([]);
  const headers = ref([
    {text: 'Gmail', value: 'gmail'},
    {text: 'Phone', value: 'phone'},
    {text: 'Owner Name', value: 'ownerName'},
    {text: 'Parking Lot Name', value: 'parkingLotName'},
    {text: 'Address', value: 'address'},
    {text: 'Location On Map', value: 'locationOnMap'},
    {text: 'Total Slots', value: 'totalSlots'},
    {text: 'Price Per Hour', value: 'pricePerHour'},
    {text: 'Created Time', value: 'createdTime'},
    {text: '', value: 'actions', sortable: false}
  ])
  const showParkingLotDialog = ref();
  const confirmParkingLotDialog = ref();
  onMounted(getUnverifiedParkingLots)

  async function getUnverifiedParkingLots() {
    const {content} = await ParkingLotApi.getUnverifiedParkingLots(0, 100);
    data.value = content;
  }

  function showParkingLotOnMap(longitude: number, latitude: number) {
    showParkingLotDialog.value?.show(longitude, latitude);
  }

  function openConfirmParkingLotDialog(isReject: boolean, parkingLot: number, verificationId: number) {
    confirmParkingLotDialog.value?.show(isReject, parkingLot, verificationId);
  }
</script>

<style scoped lang="scss">
  .show-parking-lot-btn {
    text-align: center;
    cursor: pointer;
  }

  .action-buttons {
    display: flex;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
  }
</style>