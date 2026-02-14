import { useEffect, useState } from 'react';
import {
  Building2,
  Users,
  CalendarCheck,
  TrendingUp,
  DollarSign,
  BedDouble,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Clock,
  Sparkles,
} from 'lucide-react';
import { getRooms, getBookings } from '../utils/storage';
import { Booking, DashboardStats } from '../types';
import { format, isSameDay, parseISO } from 'date-fns';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRooms: 0,
    availableRooms: 0,
    bookedRooms: 0,
    totalGuests: 0,
    todayCheckIns: 0,
    todayCheckOuts: 0,
  });
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const rooms = getRooms();
    const bookings = getBookings();
    const today = new Date();

    const availableRooms = rooms.filter((r) => r.status === 'Available').length;
    const bookedRooms = rooms.filter((r) => r.status === 'Booked').length;

    const activeGuests = bookings.filter(
      (b) => b.status === 'Checked-in'
    ).length;

    const todayCheckIns = bookings.filter((b) => {
      const checkInDate = parseISO(b.checkInDate);
      return isSameDay(checkInDate, today) && b.status !== 'Cancelled';
    }).length;

    const todayCheckOuts = bookings.filter((b) => {
      const checkOutDate = parseISO(b.checkOutDate);
      return isSameDay(checkOutDate, today) && b.status === 'Checked-in';
    }).length;

    setStats({
      totalRooms: rooms.length,
      availableRooms,
      bookedRooms,
      totalGuests: activeGuests,
      todayCheckIns,
      todayCheckOuts,
    });

    const revenue = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    setTotalRevenue(revenue);

    const sorted = [...bookings]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
    setRecentBookings(sorted);

    setTimeout(() => setMounted(true), 100);
  }, []);

  const statCards = [
    {
      title: 'Total Rooms',
      value: stats.totalRooms,
      icon: Building2,
      gradient: 'from-blue-500 to-blue-600',
      bgGlow: 'bg-blue-500/10',
      iconBg: 'bg-blue-500/15',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-100',
    },
    {
      title: 'Available Rooms',
      value: stats.availableRooms,
      icon: BedDouble,
      gradient: 'from-emerald-500 to-emerald-600',
      bgGlow: 'bg-emerald-500/10',
      iconBg: 'bg-emerald-500/15',
      textColor: 'text-emerald-600',
      borderColor: 'border-emerald-100',
    },
    {
      title: 'Booked Rooms',
      value: stats.bookedRooms,
      icon: CalendarCheck,
      gradient: 'from-amber-500 to-orange-500',
      bgGlow: 'bg-amber-500/10',
      iconBg: 'bg-amber-500/15',
      textColor: 'text-amber-600',
      borderColor: 'border-amber-100',
    },
    {
      title: 'Active Guests',
      value: stats.totalGuests,
      icon: Users,
      gradient: 'from-violet-500 to-purple-600',
      bgGlow: 'bg-violet-500/10',
      iconBg: 'bg-violet-500/15',
      textColor: 'text-violet-600',
      borderColor: 'border-violet-100',
    },
  ];

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20';
      case 'Checked-in':
        return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20';
      case 'Checked-out':
        return 'bg-slate-50 text-slate-700 ring-1 ring-slate-600/20';
      case 'Cancelled':
        return 'bg-red-50 text-red-700 ring-1 ring-red-600/20';
      default:
        return 'bg-gray-50 text-gray-700 ring-1 ring-gray-600/20';
    }
  };

  const getStatusDot = (status: Booking['status']) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-blue-500';
      case 'Checked-in':
        return 'bg-emerald-500';
      case 'Checked-out':
        return 'bg-slate-400';
      case 'Cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div
        className={`flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 transition-all duration-700 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-medium text-amber-600 tracking-wide uppercase">
              Overview
            </span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Dashboard
          </h1>
          <p className="text-gray-500 mt-1.5 text-[15px]">
            Welcome back! Here's what's happening at your hotel today.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl border border-gray-200 shadow-sm">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-600">
            {format(new Date(), 'EEEE, MMMM do, yyyy')}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, index) => (
          <div
            key={card.title}
            className={`group relative bg-white rounded-2xl p-6 border ${card.borderColor} shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-500 cursor-default overflow-hidden ${
              mounted
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-6'
            }`}
            style={{ transitionDelay: `${index * 100 + 200}ms` }}
          >
            {/* Decorative glow */}
            <div
              className={`absolute -top-12 -right-12 w-32 h-32 ${card.bgGlow} rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
            />

            <div className="relative flex items-start justify-between">
              <div className="space-y-3">
                <p className="text-sm font-medium text-gray-500 tracking-wide">
                  {card.title}
                </p>
                <p className="text-4xl font-bold text-gray-900 tabular-nums">
                  {card.value}
                </p>
              </div>
              <div
                className={`${card.iconBg} p-3.5 rounded-2xl transition-transform duration-300 group-hover:scale-110`}
              >
                <card.icon className={`w-6 h-6 ${card.textColor}`} />
              </div>
            </div>

            {/* Bottom accent line */}
            <div
              className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${card.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
            />
          </div>
        ))}
      </div>

      {/* Today's Activity & Revenue */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-3 gap-6 transition-all duration-700 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
        style={{ transitionDelay: '600ms' }}
      >
        {/* Today's Activity */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gray-100 p-2 rounded-xl">
              <Activity className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Today's Activity
              </h2>
              <p className="text-sm text-gray-500">
                Real-time check-in and check-out overview
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="group relative flex items-center gap-5 p-5 bg-gradient-to-br from-emerald-50 to-green-50/50 rounded-2xl border border-emerald-100/60 hover:border-emerald-200 transition-all duration-300">
              <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-emerald-100/50 group-hover:shadow-md transition-shadow">
                <ArrowDownRight className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-emerald-700/70">
                  Check-ins Today
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-1 tabular-nums">
                  {stats.todayCheckIns}
                </p>
              </div>
            </div>

            <div className="group relative flex items-center gap-5 p-5 bg-gradient-to-br from-amber-50 to-orange-50/50 rounded-2xl border border-amber-100/60 hover:border-amber-200 transition-all duration-300">
              <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-amber-100/50 group-hover:shadow-md transition-shadow">
                <ArrowUpRight className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-amber-700/70">
                  Check-outs Today
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-1 tabular-nums">
                  {stats.todayCheckOuts}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Revenue Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 rounded-2xl p-6 text-white">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
          <div className="absolute top-4 right-4 w-20 h-20 border border-white/5 rounded-full" />
          <div className="absolute top-8 right-8 w-12 h-12 border border-white/5 rounded-full" />

          <div className="relative">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-white/10 backdrop-blur-sm p-2.5 rounded-xl border border-white/10">
                <DollarSign className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="font-medium text-white/80 text-sm tracking-wide">
                Total Revenue
              </span>
            </div>

            <p className="text-5xl font-bold tracking-tight">
              <span className="text-white/50 text-3xl">$</span>
              {totalRevenue.toLocaleString()}
            </p>

            <div className="flex items-center gap-2 mt-6 pt-5 border-t border-white/10">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/20 rounded-lg">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs font-medium text-emerald-400">
                  All time
                </span>
              </div>
              <span className="text-sm text-white/40">Lifetime earnings</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div
        className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-700 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
        style={{ transitionDelay: '800ms' }}
      >
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Bookings
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Latest reservation activity
            </p>
          </div>
          <span className="text-xs font-medium text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg">
            Last {recentBookings.length} bookings
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Guest
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Room
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Check-in
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Check-out
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="bg-gray-100 p-4 rounded-2xl">
                        <CalendarCheck className="w-8 h-8 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          No bookings yet
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Bookings will appear here once created
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                recentBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="group hover:bg-gray-50/80 transition-colors duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm shadow-sm">
                          {booking.guestName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">
                            {booking.guestName}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {booking.phone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 rounded-lg text-sm font-medium text-gray-700">
                        <BedDouble className="w-3.5 h-3.5 text-gray-400" />
                        {booking.roomNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {format(parseISO(booking.checkInDate), 'MMM dd, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {format(parseISO(booking.checkOutDate), 'MMM dd, yyyy')}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(
                          booking.status
                        )}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${getStatusDot(
                            booking.status
                          )}`}
                        />
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm font-bold text-gray-900 tabular-nums">
                        ${(booking.totalAmount || 0).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}