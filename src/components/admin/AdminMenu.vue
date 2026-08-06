<template>
  <div class="d-flex flex-column h-100">
    <!-- Header Sidebar (Logo + Title) -->
    <div class="d-flex align-center pa-4" :class="rail ? 'justify-center' : ''">
      <v-icon size="32" color="primary">mdi-car-connected</v-icon>
      <div v-if="!rail" class="ml-3 text-h6 font-weight-bold text-truncate">Parking Admin</div>
    </div>

    <v-divider></v-divider>

    <v-list nav density="compact" class="flex-grow-1">
      <template v-for="(item, i) in filteredMenuItems" :key="i">
        <v-list-subheader
          v-if="item.header && !rail"
          class="text-uppercase text-caption font-weight-bold text-grey-darken-3 mt-2 mb-1 px-3"
        >
          {{ item.header }}
        </v-list-subheader>

        <!-- Render Menu Item -->
        <v-list-item
          v-if="item.title"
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
      </template>
    </v-list>

    <!-- Footer Menu (Nếu có) -->
    <v-list v-if="footerItems.length" nav density="compact">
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
  import { computed } from 'vue';
  import { useAuth } from '@/store/useAuth';
  import { footerItems, type MenuItem, menuItems } from '@/config/menu-config.ts';

  defineProps<{
    rail: boolean;
  }>();

  const auth = useAuth();

  const filteredMenuItems = computed(() => {
    const userRole = auth.user?.role || '';

    return menuItems.filter((item: MenuItem) => {
      if (!item.roles || item.roles.length === 0) {
        return true;
      }
      return item.roles.includes(userRole);
    });
  });
</script>

<style scoped lang="scss">
  :deep(.v-icon) {
    opacity: 1 !important;
  }

  :deep(.v-list-item-title) {
    font-size: 0.85rem;
    font-weight: bold;
  }

  :deep(.v-list-subheader) {
    min-height: 28px;
    height: 28px;
  }
</style>