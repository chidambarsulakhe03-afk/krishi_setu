import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Stethoscope,
  TrendingUp,
  Tractor,
  UserCheck,
  CloudSun,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Droplets,
  Wind,
  Plus
} from 'lucide-react';

export const FarmerDashboard: React.FC = () => {
  const { user, t, language } = useAuth();

  const [weatherData, setWeatherData] = useState<any>(null);
  const [reminders, setReminders] = useState<any[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [myListings, setMyListings] = useState<any[]>([]);
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const district = user?.address?.district || 'Dharwad';
        const state = user?.address?.state || 'Karnataka';

        const [wRes, rRes, dRes, lRes, bRes] = await Promise.all([
          api.getWeather(district, state),
          api.getReminders(),
          api.getDiagnosisHistory(),
          api.getCropListings({ status: 'all' }),
          api.getMyBookings()
        ]);

        if (wRes.success && wRes.data) setWeatherData(wRes.data.weather);
        if (rRes.success && rRes.data) setReminders(rRes.data.reminders || []);
        if (dRes.success && dRes.data) setDiagnoses(dRes.data.history || []);
        if (lRes.success && lRes.data) {
          // Filter listings by current user if available
          const allListings = lRes.data.listings || [];
          const userOnly = user ? allListings.filter((l: any) => l.farmerId === user._id || l.farmerName === user.name) : allListings;
          setMyListings(userOnly.length > 0 ? userOnly : allListings.slice(0, 3));
        }
        if (bRes.success && bRes.data) setMyBookings(bRes.data.bookings || []);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner & Farm Profile Header */}
      <div className="bg-gradient-to-r from-forest-800 to-forest-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="badge-accent">{t.dashboard.roleBadge}</span>
              <span className="text-xs text-forest-100 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-accent" /> Verified Member
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.dashboard.welcome}, {user?.name || 'Farmer Friend'}!
            </h1>
            <p className="text-xs sm:text-sm text-forest-100 max-w-xl">
              {user?.address?.village ? `${user.address.village}, ` : ''}{user?.address?.district || 'Dharwad'}, {user?.address?.state || 'Karnataka'}
              {user?.farmDetails?.totalAcres ? ` • ${user.farmDetails.totalAcres} Acres Farm` : ''}
              {user?.farmDetails?.primaryCrops?.length ? ` • Crops: ${user.farmDetails.primaryCrops.join(', ')}` : ''}
            </p>
          </div>

          <div className="flex gap-2.5">
            <Link to="/crop-doctor" className="btn-primary bg-accent hover:bg-accent-hover text-forest-900 font-bold text-xs sm:text-sm py-2 px-3.5">
              <Stethoscope className="w-4 h-4" />
              {t.dashboard.cropDoctorAction}
            </Link>
            <Link to="/crop-market/new" className="btn-secondary bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs sm:text-sm py-2 px-3.5">
              <Plus className="w-4 h-4" />
              {t.dashboard.sellCropAction}
            </Link>
          </div>
        </div>

        {/* Decorative circle */}
        <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-accent/15 rounded-full blur-2xl"></div>
      </div>

      {/* Weather Widget */}
      {weatherData && (
        <div className="card bg-gradient-to-br from-white via-white to-forest-50/40 border-forest-100 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center">
                <CloudSun className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-900">{t.dashboard.weatherAlert}</h3>
                <p className="text-[11px] text-gray-500">
                  {weatherData.source} • <span className="font-medium text-forest-800">{weatherData.forecastTimestamp}</span>
                </p>
              </div>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
              weatherData.current?.agroAdvisory?.spraySafety === 'Favorable'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}>
              Spray Status: {weatherData.current?.agroAdvisory?.spraySafety}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 rounded-xl bg-forest-50/60 text-center">
              <span className="text-xs text-gray-500 block">Temperature</span>
              <span className="text-xl font-extrabold text-forest-900">{weatherData.current?.temperatureC}°C</span>
              <span className="text-[10px] text-gray-500 block">{weatherData.current?.condition}</span>
            </div>
            <div className="p-3 rounded-xl bg-blue-50/60 text-center">
              <span className="text-xs text-gray-500 block">Relative Humidity</span>
              <span className="text-xl font-extrabold text-blue-900 flex items-center justify-center gap-1">
                <Droplets className="w-4 h-4 text-blue-500" />
                {weatherData.current?.humidityPercentage}%
              </span>
              <span className="text-[10px] text-gray-500 block">Soil Moisture Optimal</span>
            </div>
            <div className="p-3 rounded-xl bg-teal-50/60 text-center">
              <span className="text-xs text-gray-500 block">Wind Velocity</span>
              <span className="text-xl font-extrabold text-teal-900 flex items-center justify-center gap-1">
                <Wind className="w-4 h-4 text-teal-500" />
                {weatherData.current?.windSpeedKmh} km/h
              </span>
              <span className="text-[10px] text-gray-500 block">Safe for Foliar Spray</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50/60 text-center">
              <span className="text-xs text-gray-500 block">Rain Probability</span>
              <span className="text-xl font-extrabold text-indigo-900">{weatherData.current?.rainProbabilityPercentage}%</span>
              <span className="text-[10px] text-gray-500 block">{weatherData.current?.rainfallMm} mm Expected</span>
            </div>
          </div>

          <div className="p-3 bg-forest-50 rounded-xl text-xs text-forest-900 border border-forest-100">
            <strong>Advisory Recommendation: </strong> {weatherData.current?.agroAdvisory?.irrigationRecommendation} {weatherData.current?.agroAdvisory?.summary}
          </div>
        </div>
      )}

      {/* Quick Action Operations */}
      <div className="space-y-3">
        <h3 className="font-bold text-base text-gray-900">{t.dashboard.quickActions}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link
            to="/crop-doctor"
            className="p-4 rounded-2xl bg-white border border-forest-100 hover:border-forest-800 hover:shadow-md transition text-center space-y-2 group"
          >
            <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center mx-auto group-hover:bg-forest-800 group-hover:text-white transition">
              <Stethoscope className="w-6 h-6" />
            </div>
            <p className="font-bold text-xs sm:text-sm text-gray-900">{t.dashboard.cropDoctorAction}</p>
            <p className="text-[10px] text-gray-500">Scan leaves for blights & rot</p>
          </Link>

          <Link
            to="/crop-market/new"
            className="p-4 rounded-2xl bg-white border border-emerald-100 hover:border-emerald-700 hover:shadow-md transition text-center space-y-2 group"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto group-hover:bg-emerald-700 group-hover:text-white transition">
              <TrendingUp className="w-6 h-6" />
            </div>
            <p className="font-bold text-xs sm:text-sm text-gray-900">{t.dashboard.sellCropAction}</p>
            <p className="text-[10px] text-gray-500">List paddy, tomato, cotton</p>
          </Link>

          <Link
            to="/equipment"
            className="p-4 rounded-2xl bg-white border border-amber-100 hover:border-amber-700 hover:shadow-md transition text-center space-y-2 group"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto group-hover:bg-amber-700 group-hover:text-white transition">
              <Tractor className="w-6 h-6" />
            </div>
            <p className="font-bold text-xs sm:text-sm text-gray-900">{t.dashboard.rentTractorAction}</p>
            <p className="text-[10px] text-gray-500">Tractors & drone sprayers</p>
          </Link>

          <Link
            to="/experts"
            className="p-4 rounded-2xl bg-white border border-blue-100 hover:border-blue-700 hover:shadow-md transition text-center space-y-2 group"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-800 flex items-center justify-center mx-auto group-hover:bg-blue-700 group-hover:text-white transition">
              <UserCheck className="w-6 h-6" />
            </div>
            <p className="font-bold text-xs sm:text-sm text-gray-900">{t.dashboard.consultDoctorAction}</p>
            <p className="text-[10px] text-gray-500">Agronomist & vet advice</p>
          </Link>
        </div>
      </div>

      {/* Grid: Crop Calendar Reminders & Recent Disease Screenings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Reminders */}
        <div className="card space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-forest-800" />
              <h3 className="font-bold text-sm text-gray-900">{t.dashboard.reminders}</h3>
            </div>
            <Link to="/weather-planning" className="text-xs text-forest-800 font-semibold hover:underline">
              {t.common.viewAll}
            </Link>
          </div>

          <div className="space-y-2.5">
            {reminders.slice(0, 3).map((r) => (
              <div key={r._id} className="p-3 rounded-xl border border-gray-100 bg-gray-50/50 flex justify-between items-center text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-forest-900">{r.title}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${r.priority === 'high' ? 'bg-red-100 text-red-800 font-bold' : 'bg-gray-200 text-gray-700'}`}>
                      {r.cropName}
                    </span>
                  </div>
                  <p className="text-gray-500 text-[11px]">{r.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] text-gray-500 font-medium block">Due</span>
                  <span className="font-semibold text-gray-800">{r.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Diagnoses History */}
        <div className="card space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-forest-800" />
              <h3 className="font-bold text-sm text-gray-900">{t.dashboard.recentDiagnoses}</h3>
            </div>
            <Link to="/crop-doctor" className="text-xs text-forest-800 font-semibold hover:underline">
              Scan Leaf
            </Link>
          </div>

          <div className="space-y-2.5">
            {diagnoses.length === 0 ? (
              <div className="text-center py-6 space-y-2">
                <p className="text-xs text-gray-500">No plant screenings performed yet.</p>
                <Link to="/crop-doctor" className="btn-primary text-xs py-1.5 px-3 mx-auto inline-flex">
                  Take First Leaf Photo
                </Link>
              </div>
            ) : (
              diagnoses.slice(0, 3).map((d) => (
                <div key={d._id} className="p-3 rounded-xl border border-gray-100 bg-gray-50/50 flex items-center gap-3 text-xs">
                  <img
                    src={d.imageUrl || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=120&q=80'}
                    alt={d.cropName}
                    className="w-12 h-12 rounded-lg object-cover shrink-0 border"
                  />
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-900">{d.predictedDisease}</span>
                      <span className="text-[10px] font-bold text-forest-800 bg-forest-50 px-2 py-0.5 rounded">
                        {Math.round(d.confidenceScore * 100)}% Match
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500">{d.cropName} • Severity: {d.severity.toUpperCase()}</p>
                    <p className="text-[10px] text-forest-700 italic">
                      {d.details?.organicRemedies?.[0] || 'Remedy guidance available.'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Grid: Active Crop Listings & Machinery Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Crop Listings */}
        <div className="card space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-forest-800" />
              <h3 className="font-bold text-sm text-gray-900">{t.dashboard.activeListings}</h3>
            </div>
            <Link to="/crop-market" className="text-xs text-forest-800 font-semibold hover:underline">
              {t.common.viewAll}
            </Link>
          </div>

          <div className="space-y-2.5">
            {myListings.length === 0 ? (
              <div className="text-center py-6 space-y-2">
                <p className="text-xs text-gray-500">No active harvest listings.</p>
                <Link to="/crop-market/new" className="btn-primary text-xs py-1.5 px-3 mx-auto inline-flex">
                  List Your Harvest
                </Link>
              </div>
            ) : (
              myListings.slice(0, 3).map((l) => (
                <div key={l._id} className="p-3 rounded-xl border border-gray-100 flex justify-between items-center text-xs">
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">{l.cropName}</h4>
                    <p className="text-gray-500">{l.quantityQuintals} Qtl • {l.qualityGrade}</p>
                    <p className="text-forest-700 font-semibold mt-0.5">₹{l.expectedPricePerQuintal}/Quintal</p>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="badge-forest">{l.status.toUpperCase()}</span>
                    <p className="text-[10px] text-emerald-600 font-semibold">
                      {l.totalOffersCount || 0} Offers Received
                    </p>
                    <Link to={`/crop-market/${l._id}`} className="text-[11px] text-forest-800 font-bold hover:underline block">
                      Review Offers →
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Machinery Bookings */}
        <div className="card space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <div className="flex items-center gap-2">
              <Tractor className="w-5 h-5 text-forest-800" />
              <h3 className="font-bold text-sm text-gray-900">{t.dashboard.recentBookings}</h3>
            </div>
            <Link to="/equipment/my-bookings" className="text-xs text-forest-800 font-semibold hover:underline">
              {t.common.viewAll}
            </Link>
          </div>

          <div className="space-y-2.5">
            {myBookings.length === 0 ? (
              <div className="text-center py-6 space-y-2">
                <p className="text-xs text-gray-500">No machinery bookings found.</p>
                <Link to="/equipment" className="btn-primary text-xs py-1.5 px-3 mx-auto inline-flex">
                  Book Tractor or Harvester
                </Link>
              </div>
            ) : (
              myBookings.slice(0, 3).map((b) => (
                <div key={b._id} className="p-3 rounded-xl border border-gray-100 flex justify-between items-center text-xs">
                  <div>
                    <h4 className="font-bold text-gray-900">{b.equipmentTitle}</h4>
                    <p className="text-gray-500">For {b.startDate} • {b.durationUnits} Units</p>
                    <p className="text-forest-800 font-semibold">₹{b.totalAmount}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {b.status.toUpperCase()}
                    </span>
                    <p className="text-[10px] text-gray-500 mt-1">Owner: {b.ownerName}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
