<template>
  <div class="login-container">
    <div class="title">
      <v-img class="parking-lot-icon" src="./src/assets/icons/parking-lot-icon4.png"/>
    </div>
    <v-form ref="form">
      <v-container>
        <v-field-label class="custom-label">
          E-Mail
        </v-field-label>
        <v-text-field
            class="custom-field"
            v-model="formData.email"
            :rules="emailRule"
            variant="underlined"
            required
        />
        <v-field-label class="custom-label">
          Password
        </v-field-label>
        <v-text-field
            type="password"
            class="custom-field"
            v-model="formData.password"
            :rules="passwordRule"
            variant="underlined"
            required
        />
        <v-btn class="login-btn" color="#4697FD" @click="submit">
          Login
        </v-btn>
        <div class="form-footer">
          <p>
            <span>Don't have an account yet?</span>
            <span class="sign-up-href" @click="navigateToRegisterPage">Sign up</span>
          </p>
          <p class="forgot-password-href">
            Forgot password
          </p>
        </div>
      </v-container>
    </v-form>
  </div>
</template>
<script setup lang="ts">
  import {ref} from 'vue';
  import constants from "../../utils/constants.ts";
  import {useRouter} from "vue-router";
  import pages from "../../router/pages.ts";
  import AuthApi from "../../api/auth-api.ts";
  import {useAuth} from "@/composables/useAuth.ts";

  const auth = useAuth();
  const router = useRouter();
  const formData = ref({
    email: '',
    password: ''
  });
  const form = ref();

  const emailRule = ref([
    (v: string) => {
      if (!v) return constants.EMAIL_REQUIRED;
      if (!constants.EMAIL_REGREX.test(v)) return constants.INVALID_EMAIL;
      return true
    }
  ])

  const passwordRule = ref([
    (v: string) => !!v || constants.PASSWORD_REQUIRED,
  ])

  async function submit() {
    const {valid} = await form.value.validate();
    if (valid) {
      await login();
      navigateToHomePage();
    }
  }

  async function login() {
    const token = await AuthApi.login(formData.value.email, formData.value.password);
    auth.setToken(token);
  }

  function navigateToRegisterPage() {
    router.push(pages.userRegister.path);
  }

  function navigateToHomePage() {
    router.push(pages.userHome.path);
  }
</script>
<style scoped lang="scss">

  .login-container {
    //background: linear-gradient(45deg, rgb(142, 197, 252) 0%, rgb(141, 211, 255) 25%, rgb(161, 216, 255) 50%, rgb(193, 210, 255) 75%, rgb(224, 195, 255) 100%);
    padding: 0 15px;
    height: 100vh;
    text-align: center;

    .title {
      padding-top: 70px;
      padding-bottom: 40px;
      font-size: 40px;
      font-weight: bold;
      color: #3B5780;
    }

    .parking-lot-icon {
      display: block;
      margin: auto;
      width: 30%
    }

    .custom-label {
      font-weight: bold;
    }

    .custom-field {
      margin-top: 15px;
    }

    .login-btn {
      margin-top: 50px;
      border-radius: 10px;
      width: 100%;
      height: 45px;
    }

    .form-footer {
      text-align: left;
      margin-top: 50px;

      p {
        font-weight: bold;
      }

      .sign-up-href {
        margin-top: 10px;
        color: #1a0dab;
        cursor: pointer;
        margin-left: 7px;
      }

      .sign-up-href:active {
        text-decoration: underline;
      }

      .forgot-password-href {
        margin-top: 20px;
        color: #1a0dab;
        cursor: pointer;
        text-align: center;
      }

      .forgot-password-href:active {
        text-decoration: underline;
      }
    }
  }
</style>