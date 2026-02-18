/* Export reports to Excel and PDF - uses dynamic imports for client-only libs */

export async function exportToExcel(data: {
  revenue: Array<{ date: string; revenue: number; bookings: number }>;
  services: Array<{ id: number; serviceName: string; category: string; revenue: number; bookingCount: number }>;
  stylists: Array<{ id: number; name: string; totalRevenue: number; bookingCount: number }>;
  bookingAnalytics: { total: number; completed: number; pending: number; cancelled: number };
  customerInsight: { totalCustomers: number; newCustomers: number; satisfactionScore: number };
}) {
  const XLSX = (await import('xlsx')).default;
  const wb = XLSX.utils.book_new();

  const revenueSheet = XLSX.utils.json_to_sheet(
    data.revenue.map((r) => ({ Date: r.date, Revenue: r.revenue, Bookings: r.bookings }))
  );
  XLSX.utils.book_append_sheet(wb, revenueSheet, 'Revenue');

  const servicesSheet = XLSX.utils.json_to_sheet(
    data.services.map((s) => ({
      Service: s.serviceName,
      Category: s.category,
      Revenue: s.revenue,
      Bookings: s.bookingCount,
    }))
  );
  XLSX.utils.book_append_sheet(wb, servicesSheet, 'Services');

  const stylistsSheet = XLSX.utils.json_to_sheet(
    data.stylists.map((s) => ({ Name: s.name, Revenue: s.totalRevenue, Bookings: s.bookingCount }))
  );
  XLSX.utils.book_append_sheet(wb, stylistsSheet, 'Stylists');

  const analyticsSheet = XLSX.utils.json_to_sheet([
    { Metric: 'Total', Value: data.bookingAnalytics.total },
    { Metric: 'Completed', Value: data.bookingAnalytics.completed },
    { Metric: 'Pending', Value: data.bookingAnalytics.pending },
    { Metric: 'Cancelled', Value: data.bookingAnalytics.cancelled },
    { Metric: 'Total Customers', Value: data.customerInsight.totalCustomers },
    { Metric: 'New Customers', Value: data.customerInsight.newCustomers },
    { Metric: 'Satisfaction Score', Value: data.customerInsight.satisfactionScore },
  ]);
  XLSX.utils.book_append_sheet(wb, analyticsSheet, 'Summary');

  XLSX.writeFile(wb, `Lavender-Salon-Report-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

// Lavender brand colors
const LAVENDER_PRIMARY = [139, 94, 60] as const; // #8b5e3c
const LAVENDER_GOLD = [201, 169, 97] as const; // #c9a961
const LIGHT_GRAY = 245;

function loadLogoAsBase64(): Promise<string | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  const url = `${window.location.origin}/pictures/logo.png`;
  return fetch(url)
    .then((res) => (res.ok ? res.blob() : Promise.reject()))
    .then((blob) => new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    }))
    .catch(() => null);
}

function drawTableHeader(
  doc: import('jspdf').jsPDF,
  headers: string[],
  startX: number,
  y: number,
  colWidths: number[],
  rowHeight: number
) {
  doc.setFillColor(LAVENDER_PRIMARY[0], LAVENDER_PRIMARY[1], LAVENDER_PRIMARY[2]);
  doc.setDrawColor(180, 150, 120);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');

  let x = startX;
  for (let i = 0; i < headers.length; i++) {
    const h = headers[i] || '';
    const cellW = colWidths[i];
    // Draw cell background
    doc.rect(x, y, cellW, rowHeight, 'FD');
    // Draw header text - center in cell for better visibility
    const textY = y + rowHeight / 2 + 1.5;
    const cellMidX = x + cellW / 2;
    doc.text(h, cellMidX, textY, { align: 'center' });
    x += cellW;
  }

  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');
  return y + rowHeight;
}

function drawTableRow(
  doc: import('jspdf').jsPDF,
  cells: string[],
  startX: number,
  y: number,
  colWidths: number[],
  rowHeight: number,
  zebra = false
) {
  let x = startX;
  doc.setDrawColor(220, 220, 220);
  cells.forEach((cell, i) => {
    // Use grayscale for fill to avoid black render issues
    doc.setFillColor(zebra ? 245 : 255);
    doc.rect(x, y, colWidths[i], rowHeight, 'FD');
    doc.setFontSize(9);
    doc.setTextColor(40, 40, 40);
    const text = doc.splitTextToSize(cell, colWidths[i] - 6) || [''];
    doc.text(text[0], x + 3, y + rowHeight / 2 + 1.5);
    x += colWidths[i];
  });
  doc.setTextColor(0, 0, 0);
  return y + rowHeight;
}

export async function exportToPDF(data: {
  revenue: Array<{ date: string; revenue: number; bookings: number }>;
  services: Array<{ id: number; serviceName: string; category: string; revenue: number; bookingCount?: number }>;
  stylists: Array<{ id: number; name: string; totalRevenue: number; bookingCount?: number }>;
  bookingAnalytics: { total: number; completed: number; pending: number; cancelled?: number };
}) {
  const { jsPDF } = await import('jspdf');

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const startX = margin;
  let y = 20;

  // Header block: logo + title - centered on page
  const logoSize = 18;
  const logoGap = 8;
  const headerBlockWidth = logoSize + logoGap + 55;
  const headerStartX = (pageWidth - headerBlockWidth) / 2;

  // Load Lavender logo - centered
  const logoData = await loadLogoAsBase64();
  if (logoData) {
    try {
      doc.addImage(logoData, 'PNG', headerStartX, 12, logoSize, logoSize);
    } catch {
      doc.setFillColor(LAVENDER_GOLD[0], LAVENDER_GOLD[1], LAVENDER_GOLD[2]);
      doc.circle(headerStartX + logoSize / 2, 21, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('L', headerStartX + 5.5, 24);
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'normal');
    }
  } else {
    doc.setFillColor(LAVENDER_GOLD[0], LAVENDER_GOLD[1], LAVENDER_GOLD[2]);
    doc.circle(headerStartX + logoSize / 2, 21, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('L', headerStartX + 5.5, 24);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
  }

  // Company name & subtitle - centered next to logo
  doc.setFontSize(18);
  doc.setTextColor(LAVENDER_PRIMARY[0], LAVENDER_PRIMARY[1], LAVENDER_PRIMARY[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('Lavender Salon', headerStartX + logoSize + logoGap, 18);
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('Salon Management System', headerStartX + logoSize + logoGap, 25);
  doc.setTextColor(0, 0, 0);

  // Report title centered
  y = 45;
  doc.setFontSize(16);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'bold');
  doc.text('Business Report', pageWidth / 2, y, { align: 'center' });
  y += 8;

  const periodStart = data.revenue[0]?.date || 'N/A';
  const periodEnd = data.revenue[data.revenue.length - 1]?.date || 'N/A';
  const generatedAt = new Date().toLocaleString();
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.setFont('helvetica', 'normal');
  doc.text(`Period: ${periodStart} to ${periodEnd}`, pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.text(`Generated: ${generatedAt}`, pageWidth / 2, y, { align: 'center' });
  y += 12;
  doc.setTextColor(0, 0, 0);

  const totalRevenue = data.revenue.reduce((s, r) => s + r.revenue, 0);
  const tableWidth = pageWidth - 2 * margin;
  const rowHeight = 10;

  // Revenue table - balanced column widths so all headers fit
  doc.setFontSize(12);
  doc.setTextColor(LAVENDER_PRIMARY[0], LAVENDER_PRIMARY[1], LAVENDER_PRIMARY[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('Revenue Overview (RWF)', startX, y);
  y += 8;

  const revenueColWidths = [tableWidth * 0.33, tableWidth * 0.33, tableWidth * 0.34];
  y = drawTableHeader(doc, ['Date', 'Revenue', 'Bookings'], startX, y, revenueColWidths, rowHeight);
  data.revenue.slice(0, 12).forEach((r, i) => {
    if (y > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }
    y = drawTableRow(
      doc,
      [r.date, r.revenue.toLocaleString(), r.bookings.toString()],
      startX,
      y,
      revenueColWidths,
      rowHeight,
      i % 2 === 1
    );
  });
  y += 10;

  // Booking Analytics table
  if (y > pageHeight - 50) {
    doc.addPage();
    y = 20;
  }
  doc.setFontSize(12);
  doc.setTextColor(LAVENDER_PRIMARY[0], LAVENDER_PRIMARY[1], LAVENDER_PRIMARY[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('Booking Analytics', startX, y);
  y += 8;

  const bookingColWidths = [tableWidth / 4, tableWidth / 4, tableWidth / 4, tableWidth / 4];
  y = drawTableHeader(doc, ['Total', 'Completed', 'Pending', 'Cancelled'], startX, y, bookingColWidths, rowHeight);
  y = drawTableRow(
    doc,
    [
      data.bookingAnalytics.total.toString(),
      data.bookingAnalytics.completed.toString(),
      data.bookingAnalytics.pending.toString(),
      (data.bookingAnalytics.cancelled ?? 0).toString(),
    ],
    startX,
    y,
    bookingColWidths,
    rowHeight
  );
  y += 10;

  // Service Performance table
  if (y > pageHeight - 50) {
    doc.addPage();
    y = 20;
  }
  doc.setFontSize(12);
  doc.setTextColor(LAVENDER_PRIMARY[0], LAVENDER_PRIMARY[1], LAVENDER_PRIMARY[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('Service Performance', startX, y);
  y += 8;

  const serviceColWidths = [tableWidth * 0.1, tableWidth * 0.4, tableWidth * 0.25, tableWidth * 0.25];
  y = drawTableHeader(doc, ['ID', 'Service', 'Category', 'Revenue'], startX, y, serviceColWidths, rowHeight);
  data.services.slice(0, 15).forEach((s, i) => {
    if (y > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }
    y = drawTableRow(
      doc,
      [`#${s.id}`, s.serviceName, s.category, s.revenue.toLocaleString()],
      startX,
      y,
      serviceColWidths,
      rowHeight,
      i % 2 === 1
    );
  });
  y += 10;

  // Stylist Performance table
  if (y > pageHeight - 50) {
    doc.addPage();
    y = 20;
  }
  doc.setFontSize(12);
  doc.setTextColor(LAVENDER_PRIMARY[0], LAVENDER_PRIMARY[1], LAVENDER_PRIMARY[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('Stylist Performance', startX, y);
  y += 8;

  const stylistColWidths = [tableWidth * 0.15, tableWidth * 0.55, tableWidth * 0.3];
  y = drawTableHeader(doc, ['ID', 'Name', 'Revenue'], startX, y, stylistColWidths, rowHeight);
  data.stylists.slice(0, 15).forEach((s, i) => {
    if (y > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }
    y = drawTableRow(
      doc,
      [`#${s.id}`, s.name, s.totalRevenue.toLocaleString()],
      startX,
      y,
      stylistColWidths,
      rowHeight,
      i % 2 === 1
    );
  });
  y += 12;

  // Summary section (like reference image)
  if (y > pageHeight - 50) {
    doc.addPage();
    y = 20;
  }
  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary', startX, y);
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Revenue: RWF ${totalRevenue.toLocaleString()}`, startX, y);
  y += 6;
  doc.text(`Total Services: ${data.services.length}`, startX, y);
  y += 6;
  doc.text(`Total Stylists: ${data.stylists.length}`, startX, y);
  y += 6;
  doc.text(`Total Bookings: ${data.bookingAnalytics.total}`, startX, y);
  y += 6;
  doc.text(`Completed Bookings: ${data.bookingAnalytics.completed}`, startX, y);

  // Footer on all pages
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(
      `Lavender Salon Report - Page ${i}/${pages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  doc.save(`Lavender-Salon-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
}

/**
 * Export dashboard data to Excel - O(n) time complexity for n bookings/users
 */
export async function exportDashboardToExcel(data: {
  stats: { totalUsers: number; totalBookings: number; totalServices: number; totalRevenue?: number; pendingApprovals?: number; completedBookings?: number; cancelledBookings?: number };
  bookings: Array<{ customerName: string; serviceName: string; date: string; stylist: string; status: string }>;
  users: Array<{ name: string; email: string; role: string; status: string; joinDate: string }>;
  metrics: { conversionRate: number; averageRating: number };
}) {
  const XLSX = (await import('xlsx')).default;
  const wb = XLSX.utils.book_new();

  const summarySheet = XLSX.utils.json_to_sheet([
    { Metric: 'Total Users', Value: data.stats.totalUsers },
    { Metric: 'Total Bookings', Value: data.stats.totalBookings },
    { Metric: 'Total Services', Value: data.stats.totalServices },
    { Metric: 'Total Revenue', Value: data.stats.totalRevenue ?? 0 },
    { Metric: 'Pending Approvals', Value: data.stats.pendingApprovals ?? 0 },
    { Metric: 'Completed Bookings', Value: data.stats.completedBookings ?? 0 },
    { Metric: 'Cancelled Bookings', Value: data.stats.cancelledBookings ?? 0 },
    { Metric: 'Conversion Rate (%)', Value: data.metrics.conversionRate },
    { Metric: 'Average Rating', Value: data.metrics.averageRating },
  ]);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

  const bookingsSheet = XLSX.utils.json_to_sheet(
    data.bookings.map((b) => ({
      Customer: b.customerName,
      Service: b.serviceName,
      Date: b.date,
      Stylist: b.stylist,
      Status: b.status,
    }))
  );
  XLSX.utils.book_append_sheet(wb, bookingsSheet, 'Bookings');

  const usersSheet = XLSX.utils.json_to_sheet(
    data.users.map((u) => ({
      Name: u.name,
      Email: u.email,
      Role: u.role,
      Status: u.status,
      'Join Date': u.joinDate,
    }))
  );
  XLSX.utils.book_append_sheet(wb, usersSheet, 'Users');

  XLSX.writeFile(wb, `Lavender-Dashboard-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

/**
 * Export bookings to Excel - O(n) for n bookings
 */
export async function exportBookingsToExcel(bookings: Array<{
  id: number;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  serviceName: string;
  stylistName: string;
  date: string;
  timeSlot: string;
  price?: number;
  status: string;
}>) {
  const XLSX = (await import('xlsx')).default;
  const wb = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(
    bookings.map((b) => ({
      ID: b.id,
      Customer: b.customerName,
      Email: b.customerEmail ?? '',
      Phone: b.customerPhone ?? '',
      Service: b.serviceName,
      Stylist: b.stylistName,
      Date: b.date,
      Time: b.timeSlot,
      Price: b.price ?? '',
      Status: b.status,
    }))
  );
  XLSX.utils.book_append_sheet(wb, sheet, 'Bookings');
  XLSX.writeFile(wb, `Lavender-Bookings-${new Date().toISOString().slice(0, 10)}.xlsx`);
}
