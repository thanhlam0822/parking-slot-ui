import pages from '@/router/pages';

export function getHomeByRole(role?: string): string {
  switch (role) {
    case 'ADMIN':
      return pages.systemAdminHome.path;
    case 'OWNER':
      return pages.adminHome.path;
    default:
      return pages.adminLogin.path;
  }
}