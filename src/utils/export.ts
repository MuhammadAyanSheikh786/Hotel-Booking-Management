import * as XLSX from 'xlsx';
import { Booking, Room } from '../types';
import { getRoomById } from './storage';

// Export bookings to Excel
export const exportBookingsToExcel = (bookings: Booking[]): void => {
  // Prepare data for export
  const data = bookings.map((booking) => {
    const room = getRoomById(booking.roomId);
    return {
      'Booking ID': booking.id,
      'Guest Name': booking.guestName,
      'Phone': booking.phone,
      'CNIC/ID': booking.cnic,
      'Room Number': booking.roomNumber,
      'Room Type': room?.type || 'N/A',
      'Check-in Date': new Date(booking.checkInDate).toLocaleDateString(),
      'Check-out Date': new Date(booking.checkOutDate).toLocaleDateString(),
      'Status': booking.status,
      'Total Amount': booking.totalAmount || 0,
      'Notes': booking.notes || '',
      'Created At': new Date(booking.createdAt).toLocaleString(),
    };
  });

  // Create worksheet
  const ws = XLSX.utils.json_to_sheet(data);
  
  // Set column widths
  const colWidths = [
    { wch: 15 }, // Booking ID
    { wch: 20 }, // Guest Name
    { wch: 15 }, // Phone
    { wch: 15 }, // CNIC/ID
    { wch: 12 }, // Room Number
    { wch: 12 }, // Room Type
    { wch: 15 }, // Check-in Date
    { wch: 15 }, // Check-out Date
    { wch: 12 }, // Status
    { wch: 12 }, // Total Amount
    { wch: 30 }, // Notes
    { wch: 20 }, // Created At
  ];
  ws['!cols'] = colWidths;

  // Create workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Bookings');

  // Generate filename with current date
  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `Hotel_Bookings_Report_${dateStr}.xlsx`;

  // Save file
  XLSX.writeFile(wb, filename);
};

// Export bookings to CSV
export const exportBookingsToCSV = (bookings: Booking[]): void => {
  // Prepare data for export
  const data = bookings.map((booking) => {
    const room = getRoomById(booking.roomId);
    return {
      'Booking ID': booking.id,
      'Guest Name': booking.guestName,
      'Phone': booking.phone,
      'CNIC/ID': booking.cnic,
      'Room Number': booking.roomNumber,
      'Room Type': room?.type || 'N/A',
      'Check-in Date': new Date(booking.checkInDate).toLocaleDateString(),
      'Check-out Date': new Date(booking.checkOutDate).toLocaleDateString(),
      'Status': booking.status,
      'Total Amount': booking.totalAmount || 0,
      'Notes': booking.notes || '',
    };
  });

  // Create worksheet
  const ws = XLSX.utils.json_to_sheet(data);

  // Create workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Bookings');

  // Generate filename with current date
  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `Hotel_Bookings_Report_${dateStr}.csv`;

  // Save file as CSV
  XLSX.writeFile(wb, filename);
};

// Export rooms to Excel
export const exportRoomsToExcel = (rooms: Room[]): void => {
  const data = rooms.map((room) => ({
    'Room Number': room.roomNumber,
    'Type': room.type,
    'Price': room.price,
    'Status': room.status,
    'Max Guests': room.maxGuests || 2,
    'Description': room.description || '',
    'Amenities': room.amenities?.join(', ') || '',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  
  const colWidths = [
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 40 },
    { wch: 40 },
  ];
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Rooms');

  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `Hotel_Rooms_Report_${dateStr}.xlsx`;

  XLSX.writeFile(wb, filename);
};

// Generate summary report
export const generateSummaryReport = (
  totalRooms: number,
  availableRooms: number,
  bookedRooms: number,
  totalGuests: number,
  bookings: Booking[]
): void => {
  const today = new Date().toISOString().split('T')[0];
  
  // Calculate revenue
  const totalRevenue = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const data = [
    { Metric: 'Total Rooms', Value: totalRooms },
    { Metric: 'Available Rooms', Value: availableRooms },
    { Metric: 'Booked Rooms', Value: bookedRooms },
    { Metric: 'Total Guests', Value: totalGuests },
    { Metric: 'Total Revenue', Value: `$${totalRevenue.toFixed(2)}` },
    { Metric: 'Total Bookings', Value: bookings.length },
    { Metric: 'Active Bookings', Value: bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Checked-in').length },
    { Metric: 'Checked-out', Value: bookings.filter((b) => b.status === 'Checked-out').length },
    { Metric: 'Cancelled', Value: bookings.filter((b) => b.status === 'Cancelled').length },
    { Metric: 'Report Generated', Value: new Date().toLocaleString() },
  ];

  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = [{ wch: 25 }, { wch: 20 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Summary');

  // Add detailed bookings sheet
  const bookingsData = bookings.map((booking) => ({
    'Guest Name': booking.guestName,
    'Room': booking.roomNumber,
    'Check-in': new Date(booking.checkInDate).toLocaleDateString(),
    'Check-out': new Date(booking.checkOutDate).toLocaleDateString(),
    'Status': booking.status,
    'Amount': booking.totalAmount || 0,
  }));

  const bookingsWs = XLSX.utils.json_to_sheet(bookingsData);
  bookingsWs['!cols'] = [
    { wch: 20 },
    { wch: 10 },
    { wch: 15 },
    { wch: 15 },
    { wch: 12 },
    { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(wb, bookingsWs, 'Bookings');

  const filename = `Hotel_Summary_Report_${today}.xlsx`;
  XLSX.writeFile(wb, filename);
};
