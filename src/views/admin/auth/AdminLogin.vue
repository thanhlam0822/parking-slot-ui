<template>
  <v-app>
    <v-main class="login-bg d-flex align-center justify-center">
      <v-container class="text-center" style="max-width: 400px;">
        <v-icon size="80" color="white" class="mb-6">
          mdi-car-back
        </v-icon>
        <v-form ref="form">
          <v-text-field
              v-model="username"
              label="USERNAME"
              prepend-inner-icon="mdi-account-outline"
              variant="outlined"
              class="mb-4 white-input"
              :rules="requiredRule"
          />

          <v-text-field
              v-model="password"
              label="PASSWORD"
              type="password"
              prepend-inner-icon="mdi-lock-outline"
              variant="outlined"
              class="mb-6 white-input"
              :rules="requiredRule"
          />

          <v-btn
              color="white"
              class="text-primary font-weight-bold mb-2"
              block
              @click="submit"
          >
            LOGIN
          </v-btn>
        </v-form>
      </v-container>
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
  import {ref} from 'vue'
  import constants from "@/utils/constants.js";
  import AuthApi from "@/api/auth-api.ts";
  import {useAuth} from "@/composables/useAuth.ts";
  import {useRouter} from "vue-router";
  import pages from "@/router/pages.ts";

  const auth = useAuth();
  const username = ref('')
  const password = ref('')
  const form = ref();
  const router = useRouter();
  const submit = async () => {
    const {valid} = await form.value.validate();
    if (valid) {
      await login();
    }
  }
  const requiredRule = ref([
    (v: string) => !!v || constants.FIELD_REQUIRED,
  ])

  async function login() {
    const token = await AuthApi.login(username.value, password.value);
    auth.setToken(token);
    await auth.fetchCurrentUser();
    redirectAfterLogin();
  }

  function redirectAfterLogin() {
    if (auth.user.role === 'ADMIN') {
      router.push(pages.adminHome.path);
    }
  }

</script>

<style scoped lang="scss">
  .login-bg {
    background: linear-gradient(to right, rgb(78, 84, 200), rgb(143, 148, 251)); /* blue-800 */
    height: 100vh;
  }

  .white-input {
    :deep(.v-input__control) {
      color: white !important;
      border-color: white !important;
    }
  }

  :deep(input:-webkit-autofill) {
    -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
    -webkit-text-fill-color: white !important;
    transition: background-color 5000s ease-in-out 0s;
    caret-color: inherit;
    background-color: transparent !important;
  }
</style>
