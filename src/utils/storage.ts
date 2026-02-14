import { STORAGE_KEYS, Room, Booking, AdminUser } from '../types';

// Default admin credentials
const DEFAULT_ADMIN: AdminUser = {
  username: 'admin',
  password: 'admin123',
};

// Initialize storage with default data if empty
export const initializeStorage = (): void => {
  // Initialize admin
  if (!localStorage.getItem(STORAGE_KEYS.ADMIN)) {
    localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(DEFAULT_ADMIN));
  }

  // Initialize rooms with sample data if empty
  if (!localStorage.getItem(STORAGE_KEYS.ROOMS)) {
    const sampleRooms: Room[] = [
      {
        id: '1',
        roomNumber: '101',
        type: 'Standard',
        price: 100,
        status: 'Available',
        description: 'Comfortable standard room with city view',
        amenities: ['Wi-Fi', 'TV', 'Air Conditioning'],
        maxGuests: 2,
      },
      {
        id: '2',
        roomNumber: '102',
        type: 'Deluxe',
        price: 150,
        status: 'Available',
        description: 'Spacious deluxe room with premium amenities',
        amenities: ['Wi-Fi', 'TV', 'Air Conditioning', 'Mini Bar'],
        maxGuests: 2,
      },
      {
        id: '3',
        roomNumber: '201',
        type: 'Suite',
        price: 250,
        status: 'Available',
        description: 'Luxury suite with separate living area',
        amenities: ['Wi-Fi', 'TV', 'Air Conditioning', 'Mini Bar', 'Kitchenette'],
        maxGuests: 4,
      },
      {
        id: '4',
        roomNumber: '301',
        type: 'Presidential',
        price: 500,
        status: 'Available',
        description: 'Ultimate luxury with panoramic views',
        amenities: ['Wi-Fi', 'TV', 'Air Conditioning', 'Mini Bar', 'Kitchenette', 'Jacuzzi'],
        maxGuests: 4,
      },
    ];
    localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(sampleRooms));
  }

  // Initialize empty bookings array
  if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify([]));
  }
};

// Room Storage Functions
export const getRooms = (): Room[] => {
  const data = localStorage.getItem(STORAGE_KEYS.ROOMS);
  return data ? JSON.parse(data) : [];
};

export const saveRoom = (room: Room): void => {
  const rooms = getRooms();
  const existingIndex = rooms.findIndex((r) => r.id === room.id);
  
  if (existingIndex >= 0) {
    rooms[existingIndex] = room;
  } else {
    rooms.push(room);
  }
  
  localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(rooms));
};

export const deleteRoom = (roomId: string): void => {
  const rooms = getRooms().filter((r) => r.id !== roomId);
  localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(rooms));
};

export const getRoomById = (roomId: string): Room | undefined => {
  return getRooms().find((r) => r.id === roomId);
};

export const updateRoomStatus = (roomId: string, status: Room['status']): void => {
  const room = getRoomById(roomId);
  if (room) {
    room.status = status;
    saveRoom(room);
  }
};

// Booking Storage Functions
export const getBookings = (): Booking[] => {
  const data = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
  return data ? JSON.parse(data) : [];
};

export const saveBooking = (booking: Booking): void => {
  const bookings = getBookings();
  const existingIndex = bookings.findIndex((b) => b.id === booking.id);
  
  if (existingIndex >= 0) {
    bookings[existingIndex] = booking;
  } else {
    bookings.push(booking);
  }
  
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
};

export const deleteBooking = (bookingId: string): void => {
  const booking = getBookings().find((b) => b.id === bookingId);
  if (booking) {
    // Free up the room when booking is deleted
    updateRoomStatus(booking.roomId, 'Available');
  }
  
  const bookings = getBookings().filter((b) => b.id !== bookingId);
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
};

export const getBookingById = (bookingId: string): Booking | undefined => {
  return getBookings().find((b) => b.id === bookingId);
};

// Admin Authentication
export const loginAdmin = (username: string, password: string): boolean => {
  const adminData = localStorage.getItem(STORAGE_KEYS.ADMIN);
  if (!adminData) return false;
  
  const admin: AdminUser = JSON.parse(adminData);
  if (admin.username === username && admin.password === password) {
    localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
    return true;
  }
  return false;
};

export const logoutAdmin = (): void => {
  localStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN);
};

export const isAdminLoggedIn = (): boolean => {
  return localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN) === 'true';
};

// Generate unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Calculate total amount for booking
export const calculateBookingAmount = (roomId: string, checkIn: string, checkOut: string): number => {
  const room = getRoomById(roomId);
  if (!room) return 0;
  
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  
  return room.price * Math.max(1, nights);
};

// Check room availability for dates
export const isRoomAvailable = (roomId: string, checkIn: string, checkOut: string, excludeBookingId?: string): boolean => {
  const bookings = getBookings();
  const room = getRoomById(roomId);
  
  if (!room || room.status === 'Maintenance') return false;
  
  const newStart = new Date(checkIn);
  const newEnd = new Date(checkOut);
  
  // Check for overlapping bookings
  const overlappingBookings = bookings.filter((booking) => {
    if (booking.roomId !== roomId) return false;
    if (excludeBookingId && booking.id === excludeBookingId) return false;
    if (booking.status === 'Cancelled' || booking.status === 'Checked-out') return false;
    
    const bookingStart = new Date(booking.checkInDate);
    const bookingEnd = new Date(booking.checkOutDate);
    
    return (
      (newStart >= bookingStart && newStart < bookingEnd) ||
      (newEnd > bookingStart && newEnd <= bookingEnd) ||
      (newStart <= bookingStart && newEnd >= bookingEnd)
    );
  });
  
  return overlappingBookings.length === 0;
};
