<template>
  <v-app>
    <v-main class="login-bg d-flex align-center justify-center">
      <v-card width="450" class="pa-8 rounded-lg" elevation="4">
        <div class="d-flex flex-column align-center mb-8">
          <div class="d-flex align-center mb-2">
            <v-sheet
              color="black"
              height="40"
              width="40"
              class="d-flex align-center justify-center rounded mr-3"
            >
              <span class="text-white text-h5 font-weight-bold">P</span>
            </v-sheet>
            <h1 class="text-h4 font-weight-bold">QUẢN LÝ BÃI XE</h1>
          </div>
        </div>

        <v-form ref="form" @submit.prevent="submit" validate-on="submit">
          <v-text-field
            v-model="username"
            label="Tên đăng nhập"
            prepend-inner-icon="mdi-account-outline"
            variant="outlined"
            density="comfortable"
            color="black"
            class="mb-2"
            :rules="usernameRules"
          />

          <v-text-field
            v-model="password"
            label="Mật khẩu"
            type="password"
            prepend-inner-icon="mdi-lock-outline"
            variant="outlined"
            density="comfortable"
            color="black"
            class="mb-4"
            :rules="passwordRules"
          />

          <v-btn
            color="black"
            size="large"
            block
            flat
            class="text-capitalize font-weight-bold mb-4"
            @click="submit"
            :loading="isLoading"
          >
            Đăng nhập
          </v-btn>

          <div class="d-flex justify-space-between">
            <div class="text-body-2">
              <span class="text-black">Chưa có tài khoản?</span>
              <router-link :to="pages.adminRegister.path" class="text-black font-weight-bold">
                Đăng kí ngay
              </router-link>
            </div>
            <div>
              <a href="#" class="text-body-2 text-black font-weight-medium forgot-pw">
                Quên mật khẩu?
              </a>
            </div>
          </div>
        </v-form>
      </v-card>
    </v-main>
  </v-app>
  <div></div>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import AuthApi from '@/api/auth-api.ts';
  import { useAuth } from '@/store/useAuth.js';
  import { useRouter } from 'vue-router';
  import pages from '@/router/pages.ts';
  import { useToastStore } from '@/store/toast.js';
  import { getHomeByRole } from '@/utils/route-helper.ts';

  const auth = useAuth();
  const router = useRouter();
  const toastStore = useToastStore();

  const username = ref('');
  const password = ref('');
  const form = ref();
  const isLoading = ref(false);

  const usernameRules = ref([(v: string) => !!v || 'Vui lòng nhập tên đăng nhập']);

  const passwordRules = ref([(v: string) => !!v || 'Vui lòng nhập mật khẩu']);

  const submit = async () => {
    const { valid } = await form.value.validate();
    if (valid) {
      await login();
    }
  };

  async function login() {
    try {
      isLoading.value = true;
      const res = await AuthApi.login(username.value, password.value);
      const rawToken = res.data;

      auth.getTokenInformation(rawToken);

      if (auth.user?.role !== 'ADMIN' && auth.user?.role !== 'OWNER') {
        auth.user = null;
        toastStore.triggerToast('Tài khoản không có quyền truy cập hệ thống!', 'error');
        return;
      }

      auth.setToken(rawToken);
      await auth.fetchUserProfile();
      await router.push(getHomeByRole(auth.user?.role));
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || 'Đăng nhập thất bại, vui lòng thử lại!';
      toastStore.triggerToast(errorMessage, 'error');
    } finally {
      isLoading.value = false;
    }
  }
</script>

<style scoped lang="scss">
  .login-bg {
    background-color: #ffffff;
    position: relative;
    overflow: hidden;
  }

  .login-bg::before,
  .login-bg::after {
    content: '';
    position: absolute;
    width: 50vw;
    height: 50vw;
    border: 1px solid #e0e0e0;
    transform: rotate(45deg);
    z-index: 0;
  }

  .login-bg::before {
    top: -25vw;
    right: -25vw;
  }

  .login-bg::after {
    bottom: -25vw;
    left: -25vw;
  }

  .v-card {
    z-index: 1;
  }

  .forgot-pw {
    text-decoration: none;
  }

  .forgot-pw:hover {
    text-decoration: underline;
  }
</style>