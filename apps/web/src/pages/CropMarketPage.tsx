import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  TrendingUp,
  Search,
  MapPin,
  Calendar,
  Scale,
  Plus,
  ArrowRight,
  ShieldCheck,
  Tag
} from 'lucide-react';

export const CropMarketPage: React.FC = () => {
  const { user, t } = useAuth();

  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cropFilter, setCropFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (cropFilter) params.cropName = cropFilter;
      if (districtFilter) params.district = districtFilter;
      if (gradeFilter) params.qualityGrade = gradeFilter;

      const res = await api.getCropListings(params);
      if (res.success && res.data) {
        setListings(res.data.listings || []);
      }
    } catch (err) {
      console.error('Failed to load crop listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [gradeFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchListings();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b">
        <div>
          <span className="badge-forest mb-1.5">Direct Farmgate Mandi</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Crop Trading & Harvest Marketplace
          </h1>
          <p className="text-xs text-gray-500">
            Connect directly with verified wholesale buyers, rice mills, and APMC traders. Transparent pricing, zero middleman commission.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/mandi-prices"
            className="px-3.5 py-2.5 rounded-xl border border-forest-600/40 bg-forest-50/80 hover:bg-forest-100 text-forest-900 text-xs sm:text-sm font-bold shadow-2xs flex items-center gap-1.5 transition"
          >
            <TrendingUp className="w-4 h-4 text-forest-700" />
            <span>Today's Mandi Rates (मंडी भाव)</span>
          </Link>

          {(user?.activeRole === 'farmer' || user?.activeRole === 'admin') && (
            <Link
              to="/crop-market/new"
              className="btn-primary py-2.5 px-4 text-xs sm:text-sm font-semibold shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>List Harvest for Sale</span>
            </Link>
          )}
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="card space-y-3">
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={cropFilter}
              onChange={(e) => setCropFilter(e.target.value)}
              placeholder="Crop (e.g. Paddy, Tomato)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
            />
          </div>

          <div className="relative">
            <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              placeholder="District (e.g. Dharwad, Mandya)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
            />
          </div>

          <div>
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
            >
              <option value="">All Quality Grades</option>
              <option value="Grade A (Premium)">Grade A (Premium)</option>
              <option value="Grade B (Standard)">Grade B (Standard)</option>
              <option value="Grade C (Commercial)">Grade C (Commercial)</option>
            </select>
          </div>

          <button type="submit" className="btn-primary text-xs py-2">
            Filter Harvest Lots
          </button>
        </form>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="text-center py-16 space-y-2">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-gray-500">Loading current farmgate crop lots...</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <TrendingUp className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="font-bold text-gray-700">No active crop lots match your filter</h3>
          <p className="text-xs text-gray-500">
            {user?.activeRole === 'farmer' || user?.activeRole === 'admin'
              ? 'Be the first farmer to list your harvest!'
              : 'Try broadening your search or clearing the filters to find more available crops.'}
          </p>
          {(user?.activeRole === 'farmer' || user?.activeRole === 'admin') && (
            <Link to="/crop-market/new" className="btn-primary text-xs mx-auto inline-flex">
              List Your Harvest Now
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <div key={item._id} className="card flex flex-col justify-between group space-y-4 hover:border-forest-700">
              <div className="space-y-3">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={item.images?.[0] || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=600&q=80'}
                    alt={item.cropName}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-2 left-2 bg-forest-800 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                    {item.qualityGrade}
                  </span>
                  <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-medium px-2 py-0.5 rounded backdrop-blur-xs">
                    {item.quantityQuintals} Quintals Total
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-base text-gray-900 group-hover:text-forest-800 transition">
                      {item.cropName}
                    </h3>
                    <span className="badge-forest text-[10px]">{item.status.toUpperCase()}</span>
                  </div>
                  {item.variety && (
                    <p className="text-xs text-forest-700 font-medium">Variety: {item.variety}</p>
                  )}
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                    {item.description || 'Verified farmgate harvest ready for procurement.'}
                  </p>
                </div>

                <div className="p-2.5 bg-forest-50/60 rounded-xl space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <MapPin className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                    <span>{item.location?.village ? `${item.location.village}, ` : ''}{item.location?.district}, {item.location?.state}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <Calendar className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                    <span>Harvested: {item.harvestDate}</span>
                  </div>
                  {item.moisturePercentage !== undefined && (
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <Scale className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                      <span>Moisture: {item.moisturePercentage}% (Dry Safe)</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t">
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="text-xs text-gray-400 block font-medium">Expected Price:</span>
                    <span className="text-lg font-extrabold text-forest-900">
                      ₹{item.expectedPricePerQuintal}
                    </span>
                    <span className="text-xs text-gray-500"> / Quintal</span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-gray-500 block">Buyer Offers:</span>
                    <span className="text-xs font-bold text-emerald-700">
                      {item.totalOffersCount || 0} Submitted
                    </span>
                  </div>
                </div>

                <Link
                  to={`/crop-market/${item._id}`}
                  className="w-full btn-primary text-xs py-2"
                >
                  <span>{user?.activeRole === 'farmer' ? 'View Details & Submit Offer' : 'Buy This Crop / Make an Offer'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
