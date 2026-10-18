import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { TrendingUp, ArrowLeft, CheckCircle2, AlertCircle, Plus } from 'lucide-react';

export const NewCropListingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [cropName, setCropName] = useState('Sona Masoori Paddy');
  const [variety, setVariety] = useState('BPT-5204');
  const [quantityQuintals, setQuantityQuintals] = useState('100');
  const [expectedPricePerQuintal, setExpectedPricePerQuintal] = useState('2800');
  const [qualityGrade, setQualityGrade] = useState('Grade A (Premium)');
  const [moisturePercentage, setMoisturePercentage] = useState('12');
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('Clean sun-dried harvest lot ready for farmgate loading.');

  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=800&q=80');
  const [village, setVillage] = useState(user?.address?.village || '');
  const [district, setDistrict] = useState(user?.address?.district || 'Dharwad');
  const [state, setState] = useState(user?.address?.state || 'Karnataka');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to list your harvest.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const payload = {
        cropName,
        variety,
        quantityQuintals: Number(quantityQuintals),
        expectedPricePerQuintal: Number(expectedPricePerQuintal),
        qualityGrade,
        moisturePercentage: Number(moisturePercentage) || undefined,
        harvestDate,
        description,
        images: [imageUrl],
        location: {
          village,
          district,
          state
        }
      };

      const res = await api.createCropListing(payload);
      if (res.success && res.data) {
        navigate(`/crop-market/${res.data.listing._id}`);
      } else {
        setError(res.error || 'Failed to list harvest.');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <Link to="/crop-market" className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Crop Marketplace
        </Link>
      </div>

      <div className="card space-y-5">
        <div className="pb-3 border-b">
          <span className="badge-forest mb-1">Mandi Harvest Listing</span>
          <h1 className="text-2xl font-extrabold text-forest-900 tracking-tight">
            Post Your Harvest for Sale
          </h1>
          <p className="text-xs text-gray-500">
            Publish your crop lot to verified buyers, millers, and traders across Karnataka and India.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Crop Type / Commodity</label>
              <select
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              >
                <option value="Sona Masoori Paddy">Sona Masoori Paddy</option>
                <option value="Basmati Paddy">Basmati Paddy</option>
                <option value="Fresh Hybrid Tomato">Fresh Hybrid Tomato</option>
                <option value="Cotton (Shankar-6)">Cotton (Shankar-6)</option>
                <option value="Salem Turmeric">Salem Turmeric</option>
                <option value="Bengal Gram (Chickpea)">Bengal Gram (Chickpea)</option>
                <option value="Alphonso Mango">Alphonso Mango</option>
                <option value="Maize (Corn)">Maize (Corn)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Crop Variety</label>
              <input
                type="text"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                placeholder="e.g. BPT-5204 or Desi"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Total Quantity (Quintals)</label>
              <input
                type="number"
                required
                min={1}
                value={quantityQuintals}
                onChange={(e) => setQuantityQuintals(e.target.value)}
                placeholder="e.g. 100"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Expected Price (₹ / Quintal)</label>
              <input
                type="number"
                required
                min={100}
                value={expectedPricePerQuintal}
                onChange={(e) => setExpectedPricePerQuintal(e.target.value)}
                placeholder="e.g. 2800"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Quality Grade</label>
              <select
                value={qualityGrade}
                onChange={(e) => setQualityGrade(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              >
                <option value="Grade A (Premium)">Grade A (Premium)</option>
                <option value="Grade B (Standard)">Grade B (Standard)</option>
                <option value="Grade C (Commercial)">Grade C (Commercial)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Moisture Percentage (%)</label>
              <input
                type="number"
                step="0.1"
                value={moisturePercentage}
                onChange={(e) => setMoisturePercentage(e.target.value)}
                placeholder="e.g. 12"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Harvest Completion Date</label>
              <input
                type="date"
                required
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Village / Taluk</label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="Village name"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">District</label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">State</label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="State"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Sample Photo Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Additional Harvest Notes</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe drying condition, bagging, or access road details for trucks..."
              className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-primary py-3 text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            {isLoading ? 'Publishing Listing...' : 'Publish Harvest Lot to Crop Market'}
          </button>
        </form>
      </div>
    </div>
  );
};
