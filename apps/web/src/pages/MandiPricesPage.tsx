import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { mandiLocationTranslations, mandiTranslations, SupportedLanguage } from '@kisan-setu/shared';
import {
  TrendingUp,
  TrendingDown,
  Search,
  MapPin,
  Calendar,
  Filter,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Info,
  Tag,
  BarChart3,
  ExternalLink,
  ChevronRight,
  Layers
} from 'lucide-react';

interface MandiRecord {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  grade?: string;
  arrival_date: string;
  min_price: number;
  max_price: number;
  modal_price: number;
  unit: string;
}

interface PriceHistoryPoint {
  date: string;
  modal_price: number;
  min_price: number;
  max_price: number;
}

const QUICK_COMMODITIES = [
  { name: 'Onion', icon: '🧅' },
  { name: 'Tomato', icon: '🍅' },
  { name: 'Wheat', icon: '🌾' },
  { name: 'Paddy (Dhan)', icon: '🍚' },
  { name: 'Potato', icon: '🥔' },
  { name: 'Soybean', icon: '🫘' },
  { name: 'Cotton', icon: '⚪' },
  { name: 'Garlic', icon: '🧄' },
  { name: 'Mustard', icon: '🌿' }
];

const LOCAL_COMMODITY_NAMES: Record<string, Partial<Record<SupportedLanguage, string>>> = {
  Onion: { kn: 'ಈರುಳ್ಳಿ', hi: 'प्याज़', mr: 'कांदा' },
  Tomato: { kn: 'ಟೊಮೇಟೊ', hi: 'टमाटर', mr: 'टोमॅटो' },
  Wheat: { kn: 'ಗೋಧಿ', hi: 'गेहूँ', mr: 'गहू' },
  'Paddy (Dhan)': { kn: 'ಭತ್ತ', hi: 'धान', mr: 'भात' },
  Potato: { kn: 'ಆಲೂಗಡ್ಡೆ', hi: 'आलू', mr: 'बटाटा' },
  Soybean: { kn: 'ಸೋಯಾಬೀನ್', hi: 'सोयाबीन', mr: 'सोयाबीन' },
  Cotton: { kn: 'ಹತ್ತಿ', hi: 'कपास', mr: 'कापूस' },
  Garlic: { kn: 'ಬೆಳ್ಳುಳ್ಳಿ', hi: 'लहसुन', mr: 'लसूण' },
  Mustard: { kn: 'ಸಾಸಿವೆ', hi: 'सरसों', mr: 'मोहरी' }
};

const localizeCommodity = (name: string, language: SupportedLanguage) =>
  LOCAL_COMMODITY_NAMES[name]?.[language] || name;

const normalizeCommodityInput = (value: string, language: SupportedLanguage) => {
  const match = Object.entries(LOCAL_COMMODITY_NAMES).find(([, labels]) => labels[language] === value);
  return match?.[0] || value;
};

const normalizeLocationName = (value: string) =>
  value.toLowerCase().replace(/\b(state|district)\b/g, '').replace(/\s+/g, ' ').trim();

