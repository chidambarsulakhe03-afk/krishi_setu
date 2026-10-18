import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Tractor, ArrowLeft, Calendar, CheckCircle2, XCircle, Clock } from 'lucide-react';

export const MyBookingsPage: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.getMyBookings();
      if (res.success && res.data) {
        setBookings(res.data.bookings || []);
      }
    } catch (err) {
      console.error('Failed to load my bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this machinery booking?')) return;
    try {
      const res = await api.updateBookingStatus(bookingId, 'cancelled');
      if (res.success) {
        fetchBookings();
      } else {
        alert(res.error || 'Failed to cancel booking.');
      }
    } catch (err: any) {
      alert(err.message || 'Error communicating with server.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <Link to="/equipment" className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Equipment Directory
        </Link>
      </div>

      <div className="flex justify-between items-center pb-3 border-b">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-900 tracking-tight">
            My Farm Machinery Bookings
          </h1>
          <p className="text-xs text-gray-500">
            Track confirmation status, scheduled dates, and machinery owner contact details.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 space-y-2">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-gray-500">Loading your bookings...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <Tractor className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="font-bold text-gray-700">No machinery bookings found</h3>
          <p className="text-xs text-gray-500">You haven't requested any machinery rentals yet.</p>
          <Link to="/equipment" className="btn-primary text-xs mx-auto inline-flex">
            Browse Machinery Directory
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="card flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-gray-900">{b.equipmentTitle}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                    b.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    b.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {b.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-600">
                  Scheduled for: <strong>{b.startDate}</strong> ({b.durationUnits} Units) • Owner: <strong>{b.ownerName}</strong> ({b.ownerPhone})
                </p>
                {b.cropType && <p className="text-gray-500">Field Task: {b.cropType}</p>}
                {b.notes && <p className="italic text-gray-500">"{b.notes}"</p>}
              </div>

              <div className="flex sm:flex-col items-end gap-2 shrink-0">
                <span className="text-base font-extrabold text-forest-900">₹{b.totalAmount}</span>
                {b.status === 'pending' && (
                  <button
                    onClick={() => handleCancel(b._id)}
                    className="text-red-600 hover:text-red-700 hover:underline font-semibold"
                  >
                    Cancel Request
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
