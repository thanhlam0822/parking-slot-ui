<template>
  <v-app>
    <v-main>
      <router-view v-slot="{ Component }">
        <keep-alive :include="cachedComponents">
          <component :is="Component"/>
        </keep-alive>
      </router-view>
    </v-main>
    <v-bottom-navigation app>
      <user-menu/>
    </v-bottom-navigation>
  </v-app>
  <user-menu/>
</template>
<script setup lang="ts">
  import UserMenu from "@/views/end_user/components/UserMenu.vue";
  import {ref} from "vue";

  const cachedComponents = ref(['UserHome'])
</script>
<style scoped lang="scss">

</style>