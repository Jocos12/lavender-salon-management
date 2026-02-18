'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { FaChartLine, FaCalendarAlt, FaUsers, FaCut, FaDollarSign, FaArrowUp, FaPercentage, FaDownload, FaFileExcel, FaFilePdf } from 'react-icons/fa';
import PageHeader from '@/components/shared/PageHeader';
import RevenueLineChart from './components/RevenueLineChart';
import RevenueBarChart from './components/RevenueBarChart';
import ServicePerformanceSection from './components/ServicePerformanceSection';
import StylistPerformanceSection from './components/StylistPerformanceSection';
import BookingAnalyticsSection from './components/BookingAnalyticsSection';
import CustomerInsightsSection from './components/CustomerInsightsSection';
import CashierFinancialSection from './components/CashierFinancialSection';
import {
  fetchRevenueChart,
  fetchServicePerformance,
  fetchStylistPerformance,
  fetchBookingAnalytics,
  fetchCustomerInsights,
  fetchCashierActivities,
  fetchDailyClosures,
} from '@/lib/api/reports';
import { exportToExcel, exportToPDF } from '@/lib/utils/exportReports';
import type {
  RevenueChartData,
  ServicePerformance,
  StylistPerformance,
  BookingAnalytics,
  CustomerInsight,
  CashierActivity,
  DailyClosure,
} from '@/lib/types/reports';
import { useNotification } from '@/lib/context/NotificationContext';

const emptyBooking: BookingAnalytics = { total: 0, completed: 0, pending: 0, cancelled: 0, noShows: 0, completedPercentage: 0, pendingPercentage: 0, cancelledPercentage: 0, noShowPercentage: 0 };
const emptyCustomer: CustomerInsight = { totalCustomers: 0, newCustomers: 0, returningCustomers: 0, vipCustomers: 0, satisfactionScore: 0, churnRate: 0, avgLifetimeValue: 0 };

