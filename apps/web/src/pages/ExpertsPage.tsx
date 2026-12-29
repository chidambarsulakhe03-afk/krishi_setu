import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  UserCheck,
  Stethoscope,
  Star,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  X,
  AlertCircle,
  FileText,
  MapPin,
  Building2,
  ExternalLink
} from 'lucide-react';

export const ExpertsPage: React.FC = () => {
  const { user } = useAuth();

  const [experts, setExperts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [specialization, setSpecialization] = useState('all');
  const [district, setDistrict] = useState('');
  const [locality, setLocality] = useState(
    () => localStorage.getItem('kisan_vet_locality') || 'Belagavi, Karnataka'
  );

  // Consultation Booking Modal
  const [selectedExpert, setSelectedExpert] = useState<any>(null);
  const [category, setCategory] = useState<'crop' | 'livestock'>('crop');
  const [targetName, setTargetName] = useState('Tomato (Shivam F1)');
  const [ageOrStage, setAgeOrStage] = useState('Flowering / 40 Days');
  const [subject, setSubject] = useState('Browning on leaf edges and blossom drop');
  const [symptomsDescription, setSymptomsDescription] = useState('Dark lesions spreading upward from oldest branches after heavy dew.');
  const [preferredDate, setPreferredDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [preferredSlot, setPreferredSlot] = useState('10:00 AM - 12:00 PM');
  const [meetingMode, setMeetingMode] = useState<'online' | 'in_person'>('online');
  const [meetingLocation, setMeetingLocation] = useState(user?.address?.village || user?.address?.district || '');

  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // My Past Consultations Modal / View
  const [myAppointments, setMyAppointments] = useState<any[]>([]);
  const [viewHistory, setViewHistory] = useState(false);

  const specializations = [
    { id: 'all', label: 'All Specialists' },
    { id: 'plant_pathologist', label: '🌿 Plant Pathologist' },
    { id: 'agronomist', label: '🌾 Crop Agronomist' },
    { id: 'veterinarian', label: '🐄 Livestock Veterinarian' },
    { id: 'soil_scientist', label: '🧪 Soil & Nutrient Scientist' },
  ];

  const fetchExperts = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (specialization !== 'all') params.specialization = specialization;
      if (district) params.district = district;

      const res = await api.getExperts(params);
      if (res.success && res.data) {
        setExperts(res.data.experts || []);
      }
    } catch (err) {
      console.error('Failed to load experts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperts();
  }, [specialization]);

  useEffect(() => {
    localStorage.setItem('kisan_vet_locality', locality);
  }, [locality]);

  const loadMyAppointments = async () => {
    try {
      const res = await api.getMyAppointments();
      if (res.success && res.data) {
        setMyAppointments(res.data.appointments || []);
        setViewHistory(true);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to book a consultation.');
      return;
    }

    setSubmittingBooking(true);
    setBookingError(null);
    setBookingSuccess(null);

    try {
      const payload = {
        expertId: selectedExpert._id,
        subject,
        description: symptomsDescription,
        cropOrAnimalDetails: {
          category,
          name: targetName,
          ageOrStage,
          symptomsDescription
        },
        preferredDate,
        preferredTimeSlot: preferredSlot,
        meetingMode,
        meetingLocation
      };

      const res = await api.bookAppointment(selectedExpert._id, payload);
      if (res.success) {
        setBookingSuccess(`Consultation booked with ${selectedExpert.name}! The expert will review your case.`);
      } else {
        setBookingError(res.error || 'Failed to book consultation.');
      }
    } catch (err: any) {
      setBookingError(err.message || 'Error communicating with server.');
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b">
        <div>
          <span className="badge-forest mb-1.5">Direct Agricultural Extension</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Agronomists & Veterinary Doctors
          </h1>
          <p className="text-xs text-gray-500">
            Consult verified agricultural university scientists and veterinary doctors for farm pathology or livestock health.
          </p>
        </div>

        {user && (
          <button
            onClick={loadMyAppointments}
            className="btn-outline py-2.5 px-4 text-xs sm:text-sm font-semibold shrink-0"
          >
            <FileText className="w-4 h-4 text-forest-800" />
            <span>My Consultations & Prescriptions</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {specializations.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSpecialization(s.id)}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                  specialization === s.id
                    ? 'bg-forest-800 text-white font-semibold'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px]">
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              onBlur={fetchExperts}
              placeholder="Filter by district (e.g. Dharwad)..."
              className="w-full px-3 py-1.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800"
            />
          </div>
        </div>
      </div>

      {/* Local veterinary support */}
      <div className="card border-emerald-200 bg-emerald-50/50 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="badge-forest mb-1.5">Livestock Emergency Support</span>
            <h2 className="font-bold text-lg text-forest-900">Local Veterinary Hospitals & Helplines</h2>
            <p className="text-xs text-gray-600 mt-1">
              For sick or injured animals, contact the nearest government veterinary hospital or the state emergency helpline.
            </p>
          </div>
          <Building2 className="w-8 h-8 text-forest-700 shrink-0" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border p-3 space-y-2">
            <p className="text-[11px] font-bold text-gray-500">KARNATAKA ANIMAL AMBULANCE</p>
            <a href="tel:1962" className="block text-xl font-extrabold text-forest-900 hover:text-accent">
              1962
            </a>
            <p className="text-[11px] text-gray-600">State animal emergency and ambulance support.</p>
          </div>
          <div className="bg-white rounded-2xl border p-3 space-y-2">
            <p className="text-[11px] font-bold text-gray-500">KISAN CALL CENTRE</p>
            <a href="tel:18001801551" className="block text-xl font-extrabold text-forest-900 hover:text-accent">
              1800-180-1551
            </a>
            <p className="text-[11px] text-gray-600">National agricultural and livestock support helpline.</p>
          </div>
          <div className="bg-white rounded-2xl border p-3 space-y-2">
            <p className="text-[11px] font-bold text-gray-500">NEAREST GOVERNMENT HOSPITAL</p>
            <a
              href="https://ahvs.karnataka.gov.in/english"
              target="_blank"
              rel="noreferrer"
              className="font-bold text-sm text-forest-900 hover:text-accent flex items-center gap-1"
            >
              Find hospital & district office
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <p className="text-[11px] text-gray-600">Search the official Karnataka Animal Husbandry & Veterinary Services department directory.</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-3 flex flex-col sm:flex-row sm:items-end gap-3">
          <label className="flex-1 space-y-1">
            <span className="text-[11px] font-bold text-gray-600">YOUR SAVED LOCATION</span>
            <input
              type="text"
              value={locality}
              onChange={(event) => setLocality(event.target.value)}
              aria-label="Saved location for veterinary hospital search"
              placeholder="Enter your city or district"
              className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800"
            />
            <span className="block text-[10px] text-gray-500">Saved only in this browser.</span>
          </label>
          <a
            href={`https://www.google.com/maps/search/${encodeURIComponent(`veterinary hospital near ${locality || 'Belagavi, Karnataka'}`)}`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary py-2 px-4 text-xs shrink-0"
          >
            <MapPin className="w-3.5 h-3.5" />
            Find nearby hospitals
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Experts Grid */}
      {loading ? (
        <div className="text-center py-16 space-y-2">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-gray-500">Connecting to agricultural specialists directory...</p>
        </div>
      ) : experts.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <UserCheck className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="font-bold text-gray-700">No specialists found in this category</h3>
          <p className="text-xs text-gray-500">Try selecting "All Specialists".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {experts.map((exp) => (
            <div key={exp._id} className="card flex flex-col justify-between group space-y-4 hover:border-forest-700">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={exp.imageUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=200&q=80'}
                    alt={exp.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-forest-100 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-sm text-gray-900 group-hover:text-forest-800 transition">
                        {exp.name}
                      </h3>
                      {exp.isVerified && (
                        <span title="University Verified">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-forest-700 font-medium">{exp.title}</p>
                    <p className="text-[10px] text-gray-500">{exp.hospitalOrClinicName || exp.qualification}</p>
                  </div>
                </div>

                <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                  {exp.bio}
                </p>

                <div className="p-2.5 bg-forest-50/60 rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between items-center text-gray-600">
                    <span>Experience:</span>
                    <strong className="text-forest-900">{exp.experienceYears} Years</strong>
                  </div>
                  <div className="flex justify-between items-center text-gray-600">
                    <span>Languages:</span>
                    <strong className="text-forest-900">{exp.languages?.join(', ') || 'English, Kannada'}</strong>
                  </div>
                  <div className="flex justify-between items-center text-gray-600">
                    <span>Location:</span>
                    <strong className="text-forest-900">{exp.location?.district}, {exp.location?.state}</strong>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t">
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="text-xs text-gray-400 block font-medium">Consultation:</span>
                    <span className="text-base font-extrabold text-forest-900">
                      {exp.consultationFee === 0 ? 'FREE (Govt Subsidized)' : `₹${exp.consultationFee}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{exp.rating || 4.9}</span>
                    <span className="text-gray-400 font-normal">({exp.reviewsCount || 40})</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedExpert(exp);
                    setBookingSuccess(null);
                    setBookingError(null);
                  }}
                  className="w-full btn-primary text-xs py-2"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Schedule Consultation
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Consultation Scheduling Modal */}
      {selectedExpert && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start pb-3 border-b">
              <div>
                <span className="badge-forest mb-1">{selectedExpert.specialization.replace('_', ' ').toUpperCase()}</span>
                <h3 className="font-bold text-lg text-gray-900">Consult with {selectedExpert.name}</h3>
                <p className="text-xs text-forest-800 font-medium">{selectedExpert.title}</p>
              </div>
              <button onClick={() => setSelectedExpert(null)} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-emerald-900 text-base">Consultation Request Placed!</h4>
                <p className="text-xs text-gray-600 max-w-sm mx-auto">{bookingSuccess}</p>
                <div className="flex gap-2 justify-center pt-2">
                  <button
                    onClick={() => {
                      setSelectedExpert(null);
                      loadMyAppointments();
                    }}
                    className="btn-primary text-xs"
                  >
                    View In My Consultations
                  </button>
                  <button onClick={() => setSelectedExpert(null)} className="btn-outline text-xs">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs">
                {bookingError && (
                  <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Consultation Category</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCategory('crop')}
                      className={`p-2 rounded-xl border text-center font-bold ${
                        category === 'crop' ? 'bg-forest-800 text-white border-forest-800' : 'bg-gray-50 text-gray-700'
                      }`}
                    >
                      🌱 Crop / Plant Disease
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategory('livestock')}
                      className={`p-2 rounded-xl border text-center font-bold ${
                        category === 'livestock' ? 'bg-forest-800 text-white border-forest-800' : 'bg-gray-50 text-gray-700'
                      }`}
                    >
                      🐄 Dairy Cattle / Animal Health
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      {category === 'crop' ? 'Crop Variety' : 'Animal / Breed'}
                    </label>
                    <input
                      type="text"
                      required
                      value={targetName}
                      onChange={(e) => setTargetName(e.target.value)}
                      placeholder="e.g. Tomato F1 or Holstein Friesian Cow"
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Crop Stage / Animal Age</label>
                    <input
                      type="text"
                      value={ageOrStage}
                      onChange={(e) => setAgeOrStage(e.target.value)}
                      placeholder="e.g. 45 Days (Flowering) or 3 Years"
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Consultation format</label>
                  <select value={meetingMode} onChange={(e) => setMeetingMode(e.target.value as 'online' | 'in_person')} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm">
                    <option value="online">Online consultation</option>
                    <option value="in_person">Meet the doctor in person</option>
                  </select>
                </div>
                {meetingMode === 'in_person' && <div><label className="block font-semibold text-gray-700 mb-1">Suggested meeting place</label><input required maxLength={200} value={meetingLocation} onChange={(e) => setMeetingLocation(e.target.value)} placeholder="Clinic, farm, or agreed public place" className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /><p className="mt-1 text-[11px] text-gray-500">The doctor will confirm the appointment and meeting details.</p></div>}

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Problem Subject / Main Concern</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief 1-line description of the problem"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Detailed Symptoms Observed</label>
                  <textarea
                    rows={3}
                    required
                    value={symptomsDescription}
                    onChange={(e) => setSymptomsDescription(e.target.value)}
                    placeholder="Describe lesion color, wilting pattern, milk yield drop, or changes after rainfall..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Preferred Consultation Date</label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Preferred Time Window</label>
                    <select
                      value={preferredSlot}
                      onChange={(e) => setPreferredSlot(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                    >
                      <option value="10:00 AM - 12:00 PM">Morning (10:00 AM - 12:00 PM)</option>
                      <option value="02:00 PM - 04:00 PM">Afternoon (02:00 PM - 04:00 PM)</option>
                      <option value="05:00 PM - 07:00 PM">Evening (05:00 PM - 07:00 PM)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="w-full btn-primary py-3 text-sm font-semibold"
                >
                  {submittingBooking ? 'Booking...' : 'Confirm Appointment Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Past Consultations Modal */}
      {viewHistory && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b">
              <h3 className="font-bold text-base text-gray-900">My Consultation History & Prescriptions</h3>
              <button onClick={() => setViewHistory(false)} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {myAppointments.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-8">No past consultation appointments found.</p>
            ) : (
              <div className="space-y-4">
                {myAppointments.map((app) => (
                  <div key={app._id} className="p-4 rounded-2xl border border-gray-100 bg-gray-50/50 space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm text-gray-900">{app.subject}</h4>
                        <p className="text-forest-800 font-semibold">Specialist: {app.expertName}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        app.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                        app.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {app.status.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-gray-600">Case: {app.cropOrAnimalDetails?.name} • Preferred: {app.preferredDate} ({app.preferredTimeSlot})</p>
                    <p className="font-semibold text-forest-800">{app.meetingMode === 'in_person' ? `In person · ${app.meetingLocation || 'Location to be agreed'}` : 'Online consultation'}</p>
                    <p className="text-gray-500">Symptoms: {app.cropOrAnimalDetails?.symptomsDescription}</p>

                    {app.prescriptionOrAdvice && (
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-950 mt-2">
                        <strong>Doctor's Prescription & Advisory:</strong>
                        <p className="mt-0.5 leading-relaxed">{app.prescriptionOrAdvice}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
