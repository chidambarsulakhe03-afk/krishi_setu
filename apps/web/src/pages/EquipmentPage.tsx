import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Tractor,
  Search,
  MapPin,
  Calendar,
  CheckCircle2,
  Star,
  Clock,
  X,
  AlertCircle,
  ShieldCheck,
  Check
} from 'lucide-react';

export const EquipmentPage: React.FC = () => {
  const { user } = useAuth();

  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('');

  // Booking Modal State
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [durationUnits, setDurationUnits] = useState('4');
  const [cropType, setCropType] = useState('Field Preparation');
  const [workNotes, setWorkNotes] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const equipmentTypes = [
    { id: 'all', label: 'All Machinery' },
    { id: 'tractor', label: '🚜 Tractors & Tillers' },
    { id: 'drone_sprayer', label: '🚁 Drone Sprayers' },
    { id: 'rotavator', label: '⚙️ Rotavators & Ploughs' },
    { id: 'harvester', label: '🌾 Combine Harvesters' },
  ];

  const fetchEquipment = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (typeFilter !== 'all') params.type = typeFilter;
      if (districtFilter) params.district = districtFilter;

      const res = await api.getEquipment(params);
      if (res.success && res.data) {
        setEquipmentList(res.data.equipment || []);
      }
    } catch (err) {
      console.error('Failed to load equipment:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, [typeFilter]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to book agricultural equipment.');
      return;
    }

    setSubmittingBooking(true);
    setBookingError(null);
    setBookingSuccess(null);

    try {
      const payload = {
        equipmentId: selectedItem._id,
        startDate,
        endDate,
        durationUnits: Number(durationUnits),
        cropType,
        notes: workNotes
      };

      const res = await api.bookEquipment(selectedItem._id, payload);
      if (res.success) {
        setBookingSuccess(`Booking request sent to owner ${selectedItem.ownerName}! We will notify you once confirmed.`);
      } else {
        setBookingError(res.error || 'Failed to submit booking.');
      }
    } catch (err: any) {
      setBookingError(err.message || 'Error communicating with server.');
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b">
        <div>
          <span className="badge-forest mb-1.5">Affordable Machinery Access</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Farm Equipment & Machinery Rental
          </h1>
          <p className="text-xs text-gray-500">
            Rent verified tractors, rotavators, power tillers, and DGCA drone sprayers with experienced local operators.
          </p>
        </div>

        <Link
          to="/equipment/my-bookings"
          className="btn-outline py-2.5 px-4 text-xs sm:text-sm font-semibold shrink-0"
        >
          <Calendar className="w-4 h-4 text-forest-800" />
          <span>My Rental Bookings</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {equipmentTypes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id)}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                  typeFilter === t.id
                    ? 'bg-forest-800 text-white font-semibold'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px]">
            <MapPin className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              onBlur={fetchEquipment}
              placeholder="Search by district..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800"
            />
          </div>
        </div>
      </div>

      {/* Equipment Grid */}
      {loading ? (
        <div className="text-center py-16 space-y-2">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-gray-500">Finding nearby available farm machinery...</p>
        </div>
      ) : equipmentList.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <Tractor className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="font-bold text-gray-700">No equipment found matching criteria</h3>
          <p className="text-xs text-gray-500">Try choosing a different machinery category or clearing district.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {equipmentList.map((item) => (
            <div key={item._id} className="card flex flex-col justify-between group space-y-4 hover:border-forest-700">
              <div className="space-y-3">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-2 left-2 bg-forest-800 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                    {item.type.replace('_', ' ').toUpperCase()}
                  </span>
                  {item.horsePower && item.horsePower > 0 && (
                    <span className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] font-medium px-1.5 py-0.5 rounded backdrop-blur-xs">
                      {item.horsePower} HP
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 bg-emerald-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow">
                    Available
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-bold text-base text-gray-900 group-hover:text-forest-800 transition">
                    {item.title}
                  </h3>
                  <p className="text-xs text-forest-700 font-medium">Model: {item.machineModel}</p>
                </div>

                <div className="p-2.5 bg-gray-50 rounded-xl space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <MapPin className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                    <span>{item.location?.village ? `${item.location.village}, ` : ''}{item.location?.district}, {item.location?.state}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <ShieldCheck className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                    <span>Includes Driver: {item.includesOperator ? 'Yes (Certified)' : 'No'}</span>
                  </div>
                  <div className="text-[11px] text-gray-500 italic mt-1">
                    "{item.cancellationPolicy}"
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t">
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="text-lg font-extrabold text-forest-900">
                      ₹{item.rate}
                    </span>
                    <span className="text-xs text-gray-500"> / {item.pricingType}</span>
                  </div>

                  <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{item.rating || 4.9}</span>
                    <span className="text-gray-400 font-normal">({item.totalBookings || 0} jobs)</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedItem(item);
                    setBookingSuccess(null);
                    setBookingError(null);
                  }}
                  className="w-full btn-primary text-xs py-2"
                >
                  <Tractor className="w-3.5 h-3.5" />
                  Request Rental Booking
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Request Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-start pb-3 border-b">
              <div>
                <span className="badge-forest mb-1">{selectedItem.type.toUpperCase()}</span>
                <h3 className="font-bold text-lg text-gray-900">{selectedItem.title}</h3>
                <p className="text-xs text-forest-800 font-semibold">Rate: ₹{selectedItem.rate} / {selectedItem.pricingType}</p>
              </div>
              <button onClick={() => setSelectedItem(null)} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-emerald-900 text-base">Booking Request Submitted!</h4>
                <p className="text-xs text-gray-600 max-w-sm mx-auto">{bookingSuccess}</p>
                <div className="flex gap-2 justify-center pt-2">
                  <Link to="/equipment/my-bookings" className="btn-primary text-xs">
                    View My Bookings
                  </Link>
                  <button onClick={() => setSelectedItem(null)} className="btn-outline text-xs">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs">
                {bookingError && (
                  <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Work Start Date</label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Estimated {selectedItem.pricingType === 'hourly' ? 'Hours' : 'Units'}</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={72}
                      value={durationUnits}
                      onChange={(e) => setDurationUnits(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Crop / Field Activity</label>
                  <input
                    type="text"
                    value={cropType}
                    onChange={(e) => setCropType(e.target.value)}
                    placeholder="e.g. Tomato Bed Plowing, Paddy Bund Leveling..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Special Field Instructions for Driver</label>
                  <textarea
                    rows={2}
                    value={workNotes}
                    onChange={(e) => setWorkNotes(e.target.value)}
                    placeholder="e.g. Near village canal bridge; muddy conditions on eastern corner..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>

                <div className="p-3 bg-forest-50 rounded-2xl flex justify-between items-center text-xs">
                  <div>
                    <span className="text-gray-600 block">Calculated Total Estimate:</span>
                    <span className="text-[10px] text-gray-500">{durationUnits} units × ₹{selectedItem.rate}</span>
                  </div>
                  <span className="text-lg font-extrabold text-forest-900">
                    ₹{(Number(durationUnits) || 1) * selectedItem.rate}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="w-full btn-primary py-3 text-sm font-semibold"
                >
                  {submittingBooking ? 'Sending Booking Request...' : 'Confirm Rental Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
