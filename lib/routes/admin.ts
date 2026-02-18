import { FaHome, FaCalendarAlt, FaUsers, FaChartLine, FaImage, FaCreditCard, FaStar, FaBell, FaTasks } from 'react-icons/fa';
import { IconType } from 'react-icons';

// Admin Routes
export const adminRoutes = {
  dashboard: '/dashboard/admin',
  bookings: '/dashboard/admin/bookings',
  services: '/dashboard/admin/services',
  reports: '/dashboard/admin/reports',
  users: '/dashboard/admin/users',
  content: '/dashboard/admin/content',
  transactions: '/dashboard/admin/transactions',
  ratings: '/dashboard/admin/ratings',
  notifications: '/dashboard/admin/notifications',
} as const;

// Admin Navigation Items
export const adminNavItems: Array<{ label: string; href: string; icon: IconType; description: string }> = [
  { label: 'Dashboard', href: adminRoutes.dashboard, icon: FaHome, description: 'Overview & Analytics' },
  { label: 'Bookings', href: adminRoutes.bookings, icon: FaCalendarAlt, description: 'Manage Appointments' },
  { label: 'Services', href: adminRoutes.services, icon: FaTasks, description: 'Services & Pricing' },
  { label: 'Users', href: adminRoutes.users, icon: FaUsers, description: 'Staff & Customers' },
  { label: 'Reports', href: adminRoutes.reports, icon: FaChartLine, description: 'Business Reports' },
  { label: 'Content', href: adminRoutes.content, icon: FaImage, description: 'Website Content' },
  { label: 'Transactions', href: adminRoutes.transactions, icon: FaCreditCard, description: 'Manage Payments' },
  { label: 'Ratings', href: adminRoutes.ratings, icon: FaStar, description: 'Customer Feedback' },
  { label: 'Notifications', href: adminRoutes.notifications, icon: FaBell, description: 'System Alerts' },
];

// Admin Router Helper
export const AdminRouter = {
  routes: adminRoutes,
  navItems: adminNavItems,

  // Helper methods for admin navigation
  goToBookings: () => adminRoutes.bookings,
  goToServices: () => adminRoutes.services,
  goToReports: () => adminRoutes.reports,
  goToUsers: () => adminRoutes.users,
  goToDashboard: () => adminRoutes.dashboard,
  goToContent: () => adminRoutes.content,
  goToTransactions: () => adminRoutes.transactions,
  goToRatings: () => adminRoutes.ratings,
  goToNotifications: () => adminRoutes.notifications,

  // Check if current path is admin route
  isAdminRoute: (path: string) => {
    return path.startsWith('/dashboard/admin');
  },

  // Get active route
  getActiveRoute: (currentPath: string) => {
    return adminNavItems.find(item => item.href === currentPath);
  },
} as const;

export default AdminRouter;
