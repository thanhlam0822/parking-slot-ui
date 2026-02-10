<template>
  <div class="d-flex flex-column h-100">
    <div class="d-flex align-center pa-4" :class="rail ? 'justify-center' : ''">
      <v-icon size="32" color="primary">mdi-car-connected</v-icon>

      <div v-if="!rail" class="ml-3 text-h6 font-weight-bold text-truncate">Parking Admin</div>
    </div>

    <v-divider></v-divider>

    <v-list nav density="compact" class="flex-grow-1">
      <v-list-item
        v-for="(item, i) in menuItems"
        :key="i"
        :to="item.to"
        :value="item.title"
        color="primary"
        rounded="lg"
        class="mb-1"
      >
        <template v-slot:prepend>
          <v-icon :icon="item.icon"></v-icon>
        </template>
        <v-list-item-title v-text="item.title"></v-list-item-title>
      </v-list-item>
    </v-list>

    <v-list nav density="compact">
      <v-list-item
        v-for="(item, i) in footerItems"
        :key="i"
        :value="item.title"
        color="error"
        rounded="lg"
      >
        <template v-slot:prepend>
          <v-icon :icon="item.icon"></v-icon>
        </template>
        <v-list-item-title v-text="item.title"></v-list-item-title>
      </v-list-item>
    </v-list>
  </div>
</template>

<script setup lang="ts">
  import pages from '@/router/pages';

  defineProps<{
    rail: boolean;
  }>();

  const menuItems = [
    { title: 'Trang chủ', icon: 'mdi-home-outline', to: pages.adminHome.path },
    { title: 'Parking lot', icon: 'mdi-parking', to: pages.parkingLotManagement.path },
    {
      title: 'Bản đồ bãi',
      icon: 'mdi-map-marker-radius-outline',
      to: pages.parkingGraphEditorAdmin.path,
    }
  ];

  const footerItems = [
    { title: 'Help & Info', icon: 'mdi-information-outline' },
    { title: 'Log out', icon: 'mdi-logout-variant' },
  ];
</script>
<style scoped lang="scss">
  :deep(.v-icon) {
    opacity: 1 !important;
  }

  :deep(.v-list-item-title) {
    font-size: 0.85rem;
    font-weight: bold;
  }
</style>
