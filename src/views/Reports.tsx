import { useState, useEffect } from 'react';
import { Download, FileSpreadsheet, PieChart, Calendar, DollarSign, Users } from 'lucide-react';
import { getBookings, getRooms } from '../utils/storage';
import {
  exportBookingsToExcel,
  exportBookingsToCSV,
  exportRoomsToExcel,
  generateSummaryReport,
} from '../utils/export';
import { Booking, Room, BookingStatus } from '../types';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

export function Reports() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [dateRange, setDateRange] = useState({
    from: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    to: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
  });

  useEffect(() => {
    setBookings(getBookings());
    setRooms(getRooms());
  }, []);

  // Calculate statistics
  const totalRevenue = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const monthlyBookings = bookings.filter((b) => {
    const bookingDate = parseISO(b.createdAt);
    return isWithinInterval(bookingDate, {
      start: new Date(dateRange.from),
      end: new Date(dateRange.to),
    });
  });

  const monthlyRevenue = monthlyBookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const statusCounts = bookings.reduce((acc, booking) => {
    acc[booking.status] = (acc[booking.status] || 0) + 1;
    return acc;
  }, {} as Record<BookingStatus, number>);

  const roomTypeCounts = rooms.reduce((acc, room) => {
    acc[room.type] = (acc[room.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleExportBookingsExcel = () => {
    exportBookingsToExcel(bookings);
  };

  const handleExportBookingsCSV = () => {
    exportBookingsToCSV(bookings);
  };

  const handleExportRooms = () => {
    exportRoomsToExcel(rooms);
  };

  const handleGenerateSummary = () => {
    generateSummaryReport(
      rooms.length,
      rooms.filter((r) => r.status === 'Available').length,
      rooms.filter((r) => r.status === 'Booked').length,
      bookings.filter((b) => b.status === 'Checked-in').length,
      bookings
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-blue-500';
      case 'Checked-in':
        return 'bg-green-500';
      case 'Checked-out':
        return 'bg-gray-500';
      case 'Cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-500 mt-1">Generate and export hotel reports</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">Total Revenue</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-1">All time earnings</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <Calendar className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">This Month</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">${monthlyRevenue.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-1">{monthlyBookings.length} bookings</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">Total Bookings</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{bookings.length}</p>
          <p className="text-xs text-gray-500 mt-1">
            {bookings.filter((b) => b.status === 'Checked-in').length} active guests
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-amber-100 p-2 rounded-lg">
              <PieChart className="w-5 h-5 text-amber-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">Occupancy Rate</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {rooms.length > 0
              ? Math.round((rooms.filter((r) => r.status === 'Booked').length / rooms.length) * 100)
              : 0}
            %
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {rooms.filter((r) => r.status === 'Booked').length} of {rooms.length} rooms
          </p>
        </div>
      </div>

      {/* Export Options */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bookings Export */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-100 p-3 rounded-xl">
              <FileSpreadsheet className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Bookings Report</h3>
              <p className="text-sm text-gray-500">Export all booking records</p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleExportBookingsExcel}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-5 h-5" />
              Download Excel (.xlsx)
            </button>
            <button
              onClick={handleExportBookingsCSV}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-5 h-5" />
              Download CSV (.csv)
            </button>
          </div>

          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <span className="font-medium">{bookings.length}</span> bookings will be exported
            </p>
          </div>
        </div>

        {/* Summary Report */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-green-100 p-3 rounded-xl">
              <PieChart className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Summary Report</h3>
              <p className="text-sm text-gray-500">Complete hotel analytics</p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleGenerateSummary}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-5 h-5" />
              Generate Summary Report
            </button>
            <button
              onClick={handleExportRooms}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-5 h-5" />
              Export Rooms List
            </button>
          </div>

          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              Includes rooms, bookings, and revenue statistics
            </p>
          </div>
        </div>
      </div>

      {/* Booking Status Distribution */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Status Distribution</h3>
        <div className="space-y-4">
          {Object.entries(statusCounts).map(([status, count]) => (
            <div key={status} className="flex items-center gap-4">
              <div className="w-32 flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getStatusColor(status)}`} />
                <span className="text-sm font-medium text-gray-700">{status}</span>
              </div>
              <div className="flex-1">
                <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getStatusColor(status)} transition-all duration-500`}
                    style={{
                      width: `${bookings.length > 0 ? (count / bookings.length) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
              <div className="w-16 text-right">
                <span className="text-sm font-medium text-gray-900">{count}</span>
                <span className="text-xs text-gray-500 ml-1">
                  ({bookings.length > 0 ? Math.round((count / bookings.length) * 100) : 0}%)
                </span>
              </div>
            </div>
          ))}
          {Object.keys(statusCounts).length === 0 && (
            <p className="text-center text-gray-500 py-4">No booking data available</p>
          )}
        </div>
      </div>

      {/* Room Type Distribution */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Room Type Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(roomTypeCounts).map(([type, count]) => (
            <div key={type} className="p-4 bg-gray-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-gray-900">{count}</p>
              <p className="text-sm text-gray-600">{type}</p>
            </div>
          ))}
          {Object.keys(roomTypeCounts).length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-4">
              No room data available
            </div>
          )}
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Date Range Filter</h3>
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() =>
              setDateRange({
                from: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
                to: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
              })
            }
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Reset to This Month
          </button>
        </div>
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <span className="font-medium">Filtered Results: </span>
            {monthlyBookings.length} bookings with ${monthlyRevenue.toLocaleString()} revenue
          </p>
        </div>
      </div>
    </div>
  );
}
