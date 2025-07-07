import {createRouter, createWebHistory} from 'vue-router'
import UserHome from "../views/end_user/UserHome.vue";
import pages from "./pages.ts";
import UserLogin from "../views/auth/UserLogin.vue";
import UserRegister from "../views/auth/UserRegister.vue";
import RegisterParkingLotForm from "../views/parking_lot/RegisterParkingLotForm.vue";
import AdminLogin from "../views/admin/auth/AdminLogin.vue";
import AdminLayout from "../views/admin/AdminLayout.vue";
import AdminHome from "../views/admin/auth/AdminHome.vue";
import ParkingLotManagement from "../views/admin/parking_lot/ParkingLotManagement.vue";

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
    },
    {
        ...pages.adminLogin,
        component: AdminLogin
    },
    {
        ...pages.adminLayout,
        component: AdminLayout,
        children: [
            {
                ...pages.adminHome,
                component: AdminHome
            },
            {
                ...pages.parkingLotManagement,
                component: ParkingLotManagement
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

export default router
