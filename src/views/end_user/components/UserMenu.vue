<template>
  <div class="btn-container">
    <v-btn class="nav-btn" :to="pages.userHome.path" selected-class="selected-btn">
      <v-icon>mdi-home</v-icon>
      <span class="nav-btn-title">Home</span>
    </v-btn>
    <v-btn class="nav-btn" :to="pages.bookingTicket.path" selected-class="selected-btn">
      <v-icon>mdi-ticket</v-icon>
      <span class="nav-btn-title">Vé</span>
    </v-btn>
    <v-btn class="nav-btn" :to="pages.registerParkingLot.path" selected-class="selected-btn">
      <v-icon>mdi-parking</v-icon>
      <v-icon size="14" class="plus-icon">mdi-plus</v-icon>
      <span class="nav-btn-title">Đăng kí</span>
    </v-btn>
  </div>
</template>
<script setup lang="ts">
  import pages from "@/router/pages.ts";
</script>
<style scoped lang="scss">
  .btn-container {
    display: flex;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    z-index: 999;
    gap: 20px;
  }

  .plus-icon {
    position: absolute;
    bottom: 20px;
    right: 25px;
  }

  .nav-btn {
    height: 56px;
  }

  .nav-btn-title {
    font-size: 10px;
  }

  .selected-btn {
    color: #572ffc;
  }

  :deep(.v-btn__overlay) {
    background: transparent !important;
  }
</style>