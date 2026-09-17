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
import Forbidden from '../views/Forbidden.vue';
import { getHomeByRole } from '../utils/route-helper.ts';
import SystemAdminHome from '../views/admin/auth/SystemAdminHome.vue';

const routes = [
  {
    path: '/',
    redirect: pages.adminLogin.path,
  },
  {
    ...pages.forbidden,
    component: Forbidden,
    meta: { public: false },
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
      {
        ...pages.systemAdminHome,
        component: SystemAdminHome,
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
      return getHomeByRole(auth.user?.role);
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
      return {
        path: pages.adminLogin.path,
        query: { redirect: to.fullPath },
      };
    }
    return true;
  }

  const requiredRoles = to.meta.roles as string[] | undefined;

  if (requiredRoles?.length) {
    const userRole = auth.user?.role || '';

    if (to.path === pages.forbidden.path) {
      return true;
    }

    if (!requiredRoles.includes(userRole)) {
      return {
        path: pages.forbidden.path,
        query: { from: to.fullPath },
      };
    }
  }

  return true;
});

export default router;