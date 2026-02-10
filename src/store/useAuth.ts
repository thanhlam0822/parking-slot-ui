import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import constants from '../utils/constants.ts';
import { jwtDecode } from 'jwt-decode';
import { useRouter } from 'vue-router';
import pages from '../router/pages.ts';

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

    function setToken(newToken: string) {
      token.value = newToken;
      localStorage.setItem(USER_TOKEN_KEY, newToken);
    }

    function loadToken() {
      const saved = localStorage.getItem(USER_TOKEN_KEY);
      if (saved) token.value = saved;
    }

    function logout() {
      token.value = '';
      localStorage.removeItem(USER_TOKEN_KEY);
      router.push(pages.adminLogin.path).then();
    }

    const getTokenInformation = () => {
      if (!token.value) return;
      user.value = jwtDecode(token.value);
    };
    return {
      setToken,
      loadToken,
      logout,
      user,
      getTokenInformation,
      token,
    };
  },
  {
    persist: true,
  },
);
