import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { UserRole } from '@kisan-setu/shared';
import { Sprout, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');
  const [language, setLanguage] = useState<'en' | 'kn'>('en');

  const [district, setDistrict] = useState('Dharwad');
  const [state, setState] = useState('Karnataka');
  const [village, setVillage] = useState('');
  const [pincode, setPincode] = useState('580001');

  // Farmer specifics
  const [totalAcres, setTotalAcres] = useState('4.5');
  const [primaryCrops, setPrimaryCrops] = useState('Tomato, Paddy, Cotton');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const payload = {
        name,
        email,
        phone,
        password,
        roles: [selectedRole],
        activeRole: selectedRole,
        language,
        address: {
          village,
          district,
          state,
          pincode
        },
        farmDetails: {
          totalAcres: Number(totalAcres) || 0,
          primaryCrops: primaryCrops.split(',').map((c) => c.trim()).filter(Boolean)
        }
      };

      const res = await api.register(payload);
      if (res.success && res.data) {
        login(res.data.token, res.data.user);
        if (selectedRole === 'seller') {
          navigate('/seller-dashboard');
        } else if (selectedRole === 'expert') {
          navigate('/expert-dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.error || 'Registration failed. Please verify your details.');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with KisanSetu server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-forest-800 text-white items-center justify-center shadow-md">
            <Sprout className="w-7 h-7 text-accent" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Create Your KisanSetu Account
          </h2>
          <p className="text-xs text-gray-500">
            Join thousands of progressive farmers and agricultural professionals across India.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="card space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                Select Your Primary Role
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  { id: 'farmer', label: '👨‍🌾 Farmer', desc: 'Grow & sell crops' },
                  { id: 'buyer', label: '🛒 Buyer', desc: 'Wholesale / APMC' },
                  { id: 'seller', label: '🏪 Agri Supplier', desc: 'Inputs & machinery' },
                  { id: 'expert', label: '🩺 Specialist', desc: 'Agronomist / Vet' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRole(r.id as UserRole)}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      selectedRole === r.id
                        ? 'border-forest-800 bg-forest-50 text-forest-900 font-bold ring-2 ring-forest-800/20'
                        : 'border-gray-200 bg-gray-50/50 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className="block font-bold">{r.label}</span>
                    <span className="text-[10px] text-gray-500 block leading-tight mt-0.5">{r.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Mobile Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Set Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                />
              </div>
            </div>

            {/* Location */}
            <div className="pt-2 border-t">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Location & Farm Details</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-gray-600 mb-1">District</label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="e.g. Dharwad"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-600 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="e.g. Karnataka"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-600 mb-1">Village / Town</label>
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="e.g. Alnavar"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-600 mb-1">Pincode</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="e.g. 581103"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Language Selection */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Preferred Interface Language</label>
              <div className="flex gap-4 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="language"
                    value="en"
                    checked={language === 'en'}
                    onChange={() => setLanguage('en')}
                    className="text-forest-800 focus:ring-forest-800"
                  />
                  <span>English</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="language"
                    value="kn"
                    checked={language === 'kn'}
                    onChange={() => setLanguage('kn')}
                    className="text-forest-800 focus:ring-forest-800"
                  />
                  <span>ಕನ್ನಡ (Kannada)</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 text-sm font-semibold"
            >
              {isLoading ? 'Creating Account...' : 'Complete Registration'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 border-t text-xs text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-forest-800 font-bold hover:underline">
              Sign In Here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
