<template>
  <v-breadcrumbs>
    <v-breadcrumbs-item :to="{ path: '/' }">
      <v-icon start size="20">mdi-home</v-icon>
      Home
    </v-breadcrumbs-item>
  </v-breadcrumbs>
  <div class="form-container">
    <div class="icon-container">
      <div class="icon-wrapper">
        <v-icon size="100">mdi-parking</v-icon>
        <v-icon size="32" class="plus-icon">mdi-plus</v-icon>
      </div>
    </div>
    <div class="form-wrapper">
      <v-form ref="form">
        <v-container>
          <v-field-label class="custom-label">
            Name
          </v-field-label>
          <v-text-field
              v-model="formData.name"
              :rules="requiredRule"
              class="custom-field"
              variant="underlined"
              required
          />
          <v-field-label class="custom-label">
            Address
          </v-field-label>
          <v-text-field
              v-model="formData.address"
              :rules="requiredRule"
              class="custom-field"
              variant="underlined"
              required
          />
          <v-field-label class="custom-label">
            Longitude
          </v-field-label>
          <v-text-field
              v-model="formData.longitude"
              :rules="longitudeRules"
              type="number"
              class="custom-field"
              variant="underlined"
              required
          />
          <v-field-label class="custom-label">
            Latitude
          </v-field-label>
          <v-text-field
              v-model="formData.latitude"
              :rules="latitudeRules"
              type="number"
              class="custom-field"
              variant="underlined"
              required
          />
          <v-field-label class="custom-label">
            Total Slots
          </v-field-label>
          <v-text-field
              v-model="formData.totalSlots"
              :rules="requiredRule"
              type="number"
              max="999"
              class="custom-field"
              variant="underlined"
              required
          />
          <v-field-label class="custom-label">
            Price Per Hour
          </v-field-label>
          <v-text-field
              v-model="formData.pricePerHour"
              :rules="requiredRule"
              type="number"
              class="custom-field"
              variant="underlined"
              required
          />
          <div class="open-map-btn">
            <v-btn icon @click="openMap">
              <v-icon>
                mdi-map-marker-plus
              </v-icon>
            </v-btn>
          </div>
          <v-btn class="login-btn" color="#4697FD" @click="submit">
            Submit
          </v-btn>
        </v-container>
      </v-form>
    </div>
  </div>
  <div>
    <select-location-dialog ref="selectLocationDialog" @get-current-location="getCurrentLocation"/>
  </div>
</template>
<script setup lang="ts">
  import SelectLocationDialog from "@/views/parking_lot/components/SelectLocationDialog.vue";
  import {ref} from "vue";
  import constants from "@/utils/constants.ts";
  import parkingLotApi from "@/api/parking-lot-api.ts";
  import {useRouter} from "vue-router";
  import pages from "@/router/pages.ts";

  const router = useRouter();
  const selectLocationDialog = ref(SelectLocationDialog);
  const form = ref();
  const formData = ref({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    totalSlots: '',
    pricePerHour: '',
  });

  function openMap() {
    selectLocationDialog.value.show();
  }

  function getCurrentLocation(location: any) {
    formData.value.latitude = location.lat;
    formData.value.longitude = location.lng;
  }

  const requiredRule = ref([
    (v: string) => !!v || constants.FIELD_REQUIRED,
  ])

  const latitudeRules = [
    (v: string) => v !== '' || constants.FIELD_REQUIRED,
    (v: string) => !isNaN(Number(v)) || constants.INVALID_LATITUDE,
    (v: string) =>
        Number(v) >= -90 && Number(v) <= 90 || constants.INVALID_LATITUDE,
  ]

  const longitudeRules = [
    (v: string) => v !== '' || constants.FIELD_REQUIRED,
    (v: string) => !isNaN(Number(v)) || constants.INVALID_LONGITUDE,
    (v: string) =>
        Number(v) >= -180 && Number(v) <= 180 || constants.INVALID_LONGITUDE,
  ]

  async function submit() {
    const {valid} = await form.value.validate();
    if (valid) {
      await registerParkingLot();
      redirectToHomePage();
    }
  }

  async function registerParkingLot() {
    await parkingLotApi.create(formData.value);
  }

  function redirectToHomePage() {
    router.push(pages.userHome.path);
  }
</script>
<style scoped lang="scss">
  .form-container {
    .icon-container {
      margin-top: 50px;

      .icon-wrapper {
        display: flex;
        justify-content: center;
        position: relative;
      }

      .plus-icon {
        position: absolute;
        bottom: 0;
        right: 160px;
      }
    }

    .form-wrapper {
      position: relative;

      .custom-label {
        font-weight: bold;
        position: relative;
      }

      .custom-field {
        margin-top: 10px;
      }

      .open-map-btn {
        text-align: center;
      }

      .login-btn {
        margin-top: 30px;
        border-radius: 10px;
        width: 100%;
        height: 45px;
      }
    }
  }
</style>