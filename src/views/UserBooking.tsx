import { useState, useEffect } from 'react';
import {
  Hotel,
  Calendar,
  Users,
  CheckCircle,
  ArrowLeft,
  BedDouble,
  Star,
  Wifi,
  Tv,
  Wind,
  Coffee,
  Sparkles,
  Crown,
  Gem,
  DollarSign,
  User,
  Phone,
  CreditCard,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { Room, Booking } from '../types';
import {
  getRooms,
  saveBooking,
  generateId,
  calculateBookingAmount,
  isRoomAvailable,
  updateRoomStatus,
} from '../utils/storage';
import { format, addDays } from 'date-fns';

interface UserBookingProps {
  onBackToAdmin: () => void;
}

export function UserBooking({ onBackToAdmin }: UserBookingProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [bookingStep, setBookingStep] = useState<'browse' | 'form' | 'success'>('browse');
  const [formError, setFormError] = useState('');
  const [mounted, setMounted] = useState(false);

  const [formData, setFormData] = useState({
    guestName: '',
    phone: '',
    cnic: '',
    checkInDate: format(new Date(), 'yyyy-MM-dd'),
    checkOutDate: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
  });

  useEffect(() => {
    const availableRooms = getRooms().filter((r) => r.status !== 'Maintenance');
    setRooms(availableRooms);
    setTimeout(() => setMounted(true), 50);
  }, []);

  const handleRoomSelect = (room: Room) => {
    setSelectedRoom(room);
    setBookingStep('form');
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!selectedRoom) return;
    if (!formData.guestName || !formData.phone || !formData.cnic) {
      setFormError('Please fill in all required fields');
      return;
    }
    const available = isRoomAvailable(selectedRoom.id, formData.checkInDate, formData.checkOutDate);
    if (!available) {
      setFormError('Sorry, this room is not available for the selected dates');
      return;
    }
    const totalAmount = calculateBookingAmount(selectedRoom.id, formData.checkInDate, formData.checkOutDate);
    const booking: Booking = {
      id: generateId(),
      guestName: formData.guestName,
      phone: formData.phone,
      cnic: formData.cnic,
      roomId: selectedRoom.id,
      roomNumber: selectedRoom.roomNumber,
      checkInDate: formData.checkInDate,
      checkOutDate: formData.checkOutDate,
      status: 'Confirmed',
      totalAmount,
      createdAt: new Date().toISOString(),
    };
    saveBooking(booking);
    updateRoomStatus(selectedRoom.id, 'Booked');
    setBookingStep('success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getAmenityIcon = (amenity: string) => {
    const lower = amenity.toLowerCase();
    if (lower.includes('wifi')) return <Wifi className="w-3.5 h-3.5" />;
    if (lower.includes('tv')) return <Tv className="w-3.5 h-3.5" />;
    if (lower.includes('air') || lower.includes('ac')) return <Wind className="w-3.5 h-3.5" />;
    if (lower.includes('coffee') || lower.includes('breakfast')) return <Coffee className="w-3.5 h-3.5" />;
    return <Star className="w-3.5 h-3.5" />;
  };

  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'Standard':
        return { icon: BedDouble, gradient: 'from-zinc-400 to-zinc-500', text: 'text-zinc-400', bg: 'bg-zinc-800', border: 'border-zinc-700', badge: 'bg-zinc-500/10 text-zinc-400 ring-zinc-500/20' };
      case 'Deluxe':
        return { icon: Star, gradient: 'from-sky-400 to-blue-500', text: 'text-sky-400', bg: 'bg-sky-950', border: 'border-sky-800', badge: 'bg-sky-500/10 text-sky-400 ring-sky-500/20' };
      case 'Suite':
        return { icon: Gem, gradient: 'from-violet-400 to-purple-500', text: 'text-violet-400', bg: 'bg-violet-950', border: 'border-violet-800', badge: 'bg-violet-500/10 text-violet-400 ring-violet-500/20' };
      case 'Presidential':
        return { icon: Crown, gradient: 'from-amber-400 to-yellow-500', text: 'text-amber-400', bg: 'bg-amber-950', border: 'border-amber-800', badge: 'bg-amber-500/10 text-amber-400 ring-amber-500/20' };
      default:
        return { icon: BedDouble, gradient: 'from-zinc-400 to-zinc-500', text: 'text-zinc-400', bg: 'bg-zinc-800', border: 'border-zinc-700', badge: 'bg-zinc-500/10 text-zinc-400 ring-zinc-500/20' };
    }
  };

  const nights = Math.max(
    1,
    Math.ceil(
      (new Date(formData.checkOutDate).getTime() - new Date(formData.checkInDate).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  return (
    <div className="min-h-screen bg-[#09090b] relative overflow-hidden">
      {/* Noise Texture */}
      <div
        className="fixed inset-0 opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")',
        }}
      />

      {/* Ambient Glows */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/[0.03] rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-violet-600/[0.03] rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#09090b]/80 backdrop-blur-xl border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl opacity-30 group-hover:opacity-50 blur-sm transition-opacity duration-300" />
                <div className="relative bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-lg">
                  <Hotel className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <span className="text-lg font-bold text-white tracking-tight">Grand Hotel</span>
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-zinc-600" />
                  <span className="text-[11px] text-zinc-600">Luxury & Comfort</span>
                </div>
              </div>
            </div>
            <button
              onClick={onBackToAdmin}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-300 px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700 bg-zinc-900 transition-all duration-200"
            >
              Admin Login
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* BROWSE STEP */}
        {bookingStep === 'browse' && (
          <div className="space-y-10">
            {/* Hero */}
            <div
              className={`text-center py-16 transition-all duration-1000 ${
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6'
              }`}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-zinc-900 border border-zinc-800 rounded-full mb-6">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-xs font-medium text-zinc-400 tracking-wider uppercase">
                  Premium Accommodation
                </span>
              </div>
              <h1 className="text-5xl sm:text-6xl font-bold text-white tracking-tight mb-5">
                Welcome to{' '}
                <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                  Grand Hotel
                </span>
              </h1>
              <p className="text-lg text-zinc-500 max-w-2xl mx-auto leading-relaxed">
                Experience luxury and comfort in our beautifully appointed rooms.
                Book your stay today and enjoy world-class amenities.
              </p>
            </div>

            {/* Rooms Section */}
            <div>
              <div
                className={`flex items-center justify-between mb-6 transition-all duration-700 delay-200 ${
                  mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div>
                  <h2 className="text-2xl font-bold text-white">Available Rooms</h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    {rooms.filter((r) => r.status === 'Available').length} rooms ready for booking
                  </p>
                </div>
              </div>

              {rooms.filter((r) => r.status === 'Available').length === 0 ? (
                <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-16 text-center">
                  <div className="inline-flex p-5 rounded-2xl bg-zinc-800/50 border border-zinc-700/50 mb-5">
                    <BedDouble className="w-10 h-10 text-zinc-700" />
                  </div>
                  <p className="text-lg font-medium text-zinc-300">No rooms available</p>
                  <p className="text-sm text-zinc-600 mt-1">Please check back later</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {rooms
                    .filter((r) => r.status === 'Available')
                    .map((room, index) => {
                      const tc = getTypeConfig(room.type);
                      const TypeIcon = tc.icon;

                      return (
                        <div
                          key={room.id}
                          className={`group transition-all duration-500 ${
                            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                          }`}
                          style={{ transitionDelay: `${300 + index * 80}ms` }}
                        >
                          <div className="relative bg-zinc-900/80 rounded-xl border border-zinc-800 overflow-hidden hover:border-zinc-700 hover:-translate-y-1 transition-all duration-300">
                            {/* Room Visual */}
                            <div className={`relative h-44 bg-gradient-to-br ${tc.bg} flex items-center justify-center overflow-hidden`}>
                              <div className={`absolute inset-0 bg-gradient-to-br ${tc.gradient} opacity-5`} />
                              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />

                              {/* Decorative circles */}
                              <div className="absolute -top-8 -right-8 w-32 h-32 border border-white/[0.03] rounded-full" />
                              <div className="absolute -bottom-10 -left-10 w-40 h-40 border border-white/[0.03] rounded-full" />

                              <div className="relative">
                                <div className={`p-5 rounded-2xl bg-zinc-900/60 border ${tc.border} backdrop-blur-sm group-hover:scale-110 transition-transform duration-500`}>
                                  <TypeIcon className={`w-10 h-10 ${tc.text}`} />
                                </div>
                              </div>

                              {/* Type badge */}
                              <div className="absolute top-4 left-4">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${tc.badge} ring-1 backdrop-blur-sm`}>
                                  <TypeIcon className="w-3 h-3" />
                                  {room.type}
                                </span>
                              </div>
                            </div>

                            <div className="p-5 space-y-4">
                              {/* Room header */}
                              <div className="flex items-start justify-between">
                                <div>
                                  <h3 className="text-lg font-bold text-white">
                                    Room {room.roomNumber}
                                  </h3>
                                  <div className="flex items-center gap-1.5 mt-1 text-xs text-zinc-600">
                                    <Users className="w-3.5 h-3.5" />
                                    <span>Max {room.maxGuests || 2} guests</span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="flex items-baseline gap-0.5">
                                    <DollarSign className="w-4 h-4 text-emerald-500" />
                                    <span className="text-2xl font-bold text-white tabular-nums">
                                      {room.price}
                                    </span>
                                  </div>
                                  <span className="text-[11px] text-zinc-600">per night</span>
                                </div>
                              </div>

                              {/* Description */}
                              {room.description && (
                                <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">
                                  {room.description}
                                </p>
                              )}

                              {/* Amenities */}
                              {room.amenities && room.amenities.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {room.amenities.slice(0, 4).map((amenity, i) => (
                                    <span
                                      key={i}
                                      className="inline-flex items-center gap-1 px-2 py-1 bg-zinc-800 text-zinc-500 text-[11px] rounded-md border border-zinc-700/50"
                                    >
                                      {getAmenityIcon(amenity)}
                                      {amenity}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <div className="h-px bg-zinc-800" />

                              {/* Book button */}
                              <button
                                onClick={() => handleRoomSelect(room)}
                                className="group/btn relative w-full overflow-hidden"
                              >
                                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl opacity-0 group-hover/btn:opacity-60 blur-sm transition-opacity duration-300" />
                                <div className="relative flex items-center justify-center gap-2 py-3 bg-white text-black rounded-lg font-semibold text-sm hover:bg-zinc-200 active:scale-[0.98] transition-all duration-200">
                                  Book Now
                                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-200" />
                                </div>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FORM STEP */}
        {bookingStep === 'form' && selectedRoom && (
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => setBookingStep('browse')}
              className="group flex items-center gap-2 text-zinc-500 hover:text-zinc-300 mb-8 transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" />
              <span className="text-sm font-medium">Back to Rooms</span>
            </button>

            <div className="bg-zinc-900/80 rounded-xl border border-zinc-800 overflow-hidden">
              {/* Form Header */}
              <div className="p-6 border-b border-zinc-800">
                <div className="flex items-center gap-4">
                  {(() => {
                    const tc = getTypeConfig(selectedRoom.type);
                    const TypeIcon = tc.icon;
                    return (
                      <div className={`p-3 rounded-xl ${tc.bg} border ${tc.border}`}>
                        <TypeIcon className={`w-5 h-5 ${tc.text}`} />
                      </div>
                    );
                  })()}
                  <div>
                    <h2 className="text-xl font-bold text-white">Complete Your Booking</h2>
                    <p className="text-sm text-zinc-500 mt-0.5">
                      Room {selectedRoom.roomNumber} · {selectedRoom.type} · ${selectedRoom.price}/night
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {formError && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl animate-shake">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                      <p className="text-sm text-red-400 font-medium">{formError}</p>
                    </div>
                  </div>
                )}

                {/* Guest Info Section */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <User className="w-4 h-4 text-zinc-600" />
                    <h3 className="text-sm font-semibold text-zinc-400 tracking-wider uppercase">
                      Guest Information
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-500">Full Name *</label>
                      <div className="relative group/i">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within/i:text-zinc-400 transition-colors" />
                        <input
                          type="text"
                          required
                          value={formData.guestName}
                          onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 bg-zinc-800/60 border border-zinc-700/50 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:bg-zinc-800 transition-all duration-200"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-500">Phone Number *</label>
                      <div className="relative group/i">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within/i:text-zinc-400 transition-colors" />
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 bg-zinc-800/60 border border-zinc-700/50 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:bg-zinc-800 transition-all duration-200"
                          placeholder="+1 234 567 890"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-500">CNIC / ID Number *</label>
                    <div className="relative group/i">
                      <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within/i:text-zinc-400 transition-colors" />
                      <input
                        type="text"
                        required
                        value={formData.cnic}
                        onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-zinc-800/60 border border-zinc-700/50 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:bg-zinc-800 transition-all duration-200"
                        placeholder="Enter your ID number"
                      />
                    </div>
                  </div>
                </div>

                {/* Dates Section */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Calendar className="w-4 h-4 text-zinc-600" />
                    <h3 className="text-sm font-semibold text-zinc-400 tracking-wider uppercase">
                      Stay Dates
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-500">Check-in Date *</label>
                      <div className="relative group/i">
                        <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within/i:text-zinc-400 transition-colors" />
                        <input
                          type="date"
                          required
                          min={format(new Date(), 'yyyy-MM-dd')}
                          value={formData.checkInDate}
                          onChange={(e) => setFormData({ ...formData, checkInDate: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 bg-zinc-800/60 border border-zinc-700/50 rounded-lg text-sm text-zinc-200 focus:outline-none focus:border-zinc-600 focus:bg-zinc-800 transition-all duration-200 [color-scheme:dark]"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-zinc-500">Check-out Date *</label>
                      <div className="relative group/i">
                        <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within/i:text-zinc-400 transition-colors" />
                        <input
                          type="date"
                          required
                          min={formData.checkInDate}
                          value={formData.checkOutDate}
                          onChange={(e) => setFormData({ ...formData, checkOutDate: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 bg-zinc-800/60 border border-zinc-700/50 rounded-lg text-sm text-zinc-200 focus:outline-none focus:border-zinc-600 focus:bg-zinc-800 transition-all duration-200 [color-scheme:dark]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Booking Summary */}
                <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 overflow-hidden">
                  <div className="px-5 py-3 border-b border-zinc-700/50 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-sm font-semibold text-white">Booking Summary</h3>
                  </div>
                  <div className="p-5 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Room</span>
                      <span className="text-zinc-300 font-medium">
                        {selectedRoom.roomNumber} ({selectedRoom.type})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Price per night</span>
                      <span className="text-zinc-300 font-medium">${selectedRoom.price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Duration</span>
                      <span className="text-zinc-300 font-medium">
                        {nights} night{nights > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="h-px bg-zinc-700/50 my-1" />
                    <div className="flex justify-between items-baseline">
                      <span className="text-white font-semibold">Total</span>
                      <div className="flex items-baseline gap-0.5">
                        <DollarSign className="w-4 h-4 text-emerald-400" />
                        <span className="text-2xl font-bold text-white tabular-nums">
                          {calculateBookingAmount(selectedRoom.id, formData.checkInDate, formData.checkOutDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <button type="submit" className="group/btn relative w-full overflow-hidden">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl opacity-60 group-hover/btn:opacity-100 blur-sm transition-opacity duration-300" />
                  <div className="relative flex items-center justify-center gap-2.5 py-3.5 bg-white text-black rounded-xl font-semibold text-sm hover:bg-zinc-200 active:scale-[0.98] transition-all duration-200">
                    Confirm Booking
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-200" />
                    <div className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  </div>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SUCCESS STEP */}
        {bookingStep === 'success' && (
          <div className="max-w-lg mx-auto text-center py-20">
            <div className="relative inline-flex mb-8">
              <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-2xl animate-pulse" />
              <div className="relative w-24 h-24 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-emerald-400" />
              </div>
            </div>

            <h2 className="text-3xl font-bold text-white mb-3">Booking Confirmed!</h2>
            <p className="text-zinc-500 mb-10 max-w-sm mx-auto leading-relaxed">
              Thank you for choosing Grand Hotel. Your reservation has been confirmed.
              We look forward to welcoming you!
            </p>

            {/* Booking details card */}
            {selectedRoom && (
              <div className="bg-zinc-900/80 rounded-xl border border-zinc-800 p-5 mb-8 text-left">
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Guest</span>
                    <span className="text-zinc-300 font-medium">{formData.guestName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Room</span>
                    <span className="text-zinc-300 font-medium">
                      {selectedRoom.roomNumber} · {selectedRoom.type}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Check-in</span>
                    <span className="text-zinc-300 font-medium">
                      {format(new Date(formData.checkInDate), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Check-out</span>
                    <span className="text-zinc-300 font-medium">
                      {format(new Date(formData.checkOutDate), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  <div className="h-px bg-zinc-800" />
                  <div className="flex justify-between items-baseline">
                    <span className="text-white font-semibold">Total Paid</span>
                    <span className="text-lg font-bold text-emerald-400">
                      ${calculateBookingAmount(selectedRoom.id, formData.checkInDate, formData.checkOutDate)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={() => {
                  setBookingStep('browse');
                  setSelectedRoom(null);
                  setFormData({
                    guestName: '',
                    phone: '',
                    cnic: '',
                    checkInDate: format(new Date(), 'yyyy-MM-dd'),
                    checkOutDate: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
                  });
                  setRooms(getRooms().filter((r) => r.status !== 'Maintenance'));
                }}
                className="w-full py-3 bg-white text-black rounded-xl font-semibold text-sm hover:bg-zinc-200 active:scale-[0.98] transition-all duration-200"
              >
                Book Another Room
              </button>
              <button
                onClick={() => setBookingStep('browse')}
                className="w-full py-3 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-xl font-medium text-sm hover:text-zinc-300 hover:border-zinc-700 transition-all duration-200"
              >
                Back to Home
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-800/80 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Hotel className="w-4 h-4 text-zinc-700" />
              <span className="text-sm text-zinc-700">
                &copy; {new Date().getFullYear()} Grand Hotel
              </span>
            </div>
            <p className="text-xs text-zinc-800">All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Animations */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}