import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Stethoscope,
  Upload,
  Camera,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  Leaf,
  Info,
  UserCheck,
  History,
  ArrowRight
} from 'lucide-react';

export const CropDoctorPage: React.FC = () => {
  const { user } = useAuth();

  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sampleUrl, setSampleUrl] = useState<string | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  // History tab state
  const [history, setHistory] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'screen' | 'history'>('screen');

  const sampleLeaves = [
    {
      crop: 'Tomato',
      title: 'Tomato Early Blight Sample',
      url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80'
    },
    {
      crop: 'Potato',
      title: 'Potato Late Blight Sample',
      url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=400&q=80'
    },
    {
      crop: 'Rice',
      title: 'Paddy Blast Sample',
      url: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=400&q=80'
    },
    {
      crop: 'Tomato',
      title: 'Healthy Foliage Sample',
      url: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=400&q=80'
    }
  ];

  const fetchHistory = async () => {
    if (!user) return;
    try {
      const res = await api.getDiagnosisHistory();
      if (res.success && res.data) {
        setHistory(res.data.history || []);
      }
    } catch (err) {
      console.error('Failed to load diagnosis history:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setSampleUrl(null);
      setPreviewUrl(URL.createObjectURL(selected));
      setResult(null);
      setError(null);
    }
  };

  const handlePickSample = (sample: typeof sampleLeaves[0]) => {
    setSelectedCrop(sample.crop);
    setFile(null);
    setSampleUrl(sample.url);
    setPreviewUrl(sample.url);
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!file && !sampleUrl) {
      setError('Please upload a leaf photograph or select one of the sample images.');
      return;
    }

    if (!user) {
      alert('Please sign in to screen crops and save diagnosis logs to your farm profile.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('cropName', selectedCrop);

      if (file) {
        formData.append('image', file);
      } else if (sampleUrl) {
        formData.append('sampleImageUrl', sampleUrl);
      }

      const res = await api.screenLeaf(formData);
      if (res.success && res.data) {
        setResult(res.data.diagnosis);
      } else {
        setError(res.error || 'Pathology screening could not be completed.');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with AI service.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b">
        <div>
          <span className="badge-forest mb-1.5">AI-Powered Pathology Screening</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            AI Crop Doctor (ಸಸ್ಯ ರೋಗ ವೈದ್ಯ)
          </h1>
          <p className="text-xs text-gray-500">
            Detect plant fungal, bacterial, and pest diseases in seconds. Get agronomist-reviewed organic and chemical remediation plans.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('screen')}
            className={`text-xs px-3.5 py-2 rounded-xl font-bold transition ${
              activeTab === 'screen' ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Leaf Scanner
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`text-xs px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'history' ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Diagnosis History
          </button>
        </div>
      </div>

      {activeTab === 'history' ? (
        /* History View */
        <div className="space-y-4">
          <h3 className="font-bold text-sm text-gray-900">Your Farm's Past Crop Pathology Screenings</h3>
          {history.length === 0 ? (
            <div className="card text-center py-12 space-y-2">
              <Stethoscope className="w-12 h-12 text-gray-300 mx-auto" />
              <p className="text-xs text-gray-500">No screenings recorded yet.</p>
              <button onClick={() => setActiveTab('screen')} className="btn-primary text-xs mx-auto">
                Scan Your First Leaf
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((item) => (
                <div key={item._id} className="card flex flex-col sm:flex-row gap-4 items-start text-xs">
                  <img
                    src={item.imageUrl}
                    alt={item.cropName}
                    className="w-24 h-24 rounded-2xl object-cover shrink-0 border"
                  />
                  <div className="space-y-1.5 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-base text-gray-900">{item.predictedDisease}</h4>
                        <p className="text-forest-700 font-semibold">{item.cropName} • {new Date(item.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className="badge-forest font-bold">
                        {Math.round(item.confidenceScore * 100)}% Match
                      </span>
                    </div>

                    <div className="p-2.5 bg-gray-50 rounded-xl space-y-1">
                      <p className="font-semibold text-gray-800">Organic Remedy Recommendation:</p>
                      <p className="text-gray-600 italic">
                        {item.details?.organicRemedies?.[0] || 'Apply bio-fungicide foliar spray.'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Leaf Scanner Tab */
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Left Upload & Controls */}
            <div className="md:col-span-6 space-y-5">
              <div className="card space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wide">
                    1. Select Crop Being Screened
                  </label>
                  <select
                    value={selectedCrop}
                    onChange={(e) => setSelectedCrop(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:ring-2 focus:ring-forest-800"
                  >
                    <option value="Tomato">Tomato (ಟೊಮೇಟೊ)</option>
                    <option value="Potato">Potato (ಆಲೂಗಡ್ಡೆ)</option>
                    <option value="Rice">Rice / Paddy (ಭತ್ತ)</option>
                    <option value="Corn">Corn / Maize (ಮೆಕ್ಕೆಜೋಳ)</option>
                    <option value="Cotton">Cotton (ಹತ್ತಿ)</option>
                    <option value="Wheat">Wheat (ಗೋಧಿ)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wide">
                    2. Upload or Capture Clear Leaf Photo
                  </label>
                  <label className="border-2 border-dashed border-gray-300 hover:border-forest-800 rounded-2xl p-6 text-center cursor-pointer block bg-gray-50/50 hover:bg-forest-50/30 transition">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <Camera className="w-8 h-8 text-forest-800 mx-auto mb-2" />
                    <span className="text-xs font-semibold text-forest-900 block">
                      Click to Browse File or Use Camera
                    </span>
                    <span className="text-[10px] text-gray-500 block mt-1">
                      Supports JPG, PNG, WebP up to 10 MB
                    </span>
                  </label>
                </div>

                {/* Sample Presets */}
                <div className="space-y-1.5 pt-2 border-t">
                  <span className="text-[11px] font-bold text-gray-600 block">
                    Or Test With Sample Images:
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {sampleLeaves.map((sample, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handlePickSample(sample)}
                        className={`p-2 rounded-xl border text-left flex items-center gap-2 transition ${
                          sampleUrl === sample.url
                            ? 'border-forest-800 bg-forest-50 font-bold ring-2 ring-forest-800/20'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <img src={sample.url} alt={sample.title} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                        <span className="text-[10px] text-gray-800 leading-tight">{sample.title}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="w-full btn-primary py-3 text-sm font-semibold shadow-md"
                >
                  <Sparkles className="w-4 h-4 text-accent" />
                  {isAnalyzing ? 'Analyzing Leaf Pathology...' : 'Screen Crop Disease with AI'}
                </button>
              </div>
            </div>

            {/* Right Preview & Result Card */}
            <div className="md:col-span-6 space-y-5">
              {/* Image Preview */}
              <div className="card space-y-3">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                  Leaf Photograph Preview
                </h3>
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-gray-100 border flex items-center justify-center relative">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Leaf Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-6 space-y-1 text-gray-400">
                      <Leaf className="w-10 h-10 mx-auto stroke-1" />
                      <p className="text-xs">No image selected yet.</p>
                    </div>
                  )}

                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white space-y-3 p-4">
                      <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-xs font-semibold">Running Neural Pathology Screening...</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Diagnosis Output Card */}
              {result && (
                <div className="card border-forest-800/40 bg-gradient-to-br from-white via-white to-forest-50/30 space-y-5 shadow-lg animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-start pb-3 border-b">
                    <div>
                      <span className="badge-forest mb-1">{result.cropName} Pathology Report</span>
                      <h3 className="text-xl font-extrabold text-forest-900">
                        {result.predictedDisease}
                      </h3>
                      {result.details?.scientificName && (
                        <p className="text-xs text-forest-700 italic font-medium">
                          Pathogen: {result.details.scientificName}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="badge-accent text-xs font-bold block">
                        {Math.round(result.confidenceScore * 100)}% Match
                      </span>
                      <span className={`text-[10px] font-bold uppercase mt-1 inline-block px-2 py-0.5 rounded ${
                        result.severity === 'critical' ? 'bg-red-100 text-red-800' :
                        result.severity === 'high' ? 'bg-amber-100 text-amber-800' :
                        result.severity === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        Severity: {result.severity}
                      </span>
                    </div>
                  </div>

                  {/* Symptoms */}
                  {result.details?.symptoms?.length > 0 && (
                    <div className="space-y-1 text-xs">
                      <h4 className="font-bold text-gray-800">Characteristic Field Symptoms:</h4>
                      <ul className="list-disc list-inside text-gray-600 space-y-0.5">
                        {result.details.symptoms.map((s: string, idx: number) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Organic Remedies */}
                  {result.details?.organicRemedies?.length > 0 && (
                    <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-1 text-xs text-emerald-950">
                      <h4 className="font-bold text-emerald-900 flex items-center gap-1.5">
                        <Leaf className="w-3.5 h-3.5 text-emerald-700" />
                        Recommended Organic Remedies:
                      </h4>
                      <ul className="list-disc list-inside space-y-0.5 text-emerald-900">
                        {result.details.organicRemedies.map((r: string, idx: number) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recommended Chemical Actions */}
                  {result.details?.recommendedChemicalActions?.length > 0 && (
                    <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100 space-y-1 text-xs text-blue-950">
                      <h4 className="font-bold text-blue-900">
                        Targeted Chemical Actions (State Agronomy Guideline):
                      </h4>
                      <ul className="list-disc list-inside space-y-0.5 text-blue-900">
                        {result.details.recommendedChemicalActions.map((c: string, idx: number) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Warning and Disclaimer */}
                  <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-[11px] text-amber-900 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-amber-900">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>Agronomic Advisory Notice:</span>
                    </div>
                    <p className="leading-relaxed">
                      {result.details?.warningNotice || 'AI diagnosis is an initial screening aid. Confirm with your local Krishi Vigyan Kendra extension officer before high-volume chemical spraying.'}
                    </p>
                  </div>

                  {/* Consult Expert CTA */}
                  {result.consultationSuggested && user?.activeRole !== 'expert' && (
                    <div className="pt-2 border-t flex flex-col sm:flex-row justify-between items-center gap-3">
                      <div className="text-xs text-gray-600">
                        <strong className="text-gray-900">High severity detected.</strong> Would you like a university agronomist to review this case?
                      </div>
                      <Link to="/experts" className="btn-primary text-xs py-2 px-4 shrink-0">
                        <UserCheck className="w-3.5 h-3.5" />
                        Consult Crop Specialist
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
