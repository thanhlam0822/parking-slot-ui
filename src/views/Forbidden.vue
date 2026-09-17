<template>
  <v-container class="fill-height">
    <v-row justify="center" align="center">
      <v-col cols="12" md="6" class="text-center">
        <v-icon size="120" color="error">mdi-shield-lock-outline</v-icon>

        <h1 class="text-h4 mt-4 font-weight-bold">403 — Không có quyền</h1>

        <p class="text-body-1 mt-2 text-grey-darken-1">Bạn không có quyền truy cập trang này.</p>

        <p v-if="from" class="text-caption text-grey">
          Đường dẫn:
          <code>{{ from }}</code>
        </p>

        <div class="d-flex ga-2 justify-center mt-6">
          <v-btn color="primary" prepend-icon="mdi-home" @click="goHome">Về trang chủ</v-btn>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useAuth } from '@/store/useAuth';
  import { getHomeByRole } from '@/utils/route-helper.ts';

  const route = useRoute();
  const router = useRouter();
  const auth = useAuth();

  const from = computed(() => route.query.from as string | undefined);

  const goHome = () => {
    router.push(getHomeByRole(auth.user?.role));
  };
</script>