export const MandiPricesPage: React.FC = () => {
  const { user, language } = useAuth();
  const mt = mandiTranslations[language];
  const ml = mandiLocationTranslations[language];
  const isBuyer = user?.activeRole === 'buyer';

  // Filters State
  const [selectedState, setSelectedState] = useState<string>(user?.address?.state || 'Maharashtra');
  const [selectedCommodity, setSelectedCommodity] = useState<string>('Onion');
  const [selectedMarket, setSelectedMarket] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLocating, setIsLocating] = useState(false);
  const [locationDistrict, setLocationDistrict] = useState('');
  const [locationRefresh, setLocationRefresh] = useState(0);
  const [locationNotice, setLocationNotice] = useState('');
  const [locationError, setLocationError] = useState('');

  // Data State
  const [statesList, setStatesList] = useState<string[]>([]);
  const [marketsList, setMarketsList] = useState<{ market: string; district: string }[]>([]);
  const [commoditiesList, setCommoditiesList] = useState<string[]>([]);
  const [pricesData, setPricesData] = useState<MandiRecord[]>([]);
  const [historyData, setHistoryData] = useState<PriceHistoryPoint[]>([]);
  const [historyStats, setHistoryStats] = useState<{
    avgModal: number;
    highest: number;
    lowest: number;
    trendPct: number;
  }>({ avgModal: 0, highest: 0, lowest: 0, trendPct: 0 });

  // Status State
  const [loadingPrices, setLoadingPrices] = useState<boolean>(true);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);
  const [dataSourceNotice, setDataSourceNotice] = useState<string>('');
  const [isLiveStream, setIsLiveStream] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // 1. Initial Load: Fetch States & Commodities
  useEffect(() => {
    api.getMandiStates().then((res) => {
      if (res.success && Array.isArray(res.data)) {
        setStatesList(res.data);
      }
    }).catch(() => {});

    api.getMandiCommodities().then((res) => {
      if (res.success && Array.isArray(res.data)) {
        setCommoditiesList(res.data);
      }
    }).catch(() => {});
  }, []);

  // 2. State change: Fetch Markets for State
  useEffect(() => {
    if (!selectedState) {
      setMarketsList([]);
      return;
    }

    let active = true;
    api.getMandiMarkets(selectedState).then((res) => {
      if (!active) return;
      if (!res.success || !Array.isArray(res.data)) {
        setMarketsList([]);
        if (locationDistrict) {
          setLocationError(ml.marketsUnavailable);
        }
        return;
      }

      setMarketsList(res.data);
      if (locationDistrict) {
        const localMarket = res.data.find(
          (market: { market: string; district: string }) =>
            normalizeLocationName(market.district) === normalizeLocationName(locationDistrict)
        );
        setSelectedMarket(localMarket?.market || '');
        setLocationNotice(
          localMarket
            ? ml.marketSelected.replace('{district}', locationDistrict)
            : ml.noLocalMarket.replace('{district}', locationDistrict).replace('{state}', selectedState)
        );
      }
    }).catch((error) => {
      if (!active) return;
      console.error('Failed to load mandi markets:', error);
      setMarketsList([]);
      if (locationDistrict) {
        setLocationError(ml.marketsUnavailable);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedState, locationDistrict, locationRefresh, language]);

  const handleUseMyLocation = () => {
    setLocationError('');
    setLocationNotice('');
    if (!window.isSecureContext) {
      setLocationError(ml.secure);
      return;
    }
    if (!navigator.geolocation) {
      setLocationError(ml.unavailable);
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        let states = statesList;
        if (!states.length) {
          const response = await api.getMandiStates();
          states = Array.isArray(response.data) ? response.data : [];
        }
        if (!states.length) {
          throw new Error(ml.statesUnavailable);
        }

        const params = new URLSearchParams({
          format: 'jsonv2',
          lat: String(coords.latitude),
          lon: String(coords.longitude),
          zoom: '10',
          addressdetails: '1'
        });
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`);
        if (!response.ok) {
          throw new Error(ml.lookupFailed);
        }

        const result: { address?: Record<string, string> } = await response.json();
        const address = result.address || {};
        const stateName = (address.state || '').replace(/^State of\s+/i, '').trim();
        const supportedState = states.find(
          (state: string) => normalizeLocationName(state) === normalizeLocationName(stateName)
        );
        if (!supportedState) {
          throw new Error(
            stateName
              ? ml.unsupportedState.replace('{state}', stateName)
              : ml.unknownState
          );
        }

        const district =
          address.state_district ||
          address.district ||
          address.county ||
          address.city_district ||
          address.city ||
          address.town ||
          address.village ||
          '';
        setLocationDistrict(district);
        setLocationRefresh((refresh) => refresh + 1);
        setSelectedMarket('');
        setSelectedState(supportedState);
        setLocationNotice(
          district
            ? ml.foundMarket.replace('{district}', district).replace('{state}', supportedState)
            : ml.foundState.replace('{state}', supportedState)
        );
      } catch (error) {
        setLocationError(error instanceof Error ? error.message : ml.unknownState);
      } finally {
        setIsLocating(false);
      }
    }, (error) => {
      const message = error.code === error.PERMISSION_DENIED
        ? ml.denied
        : error.code === error.TIMEOUT
          ? ml.timeout
          : ml.settings;
      setLocationError(message);
      setIsLocating(false);
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 });
  };

  // 3. Fetch Prices when filters change
  const loadPrices = async () => {
    setLoadingPrices(true);
    try {
      const params: Record<string, string> = {};
      if (selectedState) params.state = selectedState;
      if (selectedCommodity) params.commodity = selectedCommodity;
      if (selectedMarket) params.market = selectedMarket;

      const res = await api.getMandiPrices(params);
      if (res.success && res.data) {
        setPricesData(res.data.records || []);
        setDataSourceNotice(res.data.notice || '');
        setIsLiveStream(Boolean(res.data.isLive));
        setLastUpdated(res.data.lastUpdated || '');
      }
    } catch (err) {
      console.error('Error fetching mandi prices:', err);
      setPricesData([]);
      setDataSourceNotice(mt.providerUnavailable);
      setIsLiveStream(false);
      setLastUpdated('');
    } finally {
      setLoadingPrices(false);
    }
  };

  // 4. Fetch 14-day history for the active commodity & state
  const loadHistory = async () => {
    if (!selectedCommodity) return;
    setLoadingHistory(true);
    try {
      const res = await api.getMandiPriceHistory({
        state: selectedState || 'Maharashtra',
        commodity: selectedCommodity,
        market: selectedMarket || undefined
      });

      if (res.success && res.data) {
        setHistoryData(res.data.history || []);
        setHistoryStats({
          avgModal: res.data.averageModalPrice || 0,
          highest: res.data.highestPrice || 0,
          lowest: res.data.lowestPrice || 0,
          trendPct: res.data.priceTrendPercentage || 0
        });
      }
    } catch (err) {
      console.error('Error loading history:', err);
      setHistoryData([]);
      setHistoryStats({ avgModal: 0, highest: 0, lowest: 0, trendPct: 0 });
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadPrices();
    loadHistory();
  }, [selectedState, selectedCommodity, selectedMarket]);

  // Filter records by client search
  const filteredRecords = useMemo(() => {
    if (!searchQuery.trim()) return pricesData;
    const q = searchQuery.toLowerCase();
    return pricesData.filter(
      (r) =>
        r.commodity.toLowerCase().includes(q) ||
        r.market.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        (r.variety && r.variety.toLowerCase().includes(q))
    );
  }, [pricesData, searchQuery]);

  // Calculate highest, lowest, avg from current active list
  const activeMetrics = useMemo(() => {
    if (pricesData.length === 0) return { avg: 0, min: 0, max: 0 };
    const modals = pricesData.map((r) => r.modal_price).filter((p) => p > 0);
    const avg = modals.length > 0 ? Math.round(modals.reduce((a, b) => a + b, 0) / modals.length) : 0;
    const min = Math.min(...pricesData.map((r) => r.min_price));
    const max = Math.max(...pricesData.map((r) => r.max_price));
    return { avg, min, max };
  }, [pricesData]);

  // Graph Calculations for History
  const graphMin = Math.min(...historyData.map((h) => h.min_price), 100);
  const graphMax = Math.max(...historyData.map((h) => h.max_price), 2000);
  const graphRange = graphMax - graphMin || 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-forest-900 via-forest-800 to-forest-950 p-6 sm:p-8 text-white shadow-xl border border-forest-700/50">
        <div className="absolute top-0 right-0 translate-x-12 -translate-y-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-700/60 border border-forest-600 text-xs font-semibold text-emerald-300 backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{mt.liveNetwork}</span>
              <span className="text-forest-400">•</span>
              <span>{mt.mandiRates}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {mt.title}
            </h1>

            <p className="text-xs sm:text-sm text-forest-200/90 leading-relaxed">
              {mt.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => {
                loadPrices();
                loadHistory();
              }}
              className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-xs font-semibold text-white border border-forest-600 shadow-xs flex items-center gap-2 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingPrices ? 'animate-spin' : ''}`} />
              <span>{mt.refreshRates}</span>
            </button>

            <Link
              to="/crop-market"
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-forest-950 shadow-md flex items-center gap-1.5 transition"
            >
              <span>{mt.buyCrops}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>

            <Link
              to={isBuyer ? '/crop-market' : '/crop-market/new'}
              className="px-4 py-2.5 rounded-xl bg-linear-to-r from-emerald-500 to-forest-600 hover:from-emerald-600 hover:to-forest-700 text-xs font-bold text-white shadow-md flex items-center gap-1.5 transition"
            >
              <span>{isBuyer ? mt.browseHarvests : mt.sellAtRates}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Quick Commodity Chips */}
        <div className="relative z-10 mt-6 pt-6 border-t border-forest-700/60">
          <div className="text-[11px] font-semibold text-forest-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{mt.popularCrops}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_COMMODITIES.map((c) => {
              const active = selectedCommodity.toLowerCase() === c.name.toLowerCase();
              return (
                <button
                  key={c.name}
                  onClick={() => setSelectedCommodity(c.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition flex items-center gap-1.5 ${
                    active
                      ? 'bg-amber-400 text-forest-950 font-bold shadow-md scale-105'
                      : 'bg-forest-800/80 hover:bg-forest-700 text-white border border-forest-700'
                  }`}
                >
                  <span>{c.icon}</span>
                  <span>{localizeCommodity(c.name, language)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2 text-forest-900 font-bold text-sm">
            <Filter className="w-4 h-4 text-forest-700" />
            <span>{mt.filters}</span>
          </div>
          <div className="text-[11px] text-gray-500 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isLiveStream ? mt.liveStream : mt.liveUnavailable}</span>
            <span className="text-gray-300">|</span>
            <span>{mt.lastUpdated}: {lastUpdated || mt.unavailable}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* State Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1">
              {mt.state}
            </label>
            <select
              value={selectedState}
              disabled={isLocating}
              onChange={(e) => {
                setLocationDistrict('');
                setLocationNotice('');
                setLocationError('');
                setSelectedMarket('');
                setSelectedState(e.target.value);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-xs font-medium text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-forest-800 focus:outline-none transition"
            >
              <option value="">{mt.allStates}</option>
              {statesList.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Commodity Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1">
              {mt.commodity}
            </label>
            <input
              type="text"
              value={localizeCommodity(selectedCommodity, language)}
              onChange={(e) => setSelectedCommodity(normalizeCommodityInput(e.target.value, language))}
              placeholder={mt.commodityPlaceholder}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-xs font-medium text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-forest-800 focus:outline-none transition"
            />
          </div>

          {/* APMC Mandi Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1">
              {mt.mandi}
            </label>
            <select
              value={selectedMarket}
              disabled={isLocating}
              onChange={(e) => {
                setSelectedMarket(e.target.value);
                setLocationNotice('');
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-xs font-medium text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-forest-800 focus:outline-none transition"
            >
              <option value="">{mt.allMandis} {selectedState || mt.state}</option>
              {marketsList.map((m) => (
                <option key={m.market} value={m.market}>
                  {m.market} ({m.district})
                </option>
              ))}
            </select>
          </div>

          {/* Quick Search */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 uppercase tracking-wider mb-1">
              {mt.searchResults}
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={mt.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 text-xs font-medium text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-forest-800 focus:outline-none transition"
              />
            </div>
          </div>

          {(
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={isLocating}
                className="inline-flex items-center justify-center gap-2 self-start px-3 py-2 rounded-xl border border-forest-700 text-forest-900 text-xs font-semibold hover:bg-forest-50 disabled:opacity-60 transition"
              >
                <MapPin className="w-3.5 h-3.5" />
                {isLocating ? mt.findingMarket : mt.useLocation}
              </button>
              <div className="text-[11px] text-gray-500" aria-live="polite">
                {locationError ? (
                  <span className="text-rose-700">{locationError}</span>
                ) : locationNotice ? (
                  <span>{locationNotice}</span>
                ) : (
                  <span>
                    {mt.locationPrivacy}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Benchmark Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
            <span>{mt.modalBenchmark}</span>
            <Tag className="w-4 h-4 text-forest-700" />
          </div>
          <div className="text-2xl font-black text-forest-900">
            ₹{activeMetrics.avg || '---'}
          </div>
          <p className="text-[11px] text-gray-500">{mt.averageRate}</p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
            <span>{mt.highestRate}</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">
            ₹{activeMetrics.max || '---'}
          </div>
          <p className="text-[11px] text-gray-500">{mt.peakBid}</p>
        </div>

        {/* Metric 3 */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
            <span>{mt.minimumRate}</span>
            <ArrowDownRight className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-700">
            ₹{activeMetrics.min || '---'}
          </div>
          <p className="text-[11px] text-gray-500">{mt.baseBid}</p>
        </div>

        {/* Metric 4 */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
            <span>{mt.momentum}</span>
            {!historyData.length ? (
              <Info className="w-4 h-4 text-gray-400" />
            ) : historyStats.trendPct >= 0 ? (
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-rose-600" />
            )}
          </div>
          <div
            className={`text-2xl font-black ${
              historyStats.trendPct >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {historyData.length
              ? historyStats.trendPct >= 0 ? `+${historyStats.trendPct}%` : `${historyStats.trendPct}%`
              : mt.unavailable}
          </div>
          <p className="text-[11px] text-gray-500">
            {historyData.length
              ? historyStats.trendPct >= 0 ? mt.upward : mt.correction
              : mt.noHistory}
          </p>
        </div>
      </div>

      {/* 14-Day Price History Visualizer */}
      {historyData.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-forest-700" />
                <h3 className="font-extrabold text-forest-900 text-base">
                  {mt.trajectory}: {selectedCommodity} — {selectedState}
                </h3>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {mt.trajectoryDescription}
              </p>
            </div>

            {/* Farmer Selling Recommendation Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-forest-50 border border-forest-200 text-xs font-semibold text-forest-800">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {historyStats.trendPct > 1
                  ? mt.favorableWindow
                  : historyStats.trendPct < -1
                  ? mt.coolingTrend
                  : mt.stablePricing}
              </span>
            </div>
          </div>

          {/* SVG Chart */}
          <div className="relative pt-4">
            <div className="h-44 sm:h-52 w-full flex items-end justify-between gap-1.5 sm:gap-2">
              {historyData.map((pt, idx) => {
                const heightPercent = Math.max(
                  15,
                  Math.min(100, Math.round(((pt.modal_price - graphMin) / graphRange) * 80 + 15))
                );
                const isHovered = hoveredIndex === idx;

                return (
                  <div
                    key={pt.date + idx}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                  >
                    {/* Hover Floating Tooltip */}
                    {isHovered && (
                      <div className="absolute -top-14 z-30 bg-forest-950 text-white text-[11px] rounded-lg px-2.5 py-1.5 shadow-xl border border-forest-700 whitespace-nowrap animate-fade-in pointer-events-none">
                        <div className="font-bold">₹{pt.modal_price} / Qtl</div>
                        <div className="text-[9px] text-gray-300">
                          {pt.date} • {mt.minLabel}: ₹{pt.min_price} | {mt.maxLabel}: ₹{pt.max_price}
                        </div>
                      </div>
                    )}

                    {/* Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-t-lg transition duration-200 ${
                        isHovered
                          ? 'bg-amber-400'
                          : 'bg-linear-to-t from-forest-800 to-forest-600 group-hover:from-forest-700 group-hover:to-emerald-500'
                      }`}
                    />

                    {/* Date label */}
                    <span className="text-[9px] sm:text-[10px] text-gray-400 mt-2 truncate max-w-[40px] text-center">
                      {pt.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Mandi Price Cards & Data Grid */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h2 className="text-lg font-bold text-forest-900">
              {mt.activeRecords} ({filteredRecords.length})
            </h2>
            <p className="text-xs text-gray-500">
              {mt.priceUnit}
            </p>
          </div>

          <div className="text-xs text-forest-800 font-semibold bg-forest-50 px-3 py-1 rounded-full border border-forest-200">
            {(language === 'en' && dataSourceNotice) || mt.officialRates}
          </div>
        </div>

        {loadingPrices ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-medium text-gray-500">
              {mt.loadingPrices}
            </p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
            <Info className="w-10 h-10 text-gray-300 mx-auto" />
            <h3 className="font-bold text-gray-700">
              {isLiveStream ? mt.noMatchingRecords : mt.liveRecordsUnavailable}
            </h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              {isLiveStream
                ? mt.broadenSearch
                : mt.providerUnavailable}
            </p>
            <button
              onClick={() => {
                setSelectedMarket('');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-forest-800 text-white rounded-xl text-xs font-semibold hover:bg-forest-700 transition"
            >
              {mt.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRecords.map((item, index) => {
              const spread = item.max_price - item.min_price;
              const modalRatio = spread > 0 ? ((item.modal_price - item.min_price) / spread) * 100 : 50;

              return (
                <div
                  key={`${item.market}-${item.commodity}-${index}`}
                  className="bg-white rounded-2xl border border-gray-200/90 hover:border-forest-700/60 p-5 shadow-2xs hover:shadow-md transition duration-200 flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 inline-block mb-1">
                          {item.grade || mt.grade}
                        </span>
                        <h3 className="font-extrabold text-base text-gray-900 group-hover:text-forest-800 transition">
                          {localizeCommodity(item.commodity, language)}
                        </h3>
                        <p className="text-xs text-forest-700 font-medium">
                          {mt.variety}: {item.variety || mt.standardLocal}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 block font-medium">{mt.modalPrice}</span>
                        <span className="text-xl font-black text-forest-900">
                          ₹{item.modal_price}
                        </span>
                        <span className="text-[10px] text-gray-500 block">{mt.perQuintal}</span>
                      </div>
                    </div>

                    {/* Location Info */}
                    <div className="p-2.5 bg-gray-50/80 rounded-xl space-y-1 text-xs text-gray-600 border border-gray-100">
                      <div className="flex items-center gap-1.5 font-medium text-gray-900">
                        <MapPin className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                        <span>{item.market}</span>
                      </div>
                      <div className="text-[11px] text-gray-500 pl-5">
                        {mt.district}: {item.district}, {item.state}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-gray-500 pt-1 border-t border-gray-200/60">
                        <Calendar className="w-3 h-3 text-gray-400 shrink-0" />
                        <span>{mt.arrivalDate}: {item.arrival_date}</span>
                      </div>
                    </div>

                    {/* Price Range Bar */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[11px] font-medium text-gray-600">
                        <span>{mt.minLabel}: ₹{item.min_price}</span>
                        <span className="text-forest-800 font-bold">{mt.modalLabel}: ₹{item.modal_price}</span>
                        <span>{mt.maxLabel}: ₹{item.max_price}</span>
                      </div>
                      <div className="relative w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${Math.min(100, Math.max(15, modalRatio))}%` }}
                          className="h-full bg-linear-to-r from-amber-400 via-forest-600 to-emerald-600 rounded-full"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Link */}
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] text-gray-500 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{mt.providerRecord}</span>
                    </span>

                    <Link
                      to={isBuyer ? '/crop-market' : `/crop-market/new?crop=${encodeURIComponent(item.commodity)}`}
                      className="text-xs font-bold text-forest-800 hover:text-forest-950 flex items-center gap-1 group-hover:translate-x-0.5 transition"
                    >
                      <span>{isBuyer ? mt.browseCropLots : mt.listHarvest}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Buyer / farmer next-step CTA */}
      <div className="rounded-3xl bg-linear-to-r from-emerald-800 to-forest-900 p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 border border-emerald-700/40">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-emerald-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{mt.zeroCommission}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            {isBuyer ? mt.buyerCtaTitle : mt.sellerCtaTitle}
          </h3>
          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            {isBuyer
              ? mt.buyerCtaDescription
              : mt.sellerCtaDescription}
          </p>
        </div>

        <Link
          to={isBuyer ? '/crop-market' : '/crop-market/new'}
          className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-forest-950 text-xs sm:text-sm font-extrabold rounded-2xl shadow-md shrink-0 transition flex items-center gap-2"
        >
          <span>{isBuyer ? mt.browseCropsToBuy : mt.listHarvestFree}</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
