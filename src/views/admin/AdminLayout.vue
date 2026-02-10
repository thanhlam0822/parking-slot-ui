<template>
  <v-layout class="rounded rounded-md h-screen">
    <v-navigation-drawer v-model="drawer" :rail="isRail" permanent @click="isRail = false">
      <admin-menu :rail="isRail" @collapsed-evt="collapsedEvt" />

      <template v-slot:append>
        <div class="pa-2">
          <v-btn
            block
            :icon="isRail ? 'mdi-chevron-right' : 'mdi-chevron-left'"
            variant="text"
            @click.stop="isRail = !isRail"
          ></v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <v-app-bar border="b" flat>
      <v-app-bar-title>{{ auth.user.email }}</v-app-bar-title>
      <template v-slot:append>
        <v-btn color="error" variant="text" prepend-icon="mdi-logout" @click="auth.logout()">
          Đăng xuất
        </v-btn>
      </template>
    </v-app-bar>

    <v-main>
      <v-container fluid>
        <router-view />
      </v-container>
    </v-main>
  </v-layout>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import AdminMenu from '@/components/admin/AdminMenu.vue';
  import { useAuth } from '@/store/useAuth';

  const drawer = ref(true);
  const isRail = ref(false);
  const auth = useAuth();

  const collapsedEvt = () => {
    isRail.value = !isRail.value;
  };
</script>
