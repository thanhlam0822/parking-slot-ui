<template>
  <!-- Dialog tạo booking -->
  <v-dialog v-model="dialog" max-width="500">
    <v-card class="pa-4" elevation="2">
      <v-card-title>
        Tạo Booking
      </v-card-title>

      <v-card-text>
        <v-form ref="form" v-model="isValid">
          <!-- Time Start Order -->
          <v-text-field
              v-model="booking.timeStartOrder"
              label="Thời gian bắt đầu"
              type="datetime-local"
              :rules="[rules.required]"
          />

          <!-- Duration -->
          <v-text-field
              v-model="booking.duration"
              label="Thời lượng (phút)"
              type="number"
              :rules="[rules.required, rules.positive]"
          />

          <v-text-field
              v-model="booking.licensePlate"
              label="Biển số xe ô tô"
              type="text"
              :rules="[rules.required]"
          />
        </v-form>
      </v-card-text>

      <v-card-actions>
        <v-spacer/>
        <v-btn color="grey" @click="resetForm">
          Reset
        </v-btn>
        <v-btn color="primary" @click="submitBooking">
          Xác nhận
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import {ref} from 'vue'
import BookingApi from "../../../api/booking-api.ts";
import VnpayApi from "@/api/vnpay-api.ts";

const dialog = ref(false)
const form = ref()
const isValid = ref(false)

const booking = ref({
  timeStartOrder: '',
  duration: '',
  parkingLotId: '',
  licensePlate: ''
})

const rules = {
  required: (v: any) => !!v || 'Bắt buộc nhập',
  positive: (v: any) => (v > 0) || 'Phải lớn hơn 0'
}

const submitBooking = () => {
  form.value.validate().then(async (success: boolean) => {
    if (success) {
      const depositResponse = await startDeposit();
      window.location.href = depositResponse.data;
      dialog.value = false;
    }
  })
}

const resetForm = () => {
  booking.value.timeStartOrder = '';
  booking.value.duration = '';
  form.value?.resetValidation()
}

const show = () => {
  dialog.value = true;
}

const hide = () => {
  dialog.value = false;
}

const setParkingLotId = (id: any) => {
  booking.value.parkingLotId = id;
}

async function startDeposit() {
  const payload = {
    amount: 50000,
    ...booking.value
  }
  return await VnpayApi.startDeposit(payload);
}

defineExpose({show, hide, setParkingLotId})
</script>
