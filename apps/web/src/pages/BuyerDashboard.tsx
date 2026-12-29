import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, PackageCheck, ShoppingBag, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const BuyerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.getCropListings({ status: 'active', limit: '6' }),
      api.getMyOrders(),
      api.getMyCropOffers()
    ]).then(([listingResult, orderResult, offerResult]) => {
      if (!active) return;
      const errors: string[] = [];
      if (listingResult.status === 'fulfilled' && listingResult.value.success) {
        setListings(listingResult.value.data?.listings || []);
      } else errors.push('crop listings');
      if (orderResult.status === 'fulfilled' && orderResult.value.success) {
        setOrders(orderResult.value.data?.orders || []);
      } else errors.push('orders');
      if (offerResult.status === 'fulfilled' && offerResult.value.success) {
        setOffers(offerResult.value.data?.offers || []);
      } else errors.push('offers');
      if (errors.length) setLoadError(`Some dashboard information could not be loaded: ${errors.join(', ')}.`);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const recentOffers = offers.slice(0, 3);
  const recentOrders = orders.slice(0, 3);

  return (
    <div className="space-y-7 py-6">
      <section className="rounded-3xl bg-gradient-to-br from-forest-900 via-forest-800 to-emerald-900 p-6 sm:p-8 text-white shadow-lg">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">Buyer Dashboard</p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">Welcome, {user?.name}</h1>
        <p className="mt-2 max-w-2xl text-sm text-emerald-50/90">
          Browse harvests from farmers, follow your offers, and keep agricultural supply orders in view.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/crop-market" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-forest-950 hover:bg-amber-300">
            Browse crop market <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/marketplace" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10">
            Shop farm supplies <ShoppingBag className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {loadError && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">{loadError}</div>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-3 p-4">
          <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-800"><TrendingUp className="h-5 w-5" /></span>
          <div><p className="text-xs text-gray-500">Active crop listings</p><p className="text-xl font-extrabold text-forest-900">{loading ? '—' : listings.length}</p></div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="rounded-xl bg-blue-50 p-2.5 text-blue-800"><PackageCheck className="h-5 w-5" /></span>
          <div><p className="text-xs text-gray-500">Supply orders</p><p className="text-xl font-extrabold text-forest-900">{loading ? '—' : orders.length}</p></div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="rounded-xl bg-amber-50 p-2.5 text-amber-800"><ShoppingBag className="h-5 w-5" /></span>
          <div><p className="text-xs text-gray-500">Crop offers submitted</p><p className="text-xl font-extrabold text-forest-900">{loading ? '—' : offers.length}</p></div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card space-y-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="font-bold text-forest-900">Recent Crop Offers</h2><p className="mt-1 text-xs text-gray-500">Updates from the farmers you contacted</p></div>
            <Link to="/profile?tab=offers" className="text-xs font-semibold text-forest-800 hover:underline">All offers</Link>
          </div>
          {loading ? <p className="py-6 text-center text-xs text-gray-500">Loading offers…</p> : recentOffers.length === 0 ? (
            <p className="rounded-xl bg-gray-50 p-5 text-center text-xs text-gray-500">You have not submitted crop offers yet.</p>
          ) : recentOffers.map((offer) => (
            <div key={offer._id} className="flex items-start justify-between gap-3 border-t border-gray-100 pt-3 text-xs">
              <div><p className="font-bold text-gray-900">{offer.cropName}</p><p className="mt-1 text-gray-500">₹{offer.offeredPricePerQuintal?.toLocaleString('en-IN')} / quintal · {offer.quantityRequestedQuintals} quintals</p></div>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-800">{offer.status}</span>
            </div>
          ))}
        </div>

        <div className="card space-y-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="font-bold text-forest-900">Recent Supply Orders</h2><p className="mt-1 text-xs text-gray-500">Order status from agricultural sellers</p></div>
            <Link to="/profile?tab=orders" className="text-xs font-semibold text-forest-800 hover:underline">All orders</Link>
          </div>
          {loading ? <p className="py-6 text-center text-xs text-gray-500">Loading orders…</p> : recentOrders.length === 0 ? (
            <p className="rounded-xl bg-gray-50 p-5 text-center text-xs text-gray-500">No supply orders yet.</p>
          ) : recentOrders.map((order) => (
            <div key={order._id} className="flex items-start justify-between gap-3 border-t border-gray-100 pt-3 text-xs">
              <div><p className="font-bold text-gray-900">Order #{order._id.slice(-6).toUpperCase()}</p><p className="mt-1 text-gray-500">₹{order.totalAmount?.toLocaleString('en-IN')} · {new Date(order.createdAt).toLocaleDateString()}</p></div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase text-blue-800">{order.status}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3"><div><h2 className="font-bold text-forest-900">Recently Listed Harvests</h2><p className="mt-1 text-xs text-gray-500">Current listings from the crop market</p></div><Link to="/crop-market" className="text-xs font-semibold text-forest-800 hover:underline">Browse all</Link></div>
        {loading ? <div className="card p-8 text-center text-xs text-gray-500">Loading crop listings…</div> : listings.length === 0 ? (
          <div className="card p-8 text-center text-xs text-gray-500">No active crop listings are available right now.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {listings.slice(0, 3).map((listing) => (
              <Link key={listing._id} to={`/crop-market/${listing._id}`} className="card space-y-3 p-4 transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-2"><h3 className="font-bold text-forest-900">{listing.cropName}</h3><span className="text-xs font-bold text-forest-800">₹{listing.expectedPricePerQuintal?.toLocaleString('en-IN')} / qtl</span></div>
                <p className="text-xs text-gray-500">{listing.variety || 'Standard variety'} · {listing.availableQuantityQuintals} quintals available</p>
                <p className="flex items-center gap-1 text-xs text-gray-500"><MapPin className="h-3.5 w-3.5" />{listing.location?.district}, {listing.location?.state}</p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800">View listing <ArrowRight className="h-3.5 w-3.5" /></span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
