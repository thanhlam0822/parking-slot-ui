<template>
  <v-layout class="rounded rounded-md border">

    <v-navigation-drawer style="width: fit-content">
      <admin-menu ref="adminMenu"/>
    </v-navigation-drawer>

    <v-app-bar title="Chu Thanh Lam"
               class="app-bar"
               :class="isCollapsed ? 'app-bar-collapsed': ''">
    </v-app-bar>

    <v-main class="app-main"
            :class="isCollapsed ? 'app-main-collapsed': ''">
      <v-container>
        <router-view/>
      </v-container>
    </v-main>
  </v-layout>
</template>
<script lang="ts" setup>
  import {computed, ref} from 'vue';
  import AdminMenu from "@/components/admin/AdminMenu.vue";

  const adminMenu = ref();
  const isCollapsed = computed(() => adminMenu.value?.isCollapsed);
</script>

<style lang="scss" scoped>
  .app-bar {
    width: 100% !important;
    left: 240px !important;
  }

  .app-bar-collapsed {
    left: 70px !important;
  }

  .app-main {
    padding-left: 150px !important;
  }

  .app-main-collapsed {
    padding-left: 0 !important;
  }
</style>