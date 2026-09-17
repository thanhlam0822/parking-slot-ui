const APPROVAL_PATH = '/admin/approval-parking-lot';
const pages = {
  forbidden: { name: 'Forbidden', path: '/forbidden' },
  adminLogin: { name: 'Admin login', path: '/login' },
  adminLayout: { name: 'Admin Layout', path: '/admin' },
  adminHome: { name: 'Admin home', path: '/admin/home', meta: { title: 'Trang chủ' } },
  adminRegister: { name: 'Admin register', path: '/register' },
  parkingLotManagement: { name: 'Parking Lot Management', path: '/admin/parking-lot-management' },
  parkingGraphEditorAdmin: {
    name: 'Parking Graph Editor Admin',
    path: '/admin/parking-graph-editor/:id',
  },
  parkingGraphEditor: { name: 'Parking Graph Editor', path: '/parking-graph-editor/:id' },
  registerParkingLot: {
    name: 'Register Parking Lot Management',
    path: '/admin/register-parking-lot',
    meta: { title: 'Đăng ký bãi đỗ mới' },
  },
  ownerParkingLot: {
    name: 'Owner Parking Lot',
    path: '/admin/owner-parking-lot',
    meta: { title: 'Bãi đỗ của tôi' },
  },
  approvalParkingLot: {
    name: 'Approval Parking Lot',
    path: APPROVAL_PATH,
    meta: { title: 'Phê duyệt bãi đỗ xe', roles: ['ADMIN'] },
  },
  approvalParkingLotDetail: {
    name: 'Approval Parking Lot Detail',
    path: '/admin/approval-parking-lot-detail/:id',
    meta: {
      title: 'Chi tiết bãi đỗ xe',
      showBack: true,
      backPath: APPROVAL_PATH,
      roles: ['ADMIN'],
    },
  },
  systemAdminHome: {
    name: 'System Admin Home',
    path: '/admin/system-dashboard',
    meta: {
      title: 'Quản trị hệ thống',
      roles: ['ADMIN'],
    },
  },
};

export default pages;
