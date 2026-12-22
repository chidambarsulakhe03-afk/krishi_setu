import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Stethoscope,
  ShoppingBag,
  Tractor,
  Eye,
  EyeOff
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState<any | null>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [doctorApplications, setDoctorApplications] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [revealedUniqueIds, setRevealedUniqueIds] = useState<Set<string>>(new Set());

  const [activeTab, setActiveTab] = useState<'users' | 'doctors' | 'reports'>('users');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [sRes, uRes, dRes, rRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getAdminDoctorApplications(),
        api.getAdminReports()
      ]);
      if (sRes.success) setStats(sRes.data);
      if (uRes.success) setUsersList(uRes.data.users || []);
      if (dRes.success) setDoctorApplications(dRes.data.applications || []);
      if (rRes.success) setReports(rRes.data.reports || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const toggleRevealed = (id: string, setter: React.Dispatch<React.SetStateAction<Set<string>>>) => {
    setter((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleVerify = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await api.verifyUser(userId, !currentStatus);
      if (res.success) {
        fetchAdminData();
      } else {
        alert(res.error || 'Failed to update verification.');
      }
    } catch (err: any) {
      alert(err.message || 'Error communicating with server.');
    }
  };

  const handleDoctorReview = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const res = await api.reviewDoctorApplication(id, status);
      if (res.success) {
        fetchAdminData();
      } else {
        alert(res.error || 'Failed to update doctor application.');
      }
    } catch (err: any) {
      alert(err.message || 'Error communicating with server.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b">
        <span className="badge-forest mb-1.5 bg-purple-100 text-purple-900 border-purple-200">
          Super Administrator Panel
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Platform Governance & Moderation
        </h1>
        <p className="text-xs text-gray-500">
          Monitor platform metrics, approve seller/doctor credentials, and moderate crop listings.
        </p>
      </div>

      {/* KPI Stats */}
      {stats && (
        <>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="card p-4 space-y-1 text-center">
            <span className="text-xs text-gray-500 font-medium">Registered Users</span>
            <span className="text-2xl font-extrabold text-forest-900 block">{stats.users?.total || 0}</span>
          </div>
          <div className="card p-4 space-y-1 text-center">
            <span className="text-xs text-gray-500 font-medium">Farmers Enrolled</span>
            <span className="text-2xl font-extrabold text-forest-900 block">{stats.users?.farmers || 0}</span>
            <span className="text-[10px] text-emerald-600 font-semibold">Total Verified Farmers</span>
          </div>
          <div className="card p-4 space-y-1 text-center">
            <span className="text-xs text-gray-500 font-medium">Buyers</span>
            <span className="text-2xl font-extrabold text-forest-900 block">{stats.users?.buyers || 0}</span>
          </div>
          <div className="card p-4 space-y-1 text-center">
            <span className="text-xs text-gray-500 font-medium">Doctors</span>
            <span className="text-2xl font-extrabold text-forest-900 block">{stats.users?.doctors || 0}</span>
          </div>
          <div className="card p-4 space-y-1 text-center">
            <span className="text-xs text-gray-500 font-medium">Pending Doctor Reviews</span>
            <span className="text-2xl font-extrabold text-amber-700 block">{stats.verification?.pendingDoctors || 0}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="card p-4 space-y-1 text-center">
            <span className="text-xs text-gray-500 font-medium">Crop Lots Listed</span>
            <span className="text-2xl font-extrabold text-forest-900 block">{stats.marketplaces?.cropListings || 0}</span>
            <span className="text-[10px] text-forest-700 font-semibold">{stats.marketplaces?.buyerOffers || 0} Counter-Offers</span>
          </div>
          <div className="card p-4 space-y-1 text-center">
            <span className="text-xs text-gray-500 font-medium">AI Plant Diagnoses</span>
            <span className="text-2xl font-extrabold text-forest-900 block">{stats.aiScreening?.totalLeafDiagnoses || 0}</span>
            <span className="text-[10px] text-blue-600 font-semibold">Pathology Screens</span>
          </div>
          <div className="card p-4 space-y-1 text-center">
            <span className="text-xs text-gray-500 font-medium">Equipment & Machinery</span>
            <span className="text-2xl font-extrabold text-forest-900 block">{stats.marketplaces?.equipmentRentals || 0}</span>
            <span className="text-[10px] text-amber-600 font-semibold">{stats.marketplaces?.machineryBookings || 0} Bookings</span>
          </div>
        </div>
        </>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b pb-2">
        <button
          onClick={() => setActiveTab('users')}
          className={`text-xs px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
            activeTab === 'users' ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          User Management & Verification ({usersList.length})
        </button>
        <button
          onClick={() => setActiveTab('doctors')}
          className={`text-xs px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
            activeTab === 'doctors' ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Stethoscope className="w-3.5 h-3.5" />
          Doctor Applications ({doctorApplications.length})
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`text-xs px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
            activeTab === 'reports' ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Abuse & Moderation Reports ({reports.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs text-gray-500">Loading administrative records...</div>
      ) : activeTab === 'users' ? (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="bg-forest-50/70 border-b text-forest-900 uppercase tracking-wider font-bold text-[11px]">
              <tr>
                <th className="p-3.5">User Name</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Roles</th>
                <th className="p-3.5">Location</th>
                <th className="p-3.5">Verification</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {usersList.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="p-3.5 font-bold text-gray-900">{u.name}</td>
                  <td className="p-3.5 text-gray-600">
                    <div>{u.email}</div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-gray-400">
                      <span>{revealedUniqueIds.has(u._id) ? (u.uniqueId || 'Not set') : '••••••••••'}</span>
                      <button
                        type="button"
                        onClick={() => toggleRevealed(u._id, setRevealedUniqueIds)}
                        aria-label={revealedUniqueIds.has(u._id) ? 'Hide unique login ID' : 'Show unique login ID'}
                        className="text-gray-500"
                      >
                        {revealedUniqueIds.has(u._id) ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div className="flex gap-1 flex-wrap">
                      {u.roles?.map((r: string) => (
                        <span key={r} className="badge-forest text-[10px] capitalize">
                          {r}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-3.5 text-gray-600">
                    {u.address?.district}, {u.address?.state}
                  </td>
                  <td className="p-3.5">
                    {u.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="text-gray-400 font-medium text-[11px]">Unverified</span>
                    )}
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => handleToggleVerify(u._id, u.isVerified)}
                      className={`text-xs px-2.5 py-1 rounded-lg font-bold transition ${
                        u.isVerified
                          ? 'border border-red-300 text-red-600 hover:bg-red-50'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      {u.isVerified ? 'Revoke' : 'Approve'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : activeTab === 'doctors' ? (
        <div className="space-y-3">
          {doctorApplications.length === 0 ? (
            <div className="card text-center py-8 text-xs text-gray-500">No doctor applications are awaiting review.</div>
          ) : doctorApplications.map((application) => (
            <section key={application._id} className="card space-y-3 text-xs">
              <div>
                <h3 className="font-bold text-sm text-gray-900">{application.userId?.name || application.name}</h3>
                <div className="flex items-center gap-1 text-gray-500">
                  <span>{revealedUniqueIds.has(application._id) ? (application.userId?.uniqueId || 'Not set') : '••••••••••'}</span>
                  <button
                    type="button"
                    onClick={() => toggleRevealed(application._id, setRevealedUniqueIds)}
                    aria-label={revealedUniqueIds.has(application._id) ? 'Hide unique login ID' : 'Show unique login ID'}
                    className="text-gray-500"
                  >
                    {revealedUniqueIds.has(application._id) ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <span>· {application.userId?.email}</span>
                </div>
                <p className="mt-1 text-gray-700">{application.specialization} · {application.qualification} · {application.experienceYears} years</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(application.credentialUrls || []).map((url: string) => (
                  <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="text-forest-800 underline">
                    View supporting credential
                  </a>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleDoctorReview(application._id, 'approved')} className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white">
                  Approve
                </button>
                <button onClick={() => handleDoctorReview(application._id, 'rejected')} className="rounded-lg border border-red-300 px-3 py-1.5 font-bold text-red-700">
                  Reject
                </button>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="card space-y-4">
          <h3 className="font-bold text-sm text-gray-900">Abuse Reports Queue</h3>
          {reports.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-8">Zero abuse reports logged. The community is clean!</p>
          ) : (
            reports.map((rep) => (
              <div key={rep._id} className="p-3 bg-gray-50 rounded-xl border text-xs space-y-1">
                <div className="flex justify-between items-center font-bold">
                  <span>Report by {rep.reporterName}</span>
                  <span className="badge-forest">{rep.status.toUpperCase()}</span>
                </div>
                <p className="text-gray-600">Reason: {rep.reason}</p>
                {rep.details && <p className="italic text-gray-500">"{rep.details}"</p>}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