export default function AdminReportsPage() {
  const { showError, showSuccess } = useNotification();
  const [revenueData, setRevenueData] = useState<RevenueChartData[]>([]);
  const [serviceData, setServiceData] = useState<ServicePerformance[]>([]);
  const [stylistData, setStylistData] = useState<StylistPerformance[]>([]);
  const [bookingData, setBookingData] = useState<BookingAnalytics>(emptyBooking);
  const [customerData, setCustomerData] = useState<CustomerInsight>(emptyCustomer);
  const [cashierData, setCashierData] = useState<CashierActivity[]>([]);
  const [closureData, setClosureData] = useState<DailyClosure[]>([]);
  const [exporting, setExporting] = useState<'excel' | 'pdf' | null>(null);

  useEffect(() => {
    const from = new Date();
    from.setMonth(from.getMonth() - 1);
    const to = new Date();
    const params = { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
    Promise.all([
      fetchRevenueChart(params.from, params.to).then((d) => setRevenueData(d)).catch(() => {}),
      fetchServicePerformance().then((d) => setServiceData(d.map((s) => ({ ...s, serviceName: s.serviceName || s.id.toString() })))).catch(() => {}),
      fetchStylistPerformance().then((d) => setStylistData(d.map((s) => ({ ...s, avatar: s.avatar || '' })))).catch(() => {}),
      fetchBookingAnalytics().then(setBookingData).catch(() => {}),
      fetchCustomerInsights().then(setCustomerData).catch(() => {}),
      fetchCashierActivities().then(setCashierData).catch(() => {}),
      fetchDailyClosures(params.from, params.to).then((d) =>
        setClosureData(
          d.map((c) => ({
            date: c.date,
            cashierId: c.cashierId,
            cashierName: c.cashierName,
            openingBalance: c.openingBalance,
            closingBalance: c.closingBalance,
            totalSales: c.totalSales,
            totalExpenses: c.totalExpenses,
            variance: c.variance,
            status:
              c.status === 'completed' || c.status === 'pending' || c.status === 'discrepancy'
                ? c.status
                : 'completed',
          }))
        )
      ).catch(() => {}),
    ]).catch(() => showError('Failed to load reports. Please try again.'));
  }, [showError]);

  const handleExportExcel = useCallback(async () => {
    setExporting('excel');
    try {
      await exportToExcel({
        revenue: revenueData,
        services: serviceData,
        stylists: stylistData,
        bookingAnalytics: bookingData,
        customerInsight: customerData,
      });
      showSuccess('Excel report downloaded');
    } catch (e) {
      showError('Failed to export Excel');
    } finally {
      setExporting(null);
    }
  }, [revenueData, serviceData, stylistData, bookingData, customerData, showSuccess, showError]);

  const handleExportPDF = useCallback(async () => {
    setExporting('pdf');
    try {
      await exportToPDF({
        revenue: revenueData,
        services: serviceData,
        stylists: stylistData,
        bookingAnalytics: bookingData,
      });
      showSuccess('PDF report downloaded');
    } catch (e) {
      showError('Failed to export PDF');
    } finally {
      setExporting(null);
    }
  }, [revenueData, serviceData, stylistData, bookingData, showSuccess, showError]);

  // Revenue stats
  const stats = [
    { label: 'Total Revenue', value: 'RWF 1.62M', icon: FaDollarSign, color: 'bg-green-500' },
    { label: 'Total Bookings', value: '856', icon: FaCalendarAlt, color: 'bg-blue-500' },
    { label: 'Active Customers', value: '1,234', icon: FaUsers, color: 'bg-purple-500' },
    { label: 'Services Offered', value: '24', icon: FaCut, color: 'bg-orange-500' },
  ];

  const monthlyStats = [
    { label: 'Monthly Revenue', value: 'RWF 450K', icon: FaArrowUp, color: 'bg-green-500' },
    { label: 'Monthly Bookings', value: '142', icon: FaCalendarAlt, color: 'bg-blue-500' },
    { label: 'Growth Rate', value: '+12.5%', icon: FaPercentage, color: 'bg-purple-500' },
    { label: 'Avg. Booking Value', value: 'RWF 3,169', icon: FaDollarSign, color: 'bg-orange-500' },
  ];

  // Monthly revenue data for bar chart
  const monthlyRevenueData = [
    { month: 'Jul', revenue: 1200000 },
    { month: 'Aug', revenue: 1350000 },
    { month: 'Sep', revenue: 1450000 },
    { month: 'Oct', revenue: 1520000 },
    { month: 'Nov', revenue: 1600000 },
    { month: 'Dec', revenue: 1620000 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#3d2817] to-[#3d2817] text-white p-4 md:p-6 lg:p-8 mb-4 md:mb-6 rounded-lg shadow-md">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2">Reports & Analytics</h1>
            <p className="text-sm md:text-base text-gray-200">Comprehensive business insights and performance metrics</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleExportExcel}
              disabled={!!exporting}
              className="bg-white text-[#3d2817] px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold hover:bg-gray-100 transition flex items-center gap-2 text-sm md:text-base whitespace-nowrap disabled:opacity-60"
            >
              <FaFileExcel className="text-green-600" />
              <span className="hidden sm:inline">{exporting === 'excel' ? 'Exporting...' : 'Excel'}</span>
            </button>
            <button
              onClick={handleExportPDF}
              disabled={!!exporting}
              className="bg-white text-[#3d2817] px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold hover:bg-gray-100 transition flex items-center gap-2 text-sm md:text-base whitespace-nowrap disabled:opacity-60"
            >
              <FaFilePdf className="text-red-600" />
              <span className="hidden sm:inline">{exporting === 'pdf' ? 'Exporting...' : 'PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6 lg:p-8 space-y-8 md:space-y-10 lg:space-y-12">
        {/* 1. Revenue Reports Section */}
        <div className="space-y-4 md:space-y-6">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900">Revenue Reports</h2>
          
          {/* Overall Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="bg-white p-6 rounded-lg shadow-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">{stat.label}</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                    </div>
                    <div className={`${stat.color} p-3 rounded-full`}>
                      <Icon className="text-white text-2xl" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Monthly Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {monthlyStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="bg-white p-6 rounded-lg shadow-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">{stat.label}</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                    </div>
                    <div className={`${stat.color} p-3 rounded-full`}>
                      <Icon className="text-white text-2xl" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Revenue Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <RevenueLineChart data={revenueData} />
            <RevenueBarChart
              data={
                revenueData.length
                  ? revenueData.map((r) => ({
                      month: new Date(r.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short' }),
                      revenue: r.revenue,
                    }))
                  : monthlyRevenueData
              }
            />
          </div>
        </div>

        {/* 2. Service Performance Section */}
        <ServicePerformanceSection data={serviceData} />

        {/* 3. Stylist Performance Section */}
        <StylistPerformanceSection data={stylistData} />

        {/* 4. Booking Analytics Section */}
        <BookingAnalyticsSection data={bookingData} />

        {/* 5. Customer Insights Section */}
        <CustomerInsightsSection data={customerData} />

        {/* 6. Cashier Financial Activities Section */}
        <CashierFinancialSection 
          activities={cashierData}
          closures={closureData}
        />
      </div>
    </div>
  );
}
