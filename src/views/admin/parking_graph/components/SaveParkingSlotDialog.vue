<template>
  <div class="dialog-wrapper">
    <v-dialog max-width="500" v-model="dialogVisible" @after-leave="reset">
      <v-card title="Nhập mã slot đỗ xe" class="card-wrapper">
        <v-text-field
            v-model="parkingSlotCode"
            placeholder="Mã slot đỗ xe"
            clearable
            variant="outlined"/>
        <template v-slot:actions>
          <v-btn
              class="ms-auto"
              text="Nhập"
              @click="submit"
          />
        </template>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
  import {ref} from "vue";

  const emits = defineEmits(['submit'])

  const dialogVisible = ref(false);
  const parkingSlotCode = ref('');
  const show = () => {
    dialogVisible.value = true;
  }

  const hide = () => {
    dialogVisible.value = false;
  }

  const submit = () => {
    emits('submit', parkingSlotCode.value)
  }

  const reset = () => {
    parkingSlotCode.value = '';
  }
  defineExpose({show, hide});
</script>

<style scoped lang="scss">
  .card-wrapper {
    padding: 0 20px;
  }
</style>