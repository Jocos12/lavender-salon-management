import api from '@/lib/api';

export interface RevenueChartDto {
  date: string;
  revenue: number;
  bookings: number;
}

export interface ServicePerformanceDto {
  id: number;
  serviceName: string;
  category: string;
  revenue: number;
  bookingCount: number;
  avgDuration: number;
  profitMargin: number;
  rank: number;
}

export interface StylistPerformanceDto {
  id: number;
  name: string;
  avatar?: string;
  totalRevenue: number;
  avgRating: number;
  bookingCount: number;
  cancelledCount: number;
  completedCount: number;
  specialties: string[];
  rank: number;
}

export interface BookingAnalyticsDto {
  total: number;
  completed: number;
  pending: number;
  cancelled: number;
  noShows: number;
  completedPercentage: number;
  pendingPercentage: number;
  cancelledPercentage: number;
  noShowPercentage: number;
}

export interface CustomerInsightDto {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  vipCustomers: number;
  satisfactionScore: number;
  churnRate: number;
  avgLifetimeValue: number;
}

export interface CashierActivityDto {
  cashierId: number;
  cashierName: string;
  totalCashIn: number;
  manualPayments: number;
  cardPayments: number;
  mobilePayments: number;
  totalCollected: number;
  expectedAmount: number;
  variance: number;
  transactionCount: number;
}

export interface DailyClosureDto {
  id: number;
  date: string;
  cashierId: number;
  cashierName: string;
  openingBalance: number;
  closingBalance: number;
  totalSales: number;
  totalExpenses: number;
  variance: number;
  status: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalBookings: number;
  totalServices: number;
  stylistCount: number;
}

export async function fetchRevenueChart(from?: string, to?: string): Promise<RevenueChartDto[]> {
  const params: Record<string, string> = {};
  if (from) params.from = from;
  if (to) params.to = to;
  const res = await api.get<RevenueChartDto[]>('/reports/revenue', { params });
  return res.data;
}

export async function fetchServicePerformance(): Promise<ServicePerformanceDto[]> {
  const res = await api.get<ServicePerformanceDto[]>('/reports/service-performance');
  return res.data;
}

export async function fetchStylistPerformance(): Promise<StylistPerformanceDto[]> {
  const res = await api.get<StylistPerformanceDto[]>('/reports/stylist-performance');
  return res.data;
}

export async function fetchBookingAnalytics(): Promise<BookingAnalyticsDto> {
  const res = await api.get<BookingAnalyticsDto>('/reports/booking-analytics');
  return res.data;
}

export async function fetchCustomerInsights(): Promise<CustomerInsightDto> {
  const res = await api.get<CustomerInsightDto>('/reports/customer-insights');
  return res.data;
}

export async function fetchCashierActivities(): Promise<CashierActivityDto[]> {
  const res = await api.get<CashierActivityDto[]>('/reports/cashier-activities');
  return res.data;
}

export async function fetchDailyClosures(from?: string, to?: string): Promise<DailyClosureDto[]> {
  const params: Record<string, string> = {};
  if (from) params.from = from;
  if (to) params.to = to;
  const res = await api.get<DailyClosureDto[]>('/reports/daily-closures', { params });
  return res.data;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const res = await api.get<DashboardStats>('/reports/dashboard-stats');
  return res.data;
}
