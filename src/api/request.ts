import axios from 'axios';
// import router from "../router";
// import {getToken} from "@/service/storage";
// import {useAuth} from "@/composables/use-auth";

const API_URL = import.meta.env.VITE_APP_API_URL

const Request = (baseURL: any) => {
    const timeout = 1000 * 60 * 5;
    const request = axios.create({
        baseURL: baseURL,
        timeout: timeout,
        withCredentials: true,
    });

    request.interceptors.request.use(function (config) {
        // if (!config.headers['Authorization']) {
        //     const token = getToken();
        //     if (token) {
        //         config.headers['Authorization'] = `Bearer ${token}`
        //     }
        // }
        return config;
    }, function (error) {
        return Promise.reject(error instanceof Error ? error : new Error(String(error)));
    });

    request.interceptors.response.use(response => {
        return response;
    }, async error => {
        // if (error.response?.status == 401
        //     && router.currentRoute.value.path !== "/login"
        //     && router.currentRoute.value.path !== "/staff/login") {
        //     const auth = useAuth()
        //     await auth.logout()
        // }
        return Promise.reject(error instanceof Error ? error : new Error(String(error)));
    });
    return request;
}
const request = Request(API_URL);
export default request;