<template>
  <div class="login-container">
    <div class="title">
      <v-img class="parking-lot-icon" src="./src/assets/icons/parking-lot-icon3.png"/>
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
        <v-field-label class="custom-label">
          Name
        </v-field-label>
        <v-text-field
            v-model="formData.name"
            :rules="nameRule"
            class="custom-field"
            variant="underlined"
            required
        />
        <v-field-label class="custom-label">
          Phone number
        </v-field-label>
        <v-text-field
            v-model="formData.phoneNumber"
            type="number"
            class="custom-field"
            variant="underlined"
        />
        <v-field-label class="custom-label">
          Birthday
        </v-field-label>
        <date-input
            v-model="formData.birthday"
            :mobile="true"
            placeholder=""
            :display-format="format"
            class="custom-field"
            variant="underlined"/>
        <v-field-label class="custom-label">
          Gender
        </v-field-label>
        <v-select v-model="formData.gender" class="custom-field" variant="underlined" :items="['MALE','FEMALE']"/>
        <v-field-label class="custom-label">
          Address
        </v-field-label>
        <v-text-field
            v-model="formData.address"
            class="custom-field"
            variant="underlined"
        />
        <v-btn class="login-btn" color="#000" @click="submit">
          Register
        </v-btn>
        <div class="form-footer">
          <p>
            <span>Already have an account?</span>
            <span class="sign-up-href" @click="navigateToLoginPage">Login</span>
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
  import dayjs from "dayjs";
  import DateInput from "../../components/DateInput.vue";
  import AuthApi from "../../api/auth-api.ts";
  import Role from "../../enums/Role.ts";

  const router = useRouter();
  const formData = ref({
    email: '',
    password: '',
    name: '',
    phoneNumber: '',
    birthday: '',
    gender: '',
    address: '',
    avatarUrl: '',
    role: Role.USER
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

  const nameRule = ref([
    (v: string) => !!v || constants.NAME_REQUIRED,
  ])

  async function submit() {
    const {valid} = await form.value.validate();
    if (valid) {
      await register();
      navigateToLoginPage();
    }
  }

  async function register() {
    let birthday = formData.value.birthday;
    if (birthday) {
      formData.value.birthday = format(birthday);
    }
    await AuthApi.register(formData.value)
  }

  function format(date: string) {
    return dayjs(date).format(constants.DATE_FORMAT)
  }

  function navigateToLoginPage() {
    router.push(pages.userLogin.path);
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
    }
  }
</style>