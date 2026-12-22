import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Landmark,
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  FileText,
  PhoneCall,
  X,
  ChevronRight
} from 'lucide-react';

export const SchemesPage: React.FC = () => {
  const { language } = useAuth();

  const [schemes, setSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedScheme, setSelectedScheme] = useState<any | null>(null);

  const categories = [
    { id: 'all', label: 'All Schemes' },
    { id: 'direct_benefit', label: 'Direct Benefit Transfer' },
    { id: 'crop_insurance', label: 'Crop Insurance' },
    { id: 'credit_loan', label: 'Loans & Credit' },
    { id: 'soil_organic', label: 'Soil & Organic Farming' },
    { id: 'irrigation_infra', label: 'Irrigation & Farm Infrastructure' },
  ];

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (category !== 'all') params.category = category;
      if (search) params.search = search;

      const res = await api.getSchemes(params);
      if (res.success && res.data) {
        setSchemes(res.data.schemes || []);
      }
    } catch (err) {
      console.error('Failed to load schemes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, [category]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSchemes();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b">
        <div>
          <span className="badge-forest mb-1.5">Government Welfare & Subsidies</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Central & State Agricultural Schemes Directory
          </h1>
          <p className="text-xs text-gray-500">
            Official welfare programs, PM-KISAN, crop insurance, KCC loans, and soil testing with verified portal links.
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-gray-600">Browse the major central and Karnataka farmer schemes below.</p>
          <a
            href="https://www.myscheme.gov.in/search"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold text-forest-800 hover:text-accent flex items-center gap-1"
          >
            Search every scheme on MyScheme
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scheme name, eligibility, or benefit..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800"
            />
          </div>
          <button type="submit" className="btn-primary text-xs py-2 px-4 shrink-0">
            Search Schemes
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                category === c.id
                  ? 'bg-forest-800 text-white font-semibold'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Schemes Grid */}
      {loading ? (
        <div className="text-center py-16 space-y-2">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-gray-500">Loading government agricultural schemes...</p>
        </div>
      ) : schemes.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <Landmark className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="font-bold text-gray-700">No schemes found matching search</h3>
          <p className="text-xs text-gray-500">Try choosing "All Schemes" to see all verified central and state programs.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {schemes.map((s) => (
            <div key={s._id} className="card flex flex-col justify-between group space-y-4 hover:border-forest-700">
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="badge-forest text-[10px] mb-1">{s.code}</span>
                    <h3 className="font-bold text-base text-gray-900 group-hover:text-forest-800 transition">
                      {s.name}
                    </h3>
                    {s.kannadaName && (
                      <p className="text-xs text-forest-700 font-semibold">{s.kannadaName}</p>
                    )}
                  </div>
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-2 py-0.5 rounded shrink-0">
                    {s.sponsoringBody}
                  </span>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed">
                  {s.shortDescription}
                </p>

                <div className="p-3 bg-forest-50/60 rounded-xl space-y-1.5 text-xs">
                  <span className="font-bold text-forest-900 block">Key Eligibility Highlights:</span>
                  <ul className="space-y-0.5 text-gray-700 text-[11px]">
                    {s.eligibilityCriteria?.slice(0, 2).map((e: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-forest-700 shrink-0 mt-0.5" />
                        <span>{e}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedScheme(s)}
                  className="font-bold text-forest-800 hover:text-accent flex items-center gap-1"
                >
                  <span>View Documents & Application Process</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <a
                  href={s.officialPortalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline py-1.5 px-3 text-xs shrink-0"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Scheme Detail Modal */}
      {selectedScheme && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start pb-3 border-b">
              <div>
                <span className="badge-forest mb-1">{selectedScheme.code} • {selectedScheme.sponsoringBody}</span>
                <h3 className="font-bold text-xl text-gray-900">{selectedScheme.name}</h3>
                {selectedScheme.kannadaName && (
                  <p className="text-xs text-forest-800 font-semibold">{selectedScheme.kannadaName}</p>
                )}
              </div>
              <button onClick={() => setSelectedScheme(null)} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {selectedScheme.shortDescription}
            </p>

            {/* Detailed Benefits */}
            {selectedScheme.detailedBenefits?.length > 0 && (
              <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-2 text-xs">
                <h4 className="font-bold text-emerald-900">Direct Scheme Financial & Farming Benefits:</h4>
                <ul className="space-y-1 text-emerald-950">
                  {selectedScheme.detailedBenefits.map((b: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Eligibility */}
            <div className="space-y-1.5 text-xs">
              <h4 className="font-bold text-gray-900">Eligibility Criteria:</h4>
              <ul className="space-y-1 text-gray-600">
                {selectedScheme.eligibilityCriteria?.map((e: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-forest-800 font-bold">•</span>
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Required Documents */}
            <div className="p-3.5 bg-gray-50 rounded-2xl border space-y-2 text-xs">
              <h4 className="font-bold text-gray-900 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-forest-800" />
                Mandatory Documentation Checklist:
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-gray-700">
                {selectedScheme.requiredDocuments?.map((doc: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-1.5 bg-white p-2 rounded-lg border">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Helpline and Portal Action */}
            <div className="pt-3 border-t flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="text-xs text-gray-600 flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-forest-800 shrink-0" />
                <span>Helpline: <strong>{selectedScheme.tollFreeHelpline || '1800-180-1551'}</strong></span>
              </div>

              <a
                href={selectedScheme.officialPortalUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary text-xs py-2 px-5 shrink-0"
              >
                <span>Open Verified Govt Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
