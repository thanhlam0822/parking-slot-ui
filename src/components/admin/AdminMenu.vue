<template>
  <div class="wrapper d-flex flex-column" :style="{ width: isCollapsed ? '72px' : '240px' }">
    <div class="collapse-icon" :style="{right: isCollapsed ? '20px' : '14px'}">
      <v-icon @click="isCollapsed = !isCollapsed" size="32">
        {{ isCollapsed ? 'mdi-chevron-double-right' : 'mdi-chevron-double-left' }}
      </v-icon>
    </div>
    <!-- Logo -->
    <div class="title d-flex align-center mb-6 px-4">
      <v-icon size="42" class="mr-2">mdi-car</v-icon>
      <div v-if="!isCollapsed" class="title-text text-h6 font-weight-bold">Parking Lot Management</div>
    </div>

    <!-- Main Menu -->
    <div class="main-menu">
      <v-list nav dense v-model:selected="selectedItem">
        <v-list-item
            v-for="item in menuItems"
            :key="item.title"
            :value="item.title"
            :to="item.to"
            rounded
            :class="{ 'bg-grey-lighten-3 font-weight-bold': selectedItem === item.title }"
        >
          <v-icon>{{ item.icon }}</v-icon>
          <v-list-item-title v-if="!isCollapsed">{{ item.title }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </div>

    <!-- Footer Menu -->
    <div class="footer-menu mt-auto">
      <v-list nav dense v-model:selected="selectedItem">
        <v-list-item
            v-for="item in footerItems"
            :key="item.title"
            :value="item.title"
            :to="item.to"
            rounded
            :class="{ 'bg-grey-lighten-3 font-weight-bold': selectedItem === item.title }"
        >
          <v-icon>{{ item.icon }}</v-icon>
          <v-list-item-title v-if="!isCollapsed">{{ item.title }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </div>
  </div>
</template>

<script setup lang="ts">
  import {computed, ref, defineExpose} from 'vue'
  import pages from "@/router/pages.ts";
  import {useRoute} from "vue-router";

  const route = useRoute();
  const isCollapsed = ref(false);
  const menuItems = [
    {title: 'Home', icon: 'mdi-home-outline', to: pages.adminHome.path},
    {title: 'Parking lot', icon: 'mdi-parking', to: pages.parkingLotManagement.path},
    {title: 'Tasks', icon: 'mdi-clipboard-text-outline'},
    {title: 'Team', icon: 'mdi-account-multiple-outline'},
    {title: 'Settings', icon: 'mdi-cog-outline'},
  ]

  const footerItems = [
    {title: 'Help & information', icon: 'mdi-information-outline'},
    {title: 'Log out', icon: 'mdi-logout'},
  ]

  const selectedItem = computed(() => {
    const matchedItem = menuItems.find(item => item.to && route.path.startsWith(item.to))
    return matchedItem?.title ?? 'Home'
  })

  defineExpose({
    isCollapsed
  })
</script>

<style scoped lang="scss">
  .wrapper {
    //padding: 40px 20px;

    .title {
      display: flex;
      align-items: center;
      column-gap: 20px;
      padding: 40px 20px;

      .title-text {
        font-weight: bold;
        font-size: 20px;
      }
    }

    .main-menu {
      margin-top: 50px;
    }

    .footer-menu {
      margin-top: 100px;
    }

  }

  :deep(.v-list-item__content) {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 20px;
  }

  :deep(.v-list-item-title) {
    font-size: 18px;
    line-height: 3rem;
  }

  :deep(.v-list--nav) {
    padding: 0;
  }

  .collapse-icon {
    position: absolute;
  }
</style>
