import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { UserRole, SupportedLanguage, supportedLanguageOptions } from '@kisan-setu/shared';
import { Sprout, CheckCircle2, AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { login, language, setLanguage, t } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [uniqueId, setUniqueId] = useState('');
  const [uniqueIdEdited, setUniqueIdEdited] = useState(false);
  const [uniqueIdStatus, setUniqueIdStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [showPhone, setShowPhone] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');

  const [district, setDistrict] = useState('Dharwad');
  const [state, setState] = useState('Karnataka');
  const [village, setVillage] = useState('');
  const [pincode, setPincode] = useState('580001');

  // Farmer specifics
  const [totalAcres, setTotalAcres] = useState('4.5');
  const [primaryCrops, setPrimaryCrops] = useState('Tomato, Paddy, Cotton');
  const [doctorSpecialization, setDoctorSpecialization] = useState('agronomist');
  const [doctorQualification, setDoctorQualification] = useState('');
  const [doctorExperience, setDoctorExperience] = useState('');
  const [doctorCredentials, setDoctorCredentials] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestUniqueId = (fullName: string) => {
    const suggested = fullName
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 30);
    return suggested.length >= 3 ? suggested : '';
  };

  const checkUniqueId = async () => {
    const normalized = uniqueId.trim().toLowerCase();
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(normalized)) {
      setUniqueIdStatus(normalized ? 'invalid' : 'idle');
      return;
    }

    setUniqueIdStatus('checking');
    try {
      const res = await api.checkUniqueIdAvailability(normalized);
      setUniqueIdStatus(!res.success ? 'idle' : res.data?.available ? 'available' : 'taken');
    } catch {
      setUniqueIdStatus('idle');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError(t.auth.passwordsMismatch);
      return;
    }
    setIsLoading(true);

    try {
      const payload = {
        name,
        uniqueId,
        email,
        phone,
        password,
        confirmPassword,
        role: selectedRole === 'expert' ? 'doctor' : selectedRole,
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
        },
        ...(selectedRole === 'expert' ? {
          doctorDetails: {
            specialization: doctorSpecialization,
            qualification: doctorQualification,
            experienceYears: Number(doctorExperience),
            credentialUrls: doctorCredentials.split(',').map((url) => url.trim()).filter(Boolean)
          }
        } : {})
      };

      const res = await api.register(payload);
      if (res.success && res.data) {
        login(res.data.token, res.data.user);
        if (selectedRole === 'seller') {
          navigate('/seller-dashboard');
        } else if (selectedRole === 'expert') {
          navigate('/expert-dashboard');
        } else if (selectedRole === 'buyer') {
          navigate('/buyer-dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.error || t.auth.registerFailed);
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with KrushiSetu server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl space-y-6">
        <label className="flex items-center justify-end gap-2 text-sm text-gray-600">
          <span>{t.common.language}</span>
          <select
            aria-label={t.common.language}
            value={language}
            onChange={(event) => setLanguage(event.target.value as SupportedLanguage)}
            className="rounded-lg border border-gray-300 bg-white px-2 py-1"
          >
            {supportedLanguageOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-forest-800 text-white items-center justify-center shadow-md">
            <Sprout className="w-7 h-7 text-accent" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            {t.auth.createAccount}
          </h2>
          <p className="text-xs text-gray-500">
            {t.auth.registerSubtitle}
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
              <label className="register-field-label block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                {t.auth.selectRole}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  { id: 'farmer', label: `👨‍🌾 ${t.auth.farmer}`, desc: t.auth.growSell },
                  { id: 'buyer', label: `🛒 ${t.auth.buyer}`, desc: t.auth.wholesale },
                  { id: 'seller', label: `🏪 ${t.auth.seller}`, desc: t.auth.supplier },
                  { id: 'expert', label: `🩺 ${t.auth.agronomist}`, desc: t.auth.consultations },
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
                <label className="register-field-label block text-xs font-bold text-gray-700 mb-1">{t.auth.fullName}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setName(nextName);
                    if (!uniqueIdEdited) {
                      setUniqueId(suggestUniqueId(nextName));
                      setUniqueIdStatus('idle');
                    }
                  }}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                />
              </div>

              <div>
                <label className="register-field-label block text-xs font-bold text-gray-700 mb-1">{t.auth.loginIdLabel}</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={30}
                  pattern="[A-Za-z0-9_]+"
                  autoComplete="username"
                  value={uniqueId}
                  onChange={(e) => {
                    setUniqueId(e.target.value);
                    setUniqueIdEdited(true);
                    setUniqueIdStatus('idle');
                  }}
                  onBlur={checkUniqueId}
                  placeholder="e.g. ramesh_patel"
                  aria-describedby="unique-id-status"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                />
                <p id="unique-id-status" aria-live="polite" className={`mt-1 text-[11px] ${
                  uniqueIdStatus === 'available' ? 'text-emerald-700' : uniqueIdStatus === 'taken' || uniqueIdStatus === 'invalid' ? 'text-red-600' : 'text-gray-500'
                }`}>
                  {uniqueIdStatus === 'checking' && 'Checking availability…'}
                  {uniqueIdStatus === 'available' && 'This ID is available.'}
                  {uniqueIdStatus === 'taken' && 'This ID is already taken.'}
                  {uniqueIdStatus === 'invalid' && 'Use 3–30 letters, numbers, or underscores.'}
                  {uniqueIdStatus === 'idle' && uniqueId && 'Suggested from your name. You can change it.'}
                </p>
              </div>

              <div>
                <label className="register-field-label block text-xs font-bold text-gray-700 mb-1">{t.auth.phone}</label>
                <div className="relative">
                  <input
                    type={showPhone ? 'tel' : 'password'}
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 pr-10 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPhone((value) => !value)}
                    aria-label={showPhone ? 'Hide phone number' : 'Show phone number'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPhone ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="mt-1 text-[10px] text-gray-500">Only you can view this number in your profile.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="register-field-label block text-xs font-bold text-gray-700 mb-1">{t.auth.email}</label>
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
                <label className="register-field-label block text-xs font-bold text-gray-700 mb-1">{t.auth.setPassword}</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="10+ characters with mixed types"
                    className="w-full px-3 py-2 pr-10 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                  />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="register-field-label block text-xs font-bold text-gray-700 mb-1">{t.auth.confirmPassword}</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full px-3 py-2 pr-10 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                  />
                  <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} aria-label={showConfirmPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {selectedRole === 'expert' && (
              <div className="pt-2 border-t space-y-3">
                <h4 className="register-section-title text-xs font-bold text-gray-700 uppercase tracking-wide">
                  Doctor Verification Details
                </h4>
                <p className="text-[11px] text-gray-500">Doctor access stays pending until an administrator reviews your credentials.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="text-xs font-bold text-gray-700">
                    Professional specialization
                    <select required value={doctorSpecialization} onChange={(e) => setDoctorSpecialization(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl border border-gray-300 text-sm">
                      <option value="agronomist">Agronomist</option>
                      <option value="veterinarian">Veterinarian</option>
                      <option value="soil_scientist">Soil scientist</option>
                      <option value="horticulturist">Horticulturist</option>
                      <option value="plant_pathologist">Plant pathologist</option>
                      <option value="irrigation_expert">Irrigation expert</option>
                    </select>
                  </label>
                  <label className="text-xs font-bold text-gray-700">
                    Qualification
                    <input required value={doctorQualification} onChange={(e) => setDoctorQualification(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl border border-gray-300 text-sm" placeholder="Degree and institution" />
                  </label>
                  <label className="text-xs font-bold text-gray-700">
                    Years of experience
                    <input required type="number" min="0" max="60" value={doctorExperience} onChange={(e) => setDoctorExperience(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl border border-gray-300 text-sm" />
                  </label>
                  <label className="text-xs font-bold text-gray-700">
                    Credential link (HTTPS)
                    <input required type="url" value={doctorCredentials} onChange={(e) => setDoctorCredentials(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl border border-gray-300 text-sm" placeholder="https://..." />
                  </label>
                </div>
              </div>
            )}

            {/* Location */}
            <div className="pt-2 border-t">
              <h4 className="register-section-title text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Location & Farm Details</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="register-field-label block text-[11px] font-bold text-gray-600 mb-1">District</label>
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
                  <label className="register-field-label block text-[11px] font-bold text-gray-600 mb-1">State</label>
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
                  <label className="register-field-label block text-[11px] font-bold text-gray-600 mb-1">Village / Town</label>
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="e.g. Alnavar"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
                  />
                </div>
                <div>
                  <label className="register-field-label block text-[11px] font-bold text-gray-600 mb-1">Pincode</label>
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
              <label className="register-field-label block text-xs font-bold text-gray-700 mb-1">{t.auth.preferredLanguage}</label>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value as SupportedLanguage)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              >
                {supportedLanguageOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 text-sm font-semibold"
            >
              {isLoading ? t.auth.registering : t.auth.register}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 border-t text-xs text-gray-500">
            {t.auth.alreadyAccount}{' '}
            <Link to="/login" className="text-forest-800 font-bold hover:underline">
              {t.auth.login}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
