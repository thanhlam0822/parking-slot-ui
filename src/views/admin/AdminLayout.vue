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

    <v-app-bar border="b" flat class="px-3">
      <div class="d-flex align-center">
        <v-tooltip v-if="route.meta?.showBack" text="Quay lại" location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon="mdi-arrow-left"
              variant="text"
              density="comfortable"
              class="mr-2 text-grey-darken-2"
              @click="handleBack"
            />
          </template>
        </v-tooltip>

        <div class="text-subtitle-1 font-weight-bold text-grey-darken-3">
          {{ currentTitle }}
        </div>
      </div>

      <v-spacer></v-spacer>

      <v-menu offset-y transition="scale-transition">
        <template v-slot:activator="{ props }">
          <div
            v-bind="props"
            class="d-flex align-center cursor-pointer pa-1 rounded-lg user-select-none hover-bg"
          >
            <v-avatar size="36" :color="auth?.avatarUrl ? undefined : 'primary'" class="mr-2">
              <v-img v-if="auth?.avatarUrl" :src="auth.avatarUrl" alt="Avatar" />
              <span v-else class="text-subtitle-2 font-weight-bold text-white">
                {{ getUserInitials(auth?.fullName) }}
              </span>
            </v-avatar>

            <div class="d-none d-sm-flex flex-column mr-1">
              <span class="text-body-2 font-weight-bold leading-tight">
                {{ auth?.fullName }}
              </span>
              <span class="text-caption text-grey" style="font-size: 11px !important">
                {{ auth?.email }}
              </span>
            </div>

            <v-icon icon="mdi-chevron-down" size="small" class="text-grey-darken-1 ml-1"></v-icon>
          </div>
        </template>

        <v-list class="mt-2" elevation="4" rounded="lg" min-width="210" density="compact">
          <v-list-item value="profile" @click="goToProfile">
            <template v-slot:prepend>
              <v-icon icon="mdi-account-outline" size="small" class="mr-n2"></v-icon>
            </template>
            <v-list-item-title class="text-body-2">Thông tin cá nhân</v-list-item-title>
          </v-list-item>

          <v-list-item value="change-password" @click="goToChangePassword">
            <template v-slot:prepend>
              <v-icon icon="mdi-lock-outline" size="small" class="mr-n2"></v-icon>
            </template>
            <v-list-item-title class="text-body-2">Đổi mật khẩu</v-list-item-title>
          </v-list-item>

          <v-list-item value="settings" @click="goToSettings">
            <template v-slot:prepend>
              <v-icon icon="mdi-cog-outline" size="small" class="mr-n2"></v-icon>
            </template>
            <v-list-item-title class="text-body-2">Cài đặt khác</v-list-item-title>
          </v-list-item>

          <v-divider class="my-1"></v-divider>

          <v-list-item value="logout" color="error" @click="auth.logout()">
            <template v-slot:prepend>
              <v-icon icon="mdi-logout" color="error" size="small" class="mr-n2"></v-icon>
            </template>
            <v-list-item-title class="text-body-2 text-error font-weight-medium">
              Đăng xuất
            </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>

    <v-main>
      <v-container fluid>
        <router-view />
      </v-container>
    </v-main>
  </v-layout>
</template>

<script lang="ts" setup>
  import { computed, ref } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import AdminMenu from '@/components/admin/AdminMenu.vue';
  import { useAuth } from '@/store/useAuth';

  const router = useRouter();
  const route = useRoute();
  const drawer = ref(true);
  const isRail = ref(false);
  const auth = useAuth();
  // Khi fetch API lấy xong thông tin bãi đỗ xe
  // route.meta.title = `Chi tiết: ${parkingLotName.value}`;
  const currentTitle = computed(() => {
    return route.meta?.title as string;
  });
  const collapsedEvt = () => {
    isRail.value = !isRail.value;
  };

  const goToProfile = () => {
    //do it later
    router.push('/profile');
  };
  const goToChangePassword = () => {
    //do it later
    // router.push('/change-password')
  };
  const goToSettings = () => {
    // starting to do when have idea
    // router.push('/settings');
  };

  const getUserInitials = (name?: string) => {
    if (!name) return 'U';
    const words = name.trim().split(' ');
    if (words.length === 1) return words[0].charAt(0).toUpperCase();
    return words[words.length - 1].charAt(0).toUpperCase();
  };

  const handleBack = () => {
    const fallbackPath = route.meta?.backPath as string;
    router.push(fallbackPath);
    // if (window.history.state?.back) {
    //   router.back();
    // } else {
    //   router.push((route.meta?.backPath as string) || '/admin/home');
    // }
  };
</script>

<style scoped>
  .cursor-pointer {
    cursor: pointer;
  }

  .user-select-none {
    user-select: none;
  }

  .hover-bg:hover {
    background-color: rgba(0, 0, 0, 0.04);
  }
</style>