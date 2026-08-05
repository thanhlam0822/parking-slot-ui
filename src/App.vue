<script setup lang="ts">
  import GlobalToast from '@/components/GlobalToast.vue';
</script>

<template>
  <div id="app">
    <router-view />
  </div>
  <GlobalToast />
</template>