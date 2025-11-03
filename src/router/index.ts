import {createRouter, createWebHistory} from 'vue-router'
import UserHome from "../views/end_user/components/UserHome.vue";
import pages from "./pages.ts";
import UserLogin from "../views/auth/UserLogin.vue";
import UserRegister from "../views/auth/UserRegister.vue";
import RegisterParkingLotForm from "../views/parking_lot/RegisterParkingLotForm.vue";
import AdminLogin from "../views/admin/auth/AdminLogin.vue";
import AdminLayout from "../views/admin/AdminLayout.vue";
import AdminHome from "../views/admin/auth/AdminHome.vue";
import ParkingLotManagement from "../views/admin/parking_lot/ParkingLotManagement.vue";
import BookingTicket from "../views/booking_ticket/BookingTicket.vue";
import TicketDetail from "../views/booking_ticket/TicketDetail.vue";
import UserLayout from "../views/end_user/UserLayout.vue";
import ParkingGraphEditor from "../views/admin/parking_graph/ParkingGraphEditor.vue";

const routes = [
    {
        component: UserLayout,
        path: "/",
        children: [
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
                ...pages.bookingTicket,
                component: BookingTicket
            },
            {
                ...pages.ticketDetail,
                component: TicketDetail
            }
        ]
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
            },
            {
                ...pages.parkingGraphEditorAdmin,
                component: ParkingGraphEditor
            }
        ]
    },
    {
        ...pages.parkingGraphEditor,
        component: ParkingGraphEditor
    }
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

export default router
