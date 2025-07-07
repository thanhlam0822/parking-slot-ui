<template>
  <v-layout class="rounded rounded-md border">
    <v-navigation-drawer style="width: fit-content">
      <admin-menu/>
    </v-navigation-drawer>

    <v-app-bar title="Application bar" style="width: 100%">

    </v-app-bar>

    <v-main height="auto">
      <v-container>
        <router-view/>
      </v-container>
    </v-main>
  </v-layout>
</template>
<script lang="ts" setup>

  import AdminMenu from "@/components/admin/AdminMenu.vue";
</script>