<template>
  <div class="confirm-parking-lot-dialog">
    <v-dialog v-model="dialogVisible" width="40%" height="auto" location="top">
      <v-card>
        <div class="card-container">
          <div class="title">
            <p v-if="isReject" class="reject-text">
              Are you sure reject this parking lot ?
            </p>
            <p v-else class="confirm-text">
              Are you sure confirm this parking lot ?
            </p>
          </div>
          <div class="note-wrapper">
            <v-text-field type="textarea"
                          v-model="note"
                          placeholder="Note if necessary"
                          variant="outlined" class="note-input"/>
          </div>
          <div class="footer">
            <v-btn color="primary" @click="submit">
              Submit
            </v-btn>
          </div>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>
<script setup lang="ts">
  import {ref, defineEmits} from 'vue';
  import ParkingLotApi from "@/api/parking-lot-api.ts";

  const dialogVisible = ref(false);
  const isReject = ref(false);
  const note = ref('');
  const parkingLotId = ref();
  const verificationId = ref();
  const emits = defineEmits([
    'reload-table'
  ])

  function show(isRejectValue: boolean, parkingLotIdValue: number, verificationIdValue: number) {
    dialogVisible.value = true;
    isReject.value = isRejectValue;
    parkingLotId.value = parkingLotIdValue;
    verificationId.value = verificationIdValue;
  }

  function hide() {
    dialogVisible.value = false;
  }

  async function submit() {
    try {
      if (isReject.value) {
        await rejectParkingLot();
        return;
      }
      await verifyParkingLot();
    } catch (e) {
      console.log(e)
    } finally {
      hide();
      reloadTable();
    }
  }

  async function rejectParkingLot() {
    const payload = {
      verificationId: verificationId.value,
      note: note.value
    }
    await ParkingLotApi.rejectParkingLot(payload);
  }

  async function verifyParkingLot() {
    const payload = {
      parkingLotId: parkingLotId.value,
      verificationId: verificationId.value,
      note: note.value
    }
    await ParkingLotApi.verifyParkingLot(payload);
  }

  function reloadTable() {
    emits('reload-table');
  }

  defineExpose({
    show, hide
  })
</script>
<style scoped lang="scss">
  .card-container {
    padding: 20px !important;

    .title {
      text-align: center;
      font-size: 20px;

      p {
        font-weight: bold;
      }
    }

    .note-wrapper {
      margin-top: 20px;
      height: auto;

      .note-input {
        height: 150px;
      }
    }

    .footer {
      text-align: center;
    }
  }
</style>