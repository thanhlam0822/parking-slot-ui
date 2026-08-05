<template>
  <v-snackbar
    v-model="toast.show"
    :color="toast.color"
    timeout="3000"
    location="top right"
    elevation="24"
  >
    <v-icon start :icon="toast.icon" class="mr-2"></v-icon>

    {{ toast.message }}

    <template v-slot:actions>
      <v-btn variant="text" @click="toast.show = false">Đóng</v-btn>
    </template>
  </v-snackbar>
</template>

<script setup>
  import { useToastStore } from '@/store/toast.js';

  const toast = useToastStore();
</script>