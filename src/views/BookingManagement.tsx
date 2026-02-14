import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Calendar, Filter } from 'lucide-react';
import { Booking, BookingStatus, Room } from '../types';
import {
  getBookings,
  getRooms,
  saveBooking,
  deleteBooking,
  generateId,
  calculateBookingAmount,
  isRoomAvailable,
  updateRoomStatus,
} from '../utils/storage';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { format, parseISO, isBefore, startOfToday } from 'date-fns';

const bookingStatuses: BookingStatus[] = ['Confirmed', 'Checked-in', 'Checked-out', 'Cancelled'];

export function BookingManagement() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'All'>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [deleteBookingId, setDeleteBookingId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  // Form state
  const [formData, setFormData] = useState<Partial<Booking>>({
    guestName: '',
    phone: '',
    cnic: '',
    roomId: '',
    checkInDate: '',
    checkOutDate: '',
    status: 'Confirmed',
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [bookings, searchQuery, statusFilter, dateFrom, dateTo]);

  const loadData = () => {
    setBookings(getBookings());
    setRooms(getRooms());
  };

  const filterBookings = () => {
    let filtered = [...bookings];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (booking) =>
          booking.guestName.toLowerCase().includes(query) ||
          booking.phone.toLowerCase().includes(query) ||
          booking.cnic.toLowerCase().includes(query) ||
          booking.roomNumber.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== 'All') {
      filtered = filtered.filter((booking) => booking.status === statusFilter);
    }

    if (dateFrom) {
      filtered = filtered.filter(
        (booking) => new Date(booking.checkInDate) >= new Date(dateFrom)
      );
    }

    if (dateTo) {
      filtered = filtered.filter(
        (booking) => new Date(booking.checkOutDate) <= new Date(dateTo)
      );
    }

    setFilteredBookings(filtered);
  };

  const handleOpenModal = (booking?: Booking) => {
    setFormError('');
    if (booking) {
      setEditingBooking(booking);
      setFormData({
        guestName: booking.guestName,
        phone: booking.phone,
        cnic: booking.cnic,
        roomId: booking.roomId,
        checkInDate: booking.checkInDate,
        checkOutDate: booking.checkOutDate,
        status: booking.status,
        notes: booking.notes || '',
      });
    } else {
      setEditingBooking(null);
      setFormData({
        guestName: '',
        phone: '',
        cnic: '',
        roomId: '',
        checkInDate: '',
        checkOutDate: '',
        status: 'Confirmed',
        notes: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBooking(null);
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!formData.guestName || !formData.phone || !formData.cnic || !formData.roomId) {
      setFormError('Please fill in all required fields');
      return;
    }

    if (!formData.checkInDate || !formData.checkOutDate) {
      setFormError('Please select check-in and check-out dates');
      return;
    }

    const checkIn = new Date(formData.checkInDate);
    const checkOut = new Date(formData.checkOutDate);

    if (isBefore(checkOut, checkIn)) {
      setFormError('Check-out date must be after check-in date');
      return;
    }

    // Check room availability
    const available = isRoomAvailable(
      formData.roomId,
      formData.checkInDate,
      formData.checkOutDate,
      editingBooking?.id
    );

    if (!available) {
      setFormError('Room is not available for the selected dates');
      return;
    }

    const selectedRoom = rooms.find((r) => r.id === formData.roomId);
    if (!selectedRoom) {
      setFormError('Selected room not found');
      return;
    }

    const totalAmount = calculateBookingAmount(
      formData.roomId,
      formData.checkInDate,
      formData.checkOutDate
    );

    const bookingData: Booking = {
      id: editingBooking?.id || generateId(),
      guestName: formData.guestName || '',
      phone: formData.phone || '',
      cnic: formData.cnic || '',
      roomId: formData.roomId || '',
      roomNumber: selectedRoom.roomNumber,
      checkInDate: formData.checkInDate || '',
      checkOutDate: formData.checkOutDate || '',
      status: (formData.status as BookingStatus) || 'Confirmed',
      totalAmount,
      notes: formData.notes || '',
      createdAt: editingBooking?.createdAt || new Date().toISOString(),
    };

    saveBooking(bookingData);

    // Update room status based on booking status
    if (bookingData.status === 'Checked-in') {
      updateRoomStatus(bookingData.roomId, 'Booked');
    } else if (bookingData.status === 'Checked-out' || bookingData.status === 'Cancelled') {
      updateRoomStatus(bookingData.roomId, 'Available');
    } else if (bookingData.status === 'Confirmed') {
      updateRoomStatus(bookingData.roomId, 'Booked');
    }

    loadData();
    handleCloseModal();
  };

  const handleDelete = (bookingId: string) => {
    deleteBooking(bookingId);
    loadData();
    setDeleteBookingId(null);
  };

  const handleStatusChange = (booking: Booking, newStatus: BookingStatus) => {
    const updatedBooking = { ...booking, status: newStatus };
    saveBooking(updatedBooking);

    // Update room status
    if (newStatus === 'Checked-in' || newStatus === 'Confirmed') {
      updateRoomStatus(booking.roomId, 'Booked');
    } else if (newStatus === 'Checked-out' || newStatus === 'Cancelled') {
      updateRoomStatus(booking.roomId, 'Available');
    }

    loadData();
  };

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'Checked-in':
        return 'bg-green-100 text-green-800';
      case 'Checked-out':
        return 'bg-gray-100 text-gray-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Booking Management</h1>
          <p className="text-gray-500 mt-1">Manage guest bookings and reservations</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Booking
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex flex-col xl:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as BookingStatus | 'All')}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="All">All Status</option>
              {bookingStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Date Filters */}
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="From"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="To"
            />
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Guest
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Room
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Check-in / Check-out
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="font-medium">No bookings found</p>
                    <p className="text-sm">
                      {searchQuery || statusFilter !== 'All' || dateFrom || dateTo
                        ? 'Try adjusting your filters'
                        : 'Start by adding your first booking'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{booking.guestName}</p>
                        <p className="text-sm text-gray-500">{booking.phone}</p>
                        <p className="text-xs text-gray-400">ID: {booking.cnic}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-900">{booking.roomNumber}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">
                          {format(parseISO(booking.checkInDate), 'MMM dd, yyyy')}
                        </p>
                        <p className="text-gray-500">
                          to {format(parseISO(booking.checkOutDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={booking.status}
                        onChange={(e) => handleStatusChange(booking, e.target.value as BookingStatus)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getStatusColor(booking.status)}`}
                      >
                        {bookingStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="font-medium text-gray-900">
                        ${booking.totalAmount?.toFixed(2) || '0.00'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenModal(booking)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteBookingId(booking.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingBooking ? 'Edit Booking' : 'Add New Booking'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{formError}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Guest Name *
              </label>
              <input
                type="text"
                required
                value={formData.guestName}
                onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Full name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Phone number"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CNIC/ID Number *
              </label>
              <input
                type="text"
                required
                value={formData.cnic}
                onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="ID number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Room *
              </label>
              <select
                required
                value={formData.roomId}
                onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select a room</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    Room {room.roomNumber} - {room.type} (${room.price}/night) - {room.status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Check-in Date *
              </label>
              <input
                type="date"
                required
                min={format(startOfToday(), 'yyyy-MM-dd')}
                value={formData.checkInDate}
                onChange={(e) => setFormData({ ...formData, checkInDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Check-out Date *
              </label>
              <input
                type="date"
                required
                min={formData.checkInDate || format(startOfToday(), 'yyyy-MM-dd')}
                value={formData.checkOutDate}
                onChange={(e) => setFormData({ ...formData, checkOutDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as BookingStatus })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {bookingStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <input
                type="text"
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Additional notes..."
              />
            </div>
          </div>

          {formData.roomId && formData.checkInDate && formData.checkOutDate && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <span className="font-medium">Estimated Total: </span>
                ${calculateBookingAmount(formData.roomId, formData.checkInDate, formData.checkOutDate).toFixed(2)}
              </p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              {editingBooking ? 'Update Booking' : 'Add Booking'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteBookingId}
        onClose={() => setDeleteBookingId(null)}
        onConfirm={() => deleteBookingId && handleDelete(deleteBookingId)}
        title="Delete Booking"
        message="Are you sure you want to delete this booking? This action cannot be undone and will free up the room."
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
}
