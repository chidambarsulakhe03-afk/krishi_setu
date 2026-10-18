import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  User,
  Globe,
  ShoppingBag,
  Stethoscope,
  Bell,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Save,
  PhoneCall
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateUser, language, setLanguage, switchRole, t } = useAuth();

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'diagnoses' | 'notifications'>('profile');

  // Form states
  const [name, setName] = useState(user?.name || '');
  const [district, setDistrict] = useState(user?.address?.district || '');
  const [state, setState] = useState(user?.address?.state || '');
  const [village, setVillage] = useState(user?.address?.village || '');
  const [pincode, setPincode] = useState(user?.address?.pincode || '');
  const [totalAcres, setTotalAcres] = useState(String(user?.farmDetails?.totalAcres || '0'));
  const [primaryCrops, setPrimaryCrops] = useState((user?.farmDetails?.primaryCrops || []).join(', '));

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Tab data states
  const [orders, setOrders] = useState<any[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingTabData, setLoadingTabData] = useState(false);

  useEffect(() => {
    if (activeTab === 'orders') {
      setLoadingTabData(true);
      api.getMyOrders().then((res) => {
        if (res.success) setOrders(res.data.orders || []);
        setLoadingTabData(false);
      });
    } else if (activeTab === 'diagnoses') {
      setLoadingTabData(true);
      api.getDiagnosisHistory().then((res) => {
        if (res.success) setDiagnoses(res.data.history || []);
        setLoadingTabData(false);
      });
    } else if (activeTab === 'notifications') {
      setLoadingTabData(true);
      api.getNotifications().then((res) => {
        if (res.success) setNotifications(res.data.notifications || []);
        setLoadingTabData(false);
      });
    }
  }, [activeTab]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    try {
      const payload = {
        name,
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

      const res = await api.updateProfile(payload);
      if (res.success && res.data) {
        updateUser(res.data.user);
        setStatusMsg({ type: 'success', text: 'Farm profile updated successfully.' });
      } else {
        setStatusMsg({ type: 'error', text: res.error || 'Failed to update profile.' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Error communicating with server.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="pb-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Profile & Farm Settings
          </h1>
          <p className="text-xs text-gray-500">
            Manage your personal contact info, farm location, preferred language, and order logs.
          </p>
        </div>

        {/* Multi-Role Switcher */}
        {user && user.roles.length > 1 && (
          <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl">
            <span className="text-[10px] font-bold text-gray-500 px-2 uppercase">Switch Mode:</span>
            {user.roles.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => switchRole(r)}
                className={`text-xs px-2.5 py-1 rounded-lg font-bold capitalize transition ${
                  user.activeRole === r
                    ? 'bg-forest-800 text-white shadow-xs'
                    : 'text-gray-700 hover:bg-gray-200'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-2">
        {[
          { id: 'profile', label: 'Farmer Profile & Language', icon: User },
          { id: 'orders', label: 'My Input Orders', icon: ShoppingBag },
          { id: 'diagnoses', label: 'Disease Diagnosis Logs', icon: Stethoscope },
          { id: 'notifications', label: 'Notifications', icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`text-xs px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-forest-800 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-8 card space-y-5">
            {statusMsg && (
              <div className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200'
              }`}>
                {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" /> : <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />}
                <span>{statusMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Phone Number (Read-only)</label>
                  <input
                    type="text"
                    disabled
                    value={user?.phone || ''}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Email ID</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-500"
                />
              </div>

              <div className="pt-2 border-t">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Location & Farm</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-0.5">District</label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-0.5">State</label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-0.5">Village</label>
                    <input
                      type="text"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-0.5">Pincode</label>
                    <input
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Total Farm Land (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={totalAcres}
                    onChange={(e) => setTotalAcres(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Primary Crops Grown</label>
                  <input
                    type="text"
                    value={primaryCrops}
                    onChange={(e) => setPrimaryCrops(e.target.value)}
                    placeholder="e.g. Tomato, Paddy, Cotton"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>
              </div>

              {/* Language Selection */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Interface Language</label>
                <div className="flex gap-4">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="lang"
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
                      name="lang"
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
                disabled={saving}
                className="btn-primary py-2.5 px-5 text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>

          <div className="md:col-span-4 space-y-4">
            <div className="card space-y-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center font-bold text-lg">
                  {user?.name?.[0] || 'K'}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900">{user?.name}</h3>
                  <span className="badge-forest text-[10px]">{user?.activeRole?.toUpperCase()}</span>
                </div>
              </div>

              <div className="p-3 bg-forest-50/70 rounded-xl space-y-1">
                <p className="text-[11px] text-forest-900 font-bold">Verification Status</p>
                <p className="text-[10px] text-forest-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent" /> Verified Kisan Profile
                </p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl space-y-1 text-gray-600">
                <p className="font-semibold text-gray-800">Support Helpline</p>
                <p className="flex items-center gap-1 text-[11px] text-forest-800 font-bold">
                  <PhoneCall className="w-3.5 h-3.5" /> 1800-180-1551
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="card space-y-4">
          <h3 className="font-bold text-sm text-gray-900">Your Agricultural Supplies Orders</h3>
          {loadingTabData ? (
            <div className="text-center py-8 text-xs text-gray-500">Loading order records...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-500">No orders placed yet.</div>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o._id} className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-gray-900">Order #{o._id.slice(-6).toUpperCase()}</p>
                      <p className="text-gray-500">{new Date(o.createdAt).toLocaleDateString()} • Payment: {o.paymentMethod}</p>
                    </div>
                    <span className="badge-forest font-bold">{o.status.toUpperCase()}</span>
                  </div>

                  <div className="space-y-1 pt-1 border-t">
                    {o.items?.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-gray-700">
                        <span>{item.title} (x{item.quantity})</span>
                        <span className="font-semibold">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-1 font-bold text-forest-900 border-t">
                    <span>Total Amount:</span>
                    <span>₹{o.totalAmount}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'diagnoses' && (
        <div className="card space-y-4">
          <h3 className="font-bold text-sm text-gray-900">Plant Pathology Diagnosis History</h3>
          {loadingTabData ? (
            <div className="text-center py-8 text-xs text-gray-500">Loading diagnosis records...</div>
          ) : diagnoses.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-500">No plant screenings recorded yet.</div>
          ) : (
            <div className="space-y-3">
              {diagnoses.map((d) => (
                <div key={d._id} className="p-3 rounded-xl border border-gray-100 flex items-center gap-3 text-xs">
                  <img src={d.imageUrl} alt={d.cropName} className="w-12 h-12 rounded-lg object-cover border" />
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{d.predictedDisease}</h4>
                    <p className="text-gray-500">{d.cropName} • {Math.round(d.confidenceScore * 100)}% Match • {new Date(d.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="badge-forest">{d.severity.toUpperCase()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="card space-y-4">
          <h3 className="font-bold text-sm text-gray-900">In-App Notifications</h3>
          {loadingTabData ? (
            <div className="text-center py-8 text-xs text-gray-500">Loading notifications...</div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-500">No notifications yet.</div>
          ) : (
            <div className="space-y-2">
              {notifications.map((n) => (
                <div key={n._id} className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs space-y-0.5">
                  <p className="font-bold text-forest-900">{n.title}</p>
                  <p className="text-gray-600">{n.message}</p>
                  <span className="text-[10px] text-gray-400 block pt-1">{new Date(n.createdAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
