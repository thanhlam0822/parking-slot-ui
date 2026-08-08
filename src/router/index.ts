import { createRouter, createWebHistory } from 'vue-router';
import pages from './pages.ts';
import AdminLayout from '../views/admin/AdminLayout.vue';
import AdminHome from '../views/admin/auth/AdminHome.vue';
import ParkingGraphEditor from '../views/admin/parking_graph/ParkingGraphEditor.vue';
import { isTokenExpired } from '../utils/jwt.ts';
import { useAuth } from '../store/useAuth.ts';
import AdminLogin from '../views/admin/auth/AdminLogin.vue';
import AdminRegister from '../views/admin/auth/AdminRegister.vue';
import constants from '../utils/constants.ts';
import RegisterParkingLot from '../views/admin/parking_lot/RegisterParkingLot.vue';
import ParkingLot from '../views/admin/parking_lot/ParkingLot.vue';
import ApprovalParkingLot from '../views/admin/parking_lot/ApprovalParkingLot.vue';
import ApprovalParkingLotDetail from '../views/admin/parking_lot/ApprovalParkingLotDetail.vue';

const routes = [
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
        ...pages.parkingGraphEditorAdmin,
        component: ParkingGraphEditor,
      },
      {
        ...pages.registerParkingLot,
        component: RegisterParkingLot,
      },
      {
        ...pages.ownerParkingLot,
        component: ParkingLot,
      },
      {
        ...pages.approvalParkingLot,
        component: ApprovalParkingLot,
      },
      {
        ...pages.approvalParkingLotDetail,
        component: ApprovalParkingLotDetail,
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