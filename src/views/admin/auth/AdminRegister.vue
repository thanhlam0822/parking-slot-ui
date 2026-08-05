<template>
  <v-container class="fill-height d-flex align-center justify-center">
    <v-card width="450" class="pa-6 rounded-lg elevation-4">
      <div class="d-flex align-center justify-center mb-4">
        <v-sheet
          color="black"
          width="40"
          height="40"
          class="d-flex align-center justify-center rounded-lg mr-3 font-weight-bold text-h5 text-white"
        >
          P
        </v-sheet>
        <div class="font-weight-black" style="font-size: 25px">ĐĂNG KÝ TÀI KHOẢN</div>
      </div>

      <div class="d-flex flex-column align-center mb-6">
        <v-avatar
          size="90"
          color="grey-lighten-3"
          class="cursor-pointer border-sm position-relative"
          @click="triggerAvatarUpload"
        >
          <v-img v-if="avatarPreview" :src="avatarPreview" cover></v-img>
          <v-icon v-else size="40" color="grey-darken-1">mdi-plus</v-icon>
        </v-avatar>
        <span class="text-body-2 text-grey-darken-2 mt-2">Chọn ảnh đại diện</span>
        <input
          ref="avatarInput"
          type="file"
          accept="image/*"
          class="d-none"
          @change="onAvatarSelected"
        />
      </div>

      <v-form ref="registerForm" v-model="isFormValid" lazy-validation>
        <v-text-field
          v-model="formData.name"
          :rules="rules.name"
          prepend-inner-icon="mdi-account-outline"
          placeholder="Họ và tên"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          color="black"
        />

        <v-text-field
          v-model="formData.email"
          :rules="rules.email"
          prepend-inner-icon="mdi-email-outline"
          placeholder="Email đăng nhập"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          color="black"
          type="email"
        />

        <v-text-field
          v-model="formData.password"
          :rules="rules.password"
          prepend-inner-icon="mdi-lock-outline"
          placeholder="Mật khẩu"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          color="black"
          type="password"
        />

        <v-text-field
          v-model="formData.phoneNumber"
          :rules="rules.phoneNumber"
          prepend-inner-icon="mdi-cellphone"
          placeholder="Số điện thoại"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          color="black"
          type="tel"
        />

        <v-text-field
          v-model="formData.birthday"
          prepend-inner-icon="mdi-calendar-month-outline"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          color="black"
          type="date"
        />
        {{ formData.gender }}
        <v-select
          v-model="formData.gender"
          :items="genderOptions"
          item-title="title"
          item-value="value"
          prepend-inner-icon="mdi-gender-male-female"
          variant="outlined"
          density="comfortable"
          class="mb-2"
          color="black"
        />

        <v-text-field
          v-model="formData.address"
          prepend-inner-icon="mdi-home-outline"
          placeholder="Địa chỉ thường trú"
          variant="outlined"
          density="comfortable"
          class="mb-4"
          color="black"
        />

        <v-btn
          color="black"
          block
          size="large"
          class="text-none font-weight-bold text-body-1 py-3 mb-4 rounded"
          @click="handleRegister"
          :loading="loading"
        >
          Đăng Ký Ngay
        </v-btn>
      </v-form>

      <div class="text-center text-body-2 text-grey-darken-3">
        Đã có tài khoản?
        <router-link
          :to="pages.adminLogin.path"
          class="text-decoration-underline text-black font-weight-bold"
        >
          Đăng nhập ngay
        </router-link>
      </div>
    </v-card>
  </v-container>
</template>

<script setup>
  import { reactive, ref } from 'vue';
  import pages from '@/router/pages.js';
  import AuthApi from '@/api/auth-api.js';
  import { useToastStore } from '@/store/toast.js';
  import { useRouter } from 'vue-router';

  const toastStore = useToastStore();
  const router = useRouter();

  const registerForm = ref(null);
  const avatarInput = ref(null);

  const isFormValid = ref(false);
  const loading = ref(false);
  const avatarPreview = ref(null);

  const formData = reactive({
    name: '',
    email: '',
    password: '',
    phoneNumber: '',
    birthday: '',
    gender: 'MALE',
    address: '',
    avatarFile: null,
  });

  const genderOptions = [
    { title: 'Nam', value: 'MALE' },
    { title: 'Nữ', value: 'FEMALE' },
    { title: 'Khác', value: 'OTHER' },
  ];

  const rules = {
    name: [
      (v) => !!v || 'Vui lòng nhập họ và tên',
      (v) => v.length >= 2 || 'Họ và tên tối thiểu phải có 2 ký tự',
    ],
    email: [
      (v) => !!v || 'Vui lòng nhập email đăng nhập',
      (v) => /.+@.+\..+/.test(v) || 'Email không đúng định dạng (VD: example@gmail.com)',
    ],
    password: [
      (v) => !!v || 'Vui lòng nhập mật khẩu',
      (v) => v.length >= 6 || 'Mật khẩu bảo mật phải có ít nhất 6 ký tự',
    ],
    phoneNumber: [
      (v) => !!v || 'Vui lòng nhập số điện thoại liên hệ',
      (v) => /(0[3|5|7|8|9])+([0-9]{8})\b/.test(v) || 'Số điện thoại không hợp lệ',
    ],
  };

  const triggerAvatarUpload = () => {
    avatarInput.value.click();
  };

  const onAvatarSelected = (event) => {
    const file = event.target.files[0];
    if (file) {
      formData.avatarFile = file;
      avatarPreview.value = URL.createObjectURL(file);
    }
  };

  const handleRegister = async () => {
    const { valid } = await registerForm.value.validate();

    if (!valid) return;
    await registerOwner();
  };

  const registerOwner = async () => {
    try {
      loading.value = true;
      const userPayload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phoneNumber: formData.phoneNumber,
        birthday: formData.birthday,
        gender: formData.gender,
        address: formData.address,
      };

      await AuthApi.registerOwner(userPayload);
      toastStore.triggerToast('Đăng ký thành công! Đang chuyển hướng...', 'success');

      setTimeout(() => {
        router.push(pages.adminLogin.path);
      }, 1500);
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!';
      toastStore.triggerToast(serverMessage, 'error');
    } finally {
      loading.value = false;
    }
  };
</script>