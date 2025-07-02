import {createRouter, createWebHistory} from 'vue-router'
import UserHome from "../views/end_user/UserHome.vue";
import pages from "./pages.ts";
import UserLogin from "../views/auth/UserLogin.vue";
import UserRegister from "../views/auth/UserRegister.vue";
import RegisterParkingLotForm from "../views/parking_lot/RegisterParkingLotForm.vue";

const routes = [
    {
        ...pages.userHome,
        component: UserHome
    },
    {
        ...pages.userLogin,
        component: UserLogin
    },
    {
        ...pages.userRegister,
        component: UserRegister
    },
    {
        ...pages.registerParkingLot,
        component: RegisterParkingLotForm
    }
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

export default router
