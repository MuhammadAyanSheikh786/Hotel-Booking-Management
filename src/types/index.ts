// Room Types
export type RoomType = 'Standard' | 'Deluxe' | 'Suite' | 'Presidential';
export type RoomStatus = 'Available' | 'Booked' | 'Maintenance';

export interface Room {
  id: string;
  roomNumber: string;
  type: RoomType;
  price: number;
  status: RoomStatus;
  description?: string;
  amenities?: string[];
  maxGuests?: number;
}

// Booking Types
export type BookingStatus = 'Confirmed' | 'Checked-in' | 'Checked-out' | 'Cancelled';

export interface Booking {
  id: string;
  guestName: string;
  phone: string;
  cnic: string;
  roomId: string;
  roomNumber: string;
  checkInDate: string;
  checkOutDate: string;
  status: BookingStatus;
  totalAmount?: number;
  createdAt: string;
  notes?: string;
}

// Admin Types
export interface AdminUser {
  username: string;
  password: string; // In production, this should be hashed
}

// Dashboard Stats
export interface DashboardStats {
  totalRooms: number;
  availableRooms: number;
  bookedRooms: number;
  totalGuests: number;
  todayCheckIns: number;
  todayCheckOuts: number;
}

// Filter Types
export interface BookingFilters {
  searchQuery: string;
  status: BookingStatus | 'All';
  roomType: RoomType | 'All';
  dateFrom: string;
  dateTo: string;
}

// Local Storage Keys
export const STORAGE_KEYS = {
  ROOMS: 'hotel_rooms',
  BOOKINGS: 'hotel_bookings',
  ADMIN: 'hotel_admin',
  IS_LOGGED_IN: 'hotel_admin_logged_in',
} as const;
