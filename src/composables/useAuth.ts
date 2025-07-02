import {defineStore} from 'pinia'
import {ref, computed} from 'vue'
import constants from "../utils/constants.ts";

const USER_TOKEN_KEY = constants.USER_TOKEN_KEY;
export const useAuth = defineStore('auth', () => {
    const token = ref<string>('')

    const isLoggedIn = computed(() => !!token.value)

    const authHeader = computed(() => ({
        Authorization: `Bearer ${token.value}`,
    }))

    function setToken(newToken: string) {
        token.value = newToken
        localStorage.setItem(USER_TOKEN_KEY, newToken)
    }

    function loadToken() {
        const saved = localStorage.getItem(USER_TOKEN_KEY)
        if (saved) token.value = saved
    }

    function logout() {
        token.value = ''
        localStorage.removeItem(USER_TOKEN_KEY)
    }

    return {
        setToken,
        loadToken,
        logout,
    }
})
