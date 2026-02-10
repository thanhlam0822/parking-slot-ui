import {createRouter, createWebHistory} from 'vue-router'
import pages from "./pages.ts";
import AdminLayout from "../views/admin/AdminLayout.vue";
import AdminHome from "../views/admin/auth/AdminHome.vue";
import ParkingLotManagement from "../views/admin/parking_lot/ParkingLotManagement.vue";
import ParkingGraphEditor from "../views/admin/parking_graph/ParkingGraphEditor.vue";
import {isTokenExpired} from "../utils/jwt.ts";
import {useAuth} from "../store/useAuth.ts";
import AdminLogin from "../views/admin/auth/AdminLogin.vue";

const routes = [
    // {
    //     component: UserLayout,
    //     path: "/",
    //     children: [
    //         {
    //             ...pages.userHome,
    //             component: UserHome
    //         },
    //
    //         {
    //             ...pages.userLogin,
    //             component: UserLogin
    //         },
    //         {
    //             ...pages.userRegister,
    //             component: UserRegister
    //         },
    //         {
    //             ...pages.registerParkingLot,
    //             component: RegisterParkingLotForm
    //         },
    //         {
    //             ...pages.adminLogin,
    //             component: AdminLogin
    //         },
    //         {
    //             ...pages.bookingTicket,
    //             component: BookingTicket
    //         },
    //         {
    //             ...pages.ticketDetail,
    //             component: TicketDetail
    //         }
    //     ]
    // },
    {
        path: '/',
        redirect: pages.adminLogin.path
    },
    {
        ...pages.adminLogin,
        component: AdminLogin,
        meta: {public: true}
    },
    {
        ...pages.adminLayout,
        component: AdminLayout,
        meta: {public: false},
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

router.beforeEach(async (to) => {
    const auth = useAuth();
    const token = auth.token;
    if (to.meta.public) return true;

    if (!token || isTokenExpired(token)) {
        return pages.adminLogin.path;
    }
    return true;
})

export default router
