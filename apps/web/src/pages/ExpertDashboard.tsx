import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  UserCheck,
  CheckCircle2,
  Calendar,
  Clock,
  Send,
  FileText,
  AlertCircle
} from 'lucide-react';

export const ExpertDashboard: React.FC = () => {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Prescription modal
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [prescription, setPrescription] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await api.getExpertAppointments();
      if (res.success) {
        setAppointments(res.data.appointments || []);
      }
    } catch (err) {
      console.error('Failed to load expert appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleUpdateStatus = async (appId: string, status: string, presc?: string, notes?: string) => {
    setSaving(true);
    try {
      const res = await api.updateAppointmentStatus(appId, {
        status,
        prescriptionOrAdvice: presc,
        doctorNotes: notes
      });
      if (res.success) {
        setSelectedApp(null);
        fetchAppointments();
      } else {
        alert(res.error || 'Failed to update consultation.');
      }
    } catch (err: any) {
      alert(err.message || 'Error communicating with server.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b">
        <span className="badge-forest mb-1.5">Specialist Advisory Hub</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Agronomist & Veterinary Consultation Desk
        </h1>
        <p className="text-xs text-gray-500">
          Review farmer field cases, analyze symptoms, and issue scientific prescriptions.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs text-gray-500">Loading farmer cases...</div>
      ) : appointments.length === 0 ? (
        <div className="card text-center py-16 space-y-2">
          <UserCheck className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="font-bold text-gray-700">No consultation requests assigned yet</h3>
          <p className="text-xs text-gray-500">Farmers in your district will be routed here when they request pathology or animal healthcare.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((a) => (
            <div key={a._id} className="card p-5 space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <span className="badge-forest text-[10px] uppercase mb-1">
                    {a.cropOrAnimalDetails?.category || 'Crop'} Consultation
                  </span>
                  <h3 className="font-bold text-base text-gray-900">{a.subject}</h3>
                  <p className="text-gray-500">
                    Farmer: <strong>{a.farmerName}</strong> • Preferred: <strong>{a.preferredDate}</strong> ({a.preferredTimeSlot})
                  </p>
                  <p className="font-semibold text-forest-800">{a.meetingMode === 'in_person' ? `In person · ${a.meetingLocation || 'Location to be agreed'}` : 'Online consultation'}</p>
                </div>

                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                  a.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                  a.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                  'bg-amber-100 text-amber-800'
                }`}>
                  {a.status.toUpperCase()}
                </span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl space-y-1">
                <p className="font-semibold text-gray-800">
                  Target: {a.cropOrAnimalDetails?.name} {a.cropOrAnimalDetails?.ageOrStage ? `(${a.cropOrAnimalDetails.ageOrStage})` : ''}
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Symptoms: {a.cropOrAnimalDetails?.symptomsDescription || a.description}
                </p>
              </div>

              {a.prescriptionOrAdvice && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-950">
                  <p className="font-bold text-emerald-900">Your Issued Prescription:</p>
                  <p className="mt-0.5 leading-relaxed">{a.prescriptionOrAdvice}</p>
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t">
                {a.status === 'requested' && (
                  <button
                    onClick={() => handleUpdateStatus(a._id, 'confirmed')}
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    Confirm Consultation Appointment
                  </button>
                )}

                <button
                  onClick={() => {
                    setSelectedApp(a);
                    setPrescription(a.prescriptionOrAdvice || '');
                    setDoctorNotes(a.doctorNotes || '');
                  }}
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {a.prescriptionOrAdvice ? 'Edit Prescription' : 'Write Prescription / Advice'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Prescription Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-gray-900">
              Provide Advisory & Prescription for {selectedApp.farmerName}
            </h3>
            <p className="text-xs text-gray-500">Case: {selectedApp.subject}</p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Prescription / Technical Spray or Medical Advice
                </label>
                <textarea
                  rows={4}
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                  placeholder="Detail chemical/organic recommendations, concentration per litre, application timing..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Internal Doctor Notes (Optional)
                </label>
                <input
                  type="text"
                  value={doctorNotes}
                  onChange={(e) => setDoctorNotes(e.target.value)}
                  placeholder="Follow up in 7 days..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleUpdateStatus(selectedApp._id, 'completed', prescription, doctorNotes)}
                  className="flex-1 btn-primary py-2.5 text-xs font-semibold"
                >
                  <Send className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : 'Send Prescription & Mark Completed'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedApp(null)}
                  className="btn-outline py-2.5 px-4 text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
