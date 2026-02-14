import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  BedDouble,
  Filter,
  Users,
  DollarSign,
  Sparkles,
  Star,
  Crown,
  Gem,
  ChevronDown,
  X,
  Hash,
} from 'lucide-react';
import { Room, RoomType, RoomStatus } from '../types';
import { getRooms, saveRoom, deleteRoom, generateId } from '../utils/storage';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';

const roomTypes: RoomType[] = ['Standard', 'Deluxe', 'Suite', 'Presidential'];
const roomStatuses: RoomStatus[] = ['Available', 'Booked', 'Maintenance'];

export function RoomManagement() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filteredRooms, setFilteredRooms] = useState<Room[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<RoomStatus | 'All'>('All');
  const [typeFilter, setTypeFilter] = useState<RoomType | 'All'>('All');
  const [mounted, setMounted] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deleteRoomId, setDeleteRoomId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Room>>({
    roomNumber: '',
    type: 'Standard',
    price: 0,
    status: 'Available',
    description: '',
    maxGuests: 2,
    amenities: [],
  });

  useEffect(() => {
    loadRooms();
    setTimeout(() => setMounted(true), 50);
  }, []);

  useEffect(() => {
    filterRooms();
  }, [rooms, searchQuery, statusFilter, typeFilter]);

  const loadRooms = () => {
    const data = getRooms();
    setRooms(data);
  };

  const filterRooms = () => {
    let filtered = [...rooms];
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (room) =>
          room.roomNumber.toLowerCase().includes(query) ||
          room.type.toLowerCase().includes(query) ||
          room.description?.toLowerCase().includes(query)
      );
    }
    if (statusFilter !== 'All') {
      filtered = filtered.filter((room) => room.status === statusFilter);
    }
    if (typeFilter !== 'All') {
      filtered = filtered.filter((room) => room.type === typeFilter);
    }
    setFilteredRooms(filtered);
  };

  const handleOpenModal = (room?: Room) => {
    if (room) {
      setEditingRoom(room);
      setFormData({ ...room });
    } else {
      setEditingRoom(null);
      setFormData({
        roomNumber: '',
        type: 'Standard',
        price: 0,
        status: 'Available',
        description: '',
        maxGuests: 2,
        amenities: [],
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRoom(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const roomData: Room = {
      id: editingRoom?.id || generateId(),
      roomNumber: formData.roomNumber || '',
      type: (formData.type as RoomType) || 'Standard',
      price: Number(formData.price) || 0,
      status: (formData.status as RoomStatus) || 'Available',
      description: formData.description || '',
      maxGuests: Number(formData.maxGuests) || 2,
      amenities: formData.amenities || [],
    };
    saveRoom(roomData);
    loadRooms();
    handleCloseModal();
  };

  const handleDelete = (roomId: string) => {
    deleteRoom(roomId);
    loadRooms();
    setDeleteRoomId(null);
  };

  const getStatusConfig = (status: RoomStatus) => {
    switch (status) {
      case 'Available':
        return { dot: 'bg-emerald-500', text: 'text-emerald-500', bg: 'bg-emerald-500/10', ring: 'ring-emerald-500/30' };
      case 'Booked':
        return { dot: 'bg-amber-500', text: 'text-amber-500', bg: 'bg-amber-500/10', ring: 'ring-amber-500/30' };
      case 'Maintenance':
        return { dot: 'bg-red-500', text: 'text-red-500', bg: 'bg-red-500/10', ring: 'ring-red-500/30' };
      default:
        return { dot: 'bg-zinc-500', text: 'text-zinc-500', bg: 'bg-zinc-500/10', ring: 'ring-zinc-500/30' };
    }
  };

  const getTypeConfig = (type: RoomType) => {
    switch (type) {
      case 'Standard':
        return { icon: BedDouble, gradient: 'from-zinc-400 to-zinc-500', text: 'text-zinc-400', bg: 'bg-zinc-800', border: 'border-zinc-700' };
      case 'Deluxe':
        return { icon: Star, gradient: 'from-sky-400 to-blue-500', text: 'text-sky-400', bg: 'bg-sky-950', border: 'border-sky-800' };
      case 'Suite':
        return { icon: Gem, gradient: 'from-violet-400 to-purple-500', text: 'text-violet-400', bg: 'bg-violet-950', border: 'border-violet-800' };
      case 'Presidential':
        return { icon: Crown, gradient: 'from-amber-400 to-yellow-500', text: 'text-amber-400', bg: 'bg-amber-950', border: 'border-amber-800' };
      default:
        return { icon: BedDouble, gradient: 'from-zinc-400 to-zinc-500', text: 'text-zinc-400', bg: 'bg-zinc-800', border: 'border-zinc-700' };
    }
  };

  const activeFilters = (statusFilter !== 'All' ? 1 : 0) + (typeFilter !== 'All' ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#09090b] relative overflow-hidden">
      {/* Subtle Noise Texture */}
      <div className="fixed inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")' }} />

      {/* Very Subtle Ambient Glow */}
      <div className="fixed top-0 left-1/3 w-[500px] h-[500px] bg-blue-600/[0.03] rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] bg-violet-600/[0.03] rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div
          className={`flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-semibold text-amber-500/80 tracking-[0.2em] uppercase">
                Management
              </span>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Rooms</h1>
            <p className="text-zinc-500 mt-1 text-sm">
              Manage hotel rooms and their availability
            </p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="group flex items-center gap-2 px-5 py-2.5 bg-white text-black rounded-lg font-semibold text-sm hover:bg-zinc-200 active:scale-[0.98] transition-all duration-200"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            Add Room
          </button>
        </div>

        {/* Filters */}
        <div
          className={`transition-all duration-700 delay-150 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        >
          <div className="bg-zinc-900/80 rounded-xl border border-zinc-800 p-4">
            <div className="flex flex-col lg:flex-row gap-3">
              {/* Search */}
              <div className="flex-1 relative group/s">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within/s:text-zinc-400 transition-colors" />
                <input
                  type="text"
                  placeholder="Search rooms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-9 py-2.5 bg-zinc-800/60 border border-zinc-700/50 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:bg-zinc-800 transition-all duration-200"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-2.5 bg-zinc-800/60 border border-zinc-700/50 rounded-lg">
                  <Filter className="w-3.5 h-3.5 text-zinc-500" />
                  {activeFilters > 0 && (
                    <span className="w-4 h-4 flex items-center justify-center bg-white text-black text-[10px] font-bold rounded-full">
                      {activeFilters}
                    </span>
                  )}
                </div>

                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as RoomStatus | 'All')}
                    className="appearance-none pl-3 pr-8 py-2.5 bg-zinc-800/60 border border-zinc-700/50 rounded-lg text-sm text-zinc-300 focus:outline-none focus:border-zinc-600 cursor-pointer transition-colors"
                  >
                    <option value="All" className="bg-zinc-900">All Status</option>
                    {roomStatuses.map((s) => <option key={s} value={s} className="bg-zinc-900">{s}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as RoomType | 'All')}
                    className="appearance-none pl-3 pr-8 py-2.5 bg-zinc-800/60 border border-zinc-700/50 rounded-lg text-sm text-zinc-300 focus:outline-none focus:border-zinc-600 cursor-pointer transition-colors"
                  >
                    <option value="All" className="bg-zinc-900">All Types</option>
                    {roomTypes.map((t) => <option key={t} value={t} className="bg-zinc-900">{t}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600 pointer-events-none" />
                </div>

                {activeFilters > 0 && (
                  <button
                    onClick={() => { setStatusFilter('All'); setTypeFilter('All'); setSearchQuery(''); }}
                    className="px-3 py-2.5 text-xs font-medium text-red-400 hover:text-red-300 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 rounded-lg transition-all"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Summary bar */}
            <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between">
              <p className="text-xs text-zinc-600">
                <span className="text-zinc-400 font-medium">{filteredRooms.length}</span> of{' '}
                <span className="text-zinc-400 font-medium">{rooms.length}</span> rooms
              </p>
              <div className="flex items-center gap-4">
                {roomStatuses.map((s) => {
                  const c = getStatusConfig(s);
                  const count = rooms.filter((r) => r.status === s).length;
                  return (
                    <div key={s} className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                      <span className="text-[11px] text-zinc-600">{count} {s}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {filteredRooms.length === 0 ? (
          <div
            className={`transition-all duration-700 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
          >
            <div className="bg-zinc-900/50 rounded-xl border border-zinc-800 p-16 text-center">
              <div className="inline-flex p-5 rounded-2xl bg-zinc-800/50 border border-zinc-700/50 mb-5">
                <BedDouble className="w-10 h-10 text-zinc-700" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-300 mb-2">No rooms found</h3>
              <p className="text-sm text-zinc-600 max-w-xs mx-auto">
                {searchQuery || statusFilter !== 'All' || typeFilter !== 'All'
                  ? 'Try adjusting your filters to find what you\'re looking for'
                  : 'Start by adding your first room to the system'}
              </p>
              {!(searchQuery || statusFilter !== 'All' || typeFilter !== 'All') && (
                <button
                  onClick={() => handleOpenModal()}
                  className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-white text-black text-sm font-semibold rounded-lg hover:bg-zinc-200 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add First Room
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredRooms.map((room, index) => {
              const sc = getStatusConfig(room.status);
              const tc = getTypeConfig(room.type);
              const TypeIcon = tc.icon;

              return (
                <div
                  key={room.id}
                  className={`group transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
                  style={{ transitionDelay: `${250 + index * 60}ms` }}
                >
                  <div className="relative bg-zinc-900/80 rounded-xl border border-zinc-800 overflow-hidden hover:border-zinc-700 hover:-translate-y-0.5 transition-all duration-300">
                    {/* Top gradient accent */}
                    <div className={`h-0.5 bg-gradient-to-r ${tc.gradient} opacity-40 group-hover:opacity-80 transition-opacity duration-300`} />

                    <div className="p-5 space-y-4">
                      {/* Room header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${tc.bg} border ${tc.border} group-hover:scale-105 transition-transform duration-300`}>
                            <TypeIcon className={`w-4 h-4 ${tc.text}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Hash className="w-3 h-3 text-zinc-600" />
                              <h3 className="text-base font-bold text-white">{room.roomNumber}</h3>
                            </div>
                            <span className={`text-xs font-medium ${tc.text} opacity-80`}>{room.type}</span>
                          </div>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-semibold ${sc.bg} ${sc.text} ring-1 ${sc.ring}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${sc.dot} ${room.status === 'Available' ? 'animate-pulse' : ''}`} />
                          {room.status}
                        </span>
                      </div>

                      {/* Price */}
                      <div className="flex items-baseline gap-0.5">
                        <DollarSign className="w-4 h-4 text-zinc-500" />
                        <span className="text-2xl font-bold text-white tabular-nums">{room.price}</span>
                        <span className="text-xs text-zinc-600 ml-1">/ night</span>
                      </div>

                      {/* Description */}
                      {room.description && (
                        <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">{room.description}</p>
                      )}

                      {/* Guests */}
                      <div className="flex items-center gap-1.5 text-xs text-zinc-600">
                        <Users className="w-3.5 h-3.5" />
                        <span>Max {room.maxGuests || 2} guest{(room.maxGuests || 2) > 1 ? 's' : ''}</span>
                      </div>

                      {/* Amenities */}
                      {room.amenities && room.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {room.amenities.slice(0, 3).map((a, i) => (
                            <span key={i} className="px-2 py-0.5 bg-zinc-800 text-zinc-500 text-[11px] rounded border border-zinc-700/50">
                              {a}
                            </span>
                          ))}
                          {room.amenities.length > 3 && (
                            <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 text-[11px] rounded border border-zinc-700/50 font-medium">
                              +{room.amenities.length - 3}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Divider */}
                      <div className="h-px bg-zinc-800" />

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModal(room)}
                          className="flex-1 group/e flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-400 bg-zinc-800 rounded-lg border border-zinc-700/50 hover:text-white hover:border-zinc-600 hover:bg-zinc-750 transition-all duration-200"
                        >
                          <Edit2 className="w-3.5 h-3.5 group-hover/e:rotate-12 transition-transform duration-200" />
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteRoomId(room.id)}
                          className="group/d flex items-center justify-center px-3 py-2 text-xs font-medium text-zinc-500 bg-zinc-800 rounded-lg border border-zinc-700/50 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/5 transition-all duration-200"
                        >
                          <Trash2 className="w-3.5 h-3.5 group-hover/d:scale-110 transition-transform duration-200" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingRoom ? 'Edit Room' : 'Add New Room'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Room Number *</label>
              <input type="text" required value={formData.roomNumber} onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="e.g., 101" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Room Type *</label>
              <select required value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value as RoomType })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                {roomTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price per Night ($) *</label>
              <input type="number" required min="0" value={formData.price} onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Guests *</label>
              <input type="number" required min="1" max="10" value={formData.maxGuests} onChange={(e) => setFormData({ ...formData, maxGuests: Number(e.target.value) })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as RoomStatus })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              {roomStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Room description..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amenities (comma separated)</label>
            <input type="text" value={formData.amenities?.join(', ') || ''} onChange={(e) => setFormData({ ...formData, amenities: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Wi-Fi, TV, Air Conditioning..." />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">{editingRoom ? 'Update Room' : 'Add Room'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteRoomId}
        onClose={() => setDeleteRoomId(null)}
        onConfirm={() => deleteRoomId && handleDelete(deleteRoomId)}
        title="Delete Room"
        message="Are you sure you want to delete this room? This action cannot be undone."
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
}