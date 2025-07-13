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
  import {ref} from 'vue';

  const dialogVisible = ref(false);
  const isReject = ref(false);

  function show(isRejectValue: boolean) {
    dialogVisible.value = true;
    isReject.value = isRejectValue;
  }

  function hide() {
    dialogVisible.value = false;
  }

  function submit() {
    if (isReject.value) {

    }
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