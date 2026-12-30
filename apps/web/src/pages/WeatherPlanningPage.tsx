import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  CloudSun,
  Droplets,
  Wind,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  MapPin,
  RefreshCw
} from 'lucide-react';

export const WeatherPlanningPage: React.FC = () => {
  const { user } = useAuth();

  const [district, setDistrict] = useState(user?.address?.district || 'Dharwad');
  const [state, setState] = useState(user?.address?.state || 'Karnataka');
  const [weather, setWeather] = useState<any | null>(null);
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const [locationError, setLocationError] = useState('');

  const districts = ['Dharwad', 'Belagavi', 'Mandya', 'Shivamogga', 'Vijayapura', 'Raichur', 'Mysuru'];

  const loadData = async (dist = district) => {
    setLoading(true);
    try {
      const [wRes, rRes] = await Promise.all([
        api.getWeather(dist, state),
        api.getReminders()
      ]);
      if (wRes.success && wRes.data) setWeather(wRes.data.weather);
      if (rRes.success && rRes.data) setReminders(rRes.data.reminders || []);
    } catch (err) {
      console.error('Failed to load weather planning data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(district);
  }, [district]);

  const useMyLocation = () => {
    setLocationMessage('');
    setLocationError('');
    if (!window.isSecureContext) {
      setLocationError('Location access requires HTTPS or localhost.');
      return;
    }
    if (!navigator.geolocation) {
      setLocationError('Location is not available in this browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const params = new URLSearchParams({
          format: 'jsonv2',
          lat: String(coords.latitude),
          lon: String(coords.longitude),
          zoom: '10',
          addressdetails: '1'
        });
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`);
        if (!response.ok) throw new Error('Could not look up your location. Please try again.');

        const result: { address?: Record<string, string> } = await response.json();
        const address = result.address || {};
        const locatedState = (address.state || '').replace(/^State of\s+/i, '').trim();
        const locatedDistrict = address.state_district || address.district || address.county || address.city_district || address.city || address.town || address.village || '';
        if (!locatedState || !locatedDistrict) {
          throw new Error('Could not identify your district from this location. Choose it from the list.');
        }

        setState(locatedState);
        setDistrict(locatedDistrict);
        setLocationMessage(`Showing local weather for ${locatedDistrict}, ${locatedState}.`);
      } catch (error) {
        setLocationError(error instanceof Error ? error.message : 'Could not determine your location.');
      } finally {
        setIsLocating(false);
      }
    }, (error) => {
      setLocationError(error.code === error.PERMISSION_DENIED
        ? 'Location permission was denied. Allow location access in your browser and try again.'
        : error.code === error.TIMEOUT
          ? 'Location lookup timed out. Please try again.'
          : 'Could not determine your location. Check your browser location settings and try again.');
      setIsLocating(false);
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & District Select */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b">
        <div>
          <span className="badge-forest mb-1.5">Agro-Meteorological Advisory</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Weather Forecast & Crop Calendar Planning
          </h1>
          <p className="text-xs text-gray-500">
            Micro-climate agricultural guidance. Time your foliar spraying, irrigation scheduling, and harvesting accurately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MapPin className="w-4 h-4 text-forest-800" />
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-800 focus:ring-2 focus:ring-forest-800"
          >
            {!districts.includes(district) && <option value={district}>{district} District</option>}
            {districts.map((d) => (
              <option key={d} value={d}>{d} District</option>
            ))}
          </select>
          <button
            type="button"
            onClick={useMyLocation}
            disabled={isLocating}
            className="inline-flex items-center gap-1.5 rounded-xl border border-forest-200 px-3 py-2 text-xs font-semibold text-forest-800 hover:bg-forest-50 disabled:opacity-60"
          >
            <MapPin className="w-3.5 h-3.5" />
            {isLocating ? 'Finding your district...' : 'Use my location'}
          </button>
          <button
            onClick={() => loadData(district)}
            className="p-2 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-600"
            title="Refresh weather"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {(locationMessage || locationError) && (
        <p role={locationError ? 'alert' : 'status'} className={`text-xs ${locationError ? 'text-rose-700' : 'text-forest-700'}`}>
          {locationError || locationMessage}
        </p>
      )}
      <p className="-mt-6 text-[11px] text-gray-500">
        Your browser asks permission first. Coordinates are sent to OpenStreetMap to find your district and are not saved.
      </p>

      {loading ? (
        <div className="text-center py-16 space-y-2">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-gray-500">Fetching meteorological forecast for {district}...</p>
        </div>
      ) : (
        <>
          {/* Main Weather Card */}
          {weather && (
            <div className="card space-y-5 bg-gradient-to-br from-white via-white to-forest-50/50 border-forest-100">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="font-bold text-base text-gray-900">
                    Current Agro-Weather in {weather.current?.locationName}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Source: <strong>{weather.source}</strong> • Forecast Generated: <strong>{weather.forecastTimestamp}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                    weather.current?.agroAdvisory?.spraySafety === 'Favorable'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    Spray Status: {weather.current?.agroAdvisory?.spraySafety}
                  </span>
                </div>
              </div>

              {/* 4 Stat Boxes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-forest-50/70 text-center space-y-1">
                  <span className="text-xs text-gray-500 font-medium">Temperature</span>
                  <span className="text-2xl font-extrabold text-forest-900 block">
                    {weather.current?.temperatureC}°C
                  </span>
                  <span className="text-[11px] text-forest-700 font-semibold">{weather.current?.condition}</span>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50/70 text-center space-y-1">
                  <span className="text-xs text-gray-500 font-medium">Relative Humidity</span>
                  <span className="text-2xl font-extrabold text-blue-900 flex items-center justify-center gap-1">
                    <Droplets className="w-5 h-5 text-blue-500" />
                    {weather.current?.humidityPercentage}%
                  </span>
                  <span className="text-[11px] text-blue-700 font-semibold">Dew Point Safe</span>
                </div>

                <div className="p-4 rounded-2xl bg-teal-50/70 text-center space-y-1">
                  <span className="text-xs text-gray-500 font-medium">Wind Speed</span>
                  <span className="text-2xl font-extrabold text-teal-900 flex items-center justify-center gap-1">
                    <Wind className="w-5 h-5 text-teal-500" />
                    {weather.current?.windSpeedKmh} km/h
                  </span>
                  <span className="text-[11px] text-teal-700 font-semibold">Mild Breeze</span>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-50/70 text-center space-y-1">
                  <span className="text-xs text-gray-500 font-medium">Precipitation Chance</span>
                  <span className="text-2xl font-extrabold text-indigo-900 block">
                    {weather.current?.rainProbabilityPercentage}%
                  </span>
                  <span className="text-[11px] text-indigo-700 font-semibold">{weather.current?.rainfallMm} mm Expected</span>
                </div>
              </div>

              {/* Advisory Callout */}
              <div className="p-4 bg-forest-800 text-white rounded-2xl space-y-1.5 shadow-sm">
                <div className="flex items-center gap-2 font-bold text-accent text-sm">
                  <Sparkles className="w-4 h-4" />
                  <span>Agricultural Field Work Advisory:</span>
                </div>
                <p className="text-xs text-forest-100 leading-relaxed">
                  {weather.current?.agroAdvisory?.irrigationRecommendation} {weather.current?.agroAdvisory?.summary}
                </p>
              </div>

              {/* 5-Day Outlook Table */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-gray-700">
                  5-Day Agricultural Forecast & Spraying Windows
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {weather.forecast?.map((day: any, idx: number) => (
                    <div key={idx} className="p-3.5 rounded-2xl border border-gray-100 bg-white shadow-xs space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-gray-900">{day.dayOfWeek}</span>
                        <span className="text-[10px] text-gray-500">{day.date}</span>
                      </div>
                      <div className="flex justify-between items-baseline">
                        <span className="text-base font-extrabold text-forest-900">
                          {day.maxTempC}° / {day.minTempC}°C
                        </span>
                        <span className="text-[10px] font-semibold text-blue-700">
                          {day.rainfallProb}% Rain ({day.rainfallMm}mm)
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-600 bg-gray-50 p-2 rounded-lg">
                        {day.advisoryNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Crop Calendar Tasks Section */}
          <div className="card space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-forest-800" />
                <h3 className="font-bold text-base text-gray-900">
                  Active Crop Calendar & Critical Field Reminders
                </h3>
              </div>
              <span className="badge-forest text-xs">{reminders.length} Active Reminders</span>
            </div>

            <div className="space-y-3">
              {reminders.map((r) => (
                <div key={r._id} className="p-4 rounded-2xl border border-gray-100 bg-gray-50/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-gray-900">{r.title}</h4>
                      <span className="badge-forest text-[10px]">{r.cropName}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                        r.priority === 'high' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {r.priority.toUpperCase()} PRIORITY
                      </span>
                    </div>
                    <p className="text-gray-600 text-xs leading-relaxed max-w-2xl">{r.description}</p>
                  </div>

                  <div className="flex sm:flex-col items-end gap-1.5 shrink-0">
                    <span className="text-[11px] text-gray-500 font-medium">Recommended Due Date:</span>
                    <span className="text-xs font-bold text-forest-900">{r.dueDate}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold mt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Scheduled
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
