import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import constants from '../utils/constants.ts';
import { jwtDecode } from 'jwt-decode';
import { useRouter } from 'vue-router';
import pages from '../router/pages.ts';
import UserApi from '../api/user-api.ts';

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export interface UserProfileResponse {
  id: number;
  authId: number;
  name: string;
  phoneNumber: string;
  birthday: string;
  gender: Gender;
  address: string;
  avatarUrl: string | null;
}

interface UserInfo {
  userId: string;
  email: string;
  role: string;
}

const USER_TOKEN_KEY = constants.USER_TOKEN_KEY;

export const useAuth = defineStore(
  'auth',
  () => {
    const router = useRouter();
    const token = ref<string>('');
    const isLoggedIn = computed(() => !!token.value);

    const authHeader = computed(() => ({
      Authorization: `Bearer ${token.value}`,
    }));

    const user = ref<UserInfo | null>(null);

    const userInfo = ref<UserProfileResponse | null>(null);

    const avatar = computed(() => userInfo.value?.avatarUrl);
    const fullName = computed(() => userInfo.value?.name);
    const email = computed(() => user.value?.email);

    function setToken(newToken: string) {
      token.value = newToken;
      localStorage.setItem(USER_TOKEN_KEY, newToken);
      getTokenInformation();
    }

    function loadToken() {
      const saved = localStorage.getItem(USER_TOKEN_KEY);
      if (saved) {
        token.value = saved;
        getTokenInformation();
      }
    }

    function logout() {
      token.value = '';
      user.value = null;
      userInfo.value = null;
      localStorage.removeItem(USER_TOKEN_KEY);
      router.push(pages.adminLogin.path).then();
    }

      const getTokenInformation = (inputToken?: string) => {
        const targetToken = inputToken ?? token.value;

        if (!targetToken) {
          user.value = null;
          return;
        }

        try {
          user.value = jwtDecode<UserInfo>(targetToken);
        } catch (error) {
          console.error('Failed to decode JWT token:', error);
          user.value = null;
        }
      };

    const fetchUserProfile = async (): Promise<UserProfileResponse | null> => {
      if (!token.value) return null;
      try {
        const response = await UserApi.getMyProfile();
        const profileData = response.data?.data || response.data;
        userInfo.value = profileData;
        console.log(userInfo.value);
        return profileData;
      } catch (error) {
        console.error('Lỗi khi lấy thông tin người dùng:', error);
        throw error;
      }
    };

    return {
      setToken,
      loadToken,
      logout,
      user,
      userInfo,
      avatar,
      fullName,
      getTokenInformation,
      fetchUserProfile,
      token,
      isLoggedIn,
      authHeader,
      email,
    };
  },
  {
    persist: true,
  },
);