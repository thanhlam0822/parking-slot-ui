import pages from '@/router/pages';

export interface MenuItem {
  title?: string;
  icon?: string;
  to?: string;
  roles?: string[];
  header?: string;
}

export const menuItems: MenuItem[] = [
  {
    title: 'Trang chủ',
    icon: 'mdi-home-outline',
    to: pages.adminHome?.path,
    roles: ['OWNER']
  },
  {
    title: 'Trang chủ',
    icon: 'mdi-home-outline',
    to: pages.systemAdminHome?.path, // '/admin'
    roles: ['ADMIN'],
  },
  // CHỨC NĂNG DÀNH CHO OWNER
  {
    header: 'Chức năng chủ bãi đỗ',
    roles: ['OWNER'],
  },
  {
    title: 'Đăng ký bãi đỗ mới',
    icon: 'mdi-file-document-plus-outline',
    to: pages.registerParkingLot?.path,
    roles: ['OWNER'],
  },
  {
    title: 'Bãi đỗ của tôi',
    icon: 'mdi-parking',
    to: pages.ownerParkingLot?.path,
    roles: ['OWNER'],
  },

  // CHỨC NĂNG DÀNH CHO ADMIN
  {
    header: 'Chức năng quản trị viên',
    roles: ['ADMIN'],
  },
  {
    title: 'Phê duyệt bãi đỗ xe',
    icon: 'mdi-check-decagram-outline',
    to: pages.approvalParkingLot?.path,
    roles: ['ADMIN'],
  },
  // {
  //   title: 'Quản lý tất cả bãi đỗ',
  //   icon: 'mdi-parking',
  //   to: pages.parkingLotManagement?.path,
  //   roles: ['ADMIN'],
  // },
];

export const footerItems: MenuItem[] = [
  // { title: 'Trợ giúp', icon: 'mdi-information-outline' },
];