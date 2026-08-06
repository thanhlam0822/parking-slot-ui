import { createRouter, createWebHistory } from 'vue-router';
import pages from './pages.ts';
import AdminLayout from '../views/admin/AdminLayout.vue';
import AdminHome from '../views/admin/auth/AdminHome.vue';
import ParkingLotManagement from '../views/admin/parking_lot/ParkingLotManagement.vue';
import ParkingGraphEditor from '../views/admin/parking_graph/ParkingGraphEditor.vue';
import { isTokenExpired } from '../utils/jwt.ts';
import { useAuth } from '../store/useAuth.ts';
import AdminLogin from '../views/admin/auth/AdminLogin.vue';
import AdminRegister from '../views/admin/auth/AdminRegister.vue';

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
    redirect: pages.adminLogin.path,
  },
  {
    ...pages.adminLogin,
    component: AdminLogin,
    meta: { public: true },
  },
  {
    ...pages.adminRegister,
    component: AdminRegister,
    meta: { public: true },
  },
  {
    ...pages.adminLayout,
    component: AdminLayout,
    meta: { public: false },
    children: [
      {
        ...pages.adminHome,
        component: AdminHome,
      },
      {
        ...pages.parkingLotManagement,
        component: ParkingLotManagement,
      },
      {
        ...pages.parkingGraphEditorAdmin,
        component: ParkingGraphEditor,
      },
    ],
  },
  {
    ...pages.parkingGraphEditor,
    component: ParkingGraphEditor,
    meta: { public: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to) => {
  const auth = useAuth();
  const token = auth.token;

  if (to.meta.public) {
    if (token && !isTokenExpired(token) && to.path === pages.adminLogin.path) {
      return pages.adminHome.path;
    }
    return true;
  }

  if (!token || isTokenExpired(token)) {
    if (token) {
      auth.setToken('');
      auth.userInfo = null;
      auth.user = null;
      localStorage.removeItem(constants.USER_TOKEN_KEY);
    }

    if (to.path !== pages.adminLogin.path) {
      return pages.adminLogin.path;
    }
  }

  return true;
});

export default router;