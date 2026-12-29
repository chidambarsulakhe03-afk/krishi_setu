import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  ShoppingBag,
  Tractor,
  PackageCheck,
  Calendar,
  CheckCircle2,
  Clock,
  TrendingUp,
  Plus,
  Truck
} from 'lucide-react';

export const SellerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTabState] = useState<'orders' | 'bookings'>(
    tabParam === 'bookings' ? 'bookings' : 'orders'
  );
  const setActiveTab = (tab: 'orders' | 'bookings') => {
    setActiveTabState(tab);
    setSearchParams({ tab }, { replace: true });
  };
  useEffect(() => {
    if (tabParam === 'orders' || tabParam === 'bookings') {
      setActiveTabState(tabParam);
    }
  }, [tabParam]);
  const [orders, setOrders] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [oRes, bRes] = await Promise.all([
        api.getSellerOrders(),
        api.getOwnerBookings()
      ]);
      if (oRes.success) setOrders(oRes.data.orders || []);
      if (bRes.success) setBookings(bRes.data.bookings || []);
    } catch (err) {
      console.error('Failed to load seller dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateBookingStatus = async (id: string, status: string) => {
    try {
      const res = await api.updateBookingStatus(id, status);
      if (res.success) {
        fetchData();
      } else {
        alert(res.error || 'Failed to update status.');
      }
    } catch (err: any) {
      alert(err.message || 'Error communicating with server.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b">
        <div>
          <span className="badge-forest mb-1.5">Supplier & Machinery Hub</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Seller & Equipment Owner Dashboard
          </h1>
          <p className="text-xs text-gray-500">
            Fulfill agricultural supply orders and manage tractor & drone rental schedules.
          </p>
        </div>

        <div className="flex gap-2">
          <Link to="/marketplace" className="btn-primary text-xs py-2 px-3.5">
            <ShoppingBag className="w-3.5 h-3.5" />
            View Marketplace
          </Link>
          <Link to="/equipment" className="btn-secondary text-xs py-2 px-3.5">
            <Tractor className="w-3.5 h-3.5" />
            Equipment Directory
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 text-center space-y-1">
          <span className="text-xs text-gray-500 font-medium">Customer Supply Orders</span>
          <span className="text-2xl font-extrabold text-forest-900 block">{orders.length}</span>
          <span className="text-[10px] text-emerald-600 font-semibold">Active Orders</span>
        </div>
        <div className="card p-4 text-center space-y-1">
          <span className="text-xs text-gray-500 font-medium">Machinery Rental Requests</span>
          <span className="text-2xl font-extrabold text-forest-900 block">{bookings.length}</span>
          <span className="text-[10px] text-amber-600 font-semibold">Bookings Logged</span>
        </div>
        <div className="card p-4 text-center space-y-1">
          <span className="text-xs text-gray-500 font-medium">Total Revenue Generated</span>
          <span className="text-2xl font-extrabold text-forest-900 block">
            ₹{(orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0) + bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)).toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-gray-500">Gross Platform Value</span>
        </div>
        <div className="card p-4 text-center space-y-1">
          <span className="text-xs text-gray-500 font-medium">Supplier Verification</span>
          <span className="text-lg font-bold text-emerald-700 block mt-1">Verified Partner</span>
          <span className="text-[10px] text-gray-500">State Agri Approved</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b pb-2">
        <button
          onClick={() => setActiveTab('orders')}
          className={`text-xs px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
            activeTab === 'orders' ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          Customer Supply Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`text-xs px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
            activeTab === 'bookings' ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          Equipment Hire Requests ({bookings.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs text-gray-500">Loading fulfillment data...</div>
      ) : activeTab === 'orders' ? (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="card text-center py-12 text-xs text-gray-500">
              No orders placed for your supplies yet.
            </div>
          ) : (
            orders.map((o) => (
              <div key={o._id} className="card p-4 space-y-3 text-xs">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-bold text-sm text-gray-900">Order #{o._id.slice(-6).toUpperCase()}</span>
                    <p className="text-gray-500">Buyer: <strong>{o.buyerName}</strong></p>
                    <p className="text-gray-500">Delivery: {o.shippingAddress?.village}, {o.shippingAddress?.district}, {o.shippingAddress?.state}</p>
                  </div>
                  <span className="badge-forest font-bold">{o.status.toUpperCase()}</span>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl space-y-1 border">
                  {o.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-gray-700">
                      <span>{item.title} (x{item.quantity})</span>
                      <span className="font-semibold">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-1 font-bold text-forest-900">
                  <span>Total Settlement Amount:</span>
                  <span className="text-base">₹{o.totalAmount}</span>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="card text-center py-12 text-xs text-gray-500">
              No equipment hire requests received yet.
            </div>
          ) : (
            bookings.map((b) => (
              <div key={b._id} className="card p-4 space-y-3 text-xs">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-bold text-sm text-gray-900">{b.equipmentTitle}</span>
                    <p className="text-gray-600">Farmer: <strong>{b.farmerName}</strong></p>
                    <p className="text-gray-500">Date: {b.startDate} • Units: {b.durationUnits}</p>
                    {b.cropType && <p className="text-forest-800">Task: {b.cropType}</p>}
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                    b.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {b.status.toUpperCase()}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="font-bold text-forest-900 text-sm">₹{b.totalAmount}</span>
                  {b.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateBookingStatus(b._id, 'confirmed')}
                        className="btn-primary py-1 px-3 text-xs"
                      >
                        Confirm Booking
                      </button>
                      <button
                        onClick={() => handleUpdateBookingStatus(b._id, 'cancelled')}
                        className="btn-outline py-1 px-3 text-xs text-red-600"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => handleUpdateBookingStatus(b._id, 'completed')}
                      className="btn-primary py-1 px-3 text-xs"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
