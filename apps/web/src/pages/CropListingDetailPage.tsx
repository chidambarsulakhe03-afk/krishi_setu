import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  TrendingUp,
  MapPin,
  Calendar,
  Scale,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  User,
  ArrowLeft,
  Send,
  Building
} from 'lucide-react';

export const CropListingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [listing, setListing] = useState<any>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Offer submission form state
  const [offeredPrice, setOfferedPrice] = useState('');
  const [requestedQty, setRequestedQty] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [buyerCompany, setBuyerCompany] = useState('');
  const [message, setMessage] = useState('');
  const [requestInspection, setRequestInspection] = useState(false);
  const [inspectionDate, setInspectionDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [inspectionTime, setInspectionTime] = useState('10:00 AM - 12:00 PM');
  const [inspectionLocation, setInspectionLocation] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);
  const [offerMsg, setOfferMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchListingData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.getCropListingById(id);
      if (res.success && res.data) {
        setListing(res.data.listing);
        setOffers(res.data.offers || []);
        if (res.data.listing) {
          setOfferedPrice(String(res.data.listing.expectedPricePerQuintal || ''));
          setRequestedQty(String(res.data.listing.availableQuantityQuintals || ''));
        }
      }
    } catch (err) {
      console.error('Failed to load crop listing details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListingData();
  }, [id]);

  const handleOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to submit a purchase offer.');
      return;
    }

    setSubmittingOffer(true);
    setOfferMsg(null);

    try {
      const res = await api.submitOffer(id!, {
        offeredPricePerQuintal: Number(offeredPrice),
        quantityRequestedQuintals: Number(requestedQty),
        proposedPickupDate: pickupDate,
        buyerCompany,
        message,
        meetingRequest: requestInspection ? {
          requested: true,
          date: inspectionDate,
          time: inspectionTime,
          location: inspectionLocation
        } : { requested: false }
      });

      if (res.success) {
        setOfferMsg({ type: 'success', text: 'Offer submitted to the farmer successfully!' });
        fetchListingData();
      } else {
        setOfferMsg({ type: 'error', text: res.error || 'Failed to submit offer.' });
      }
    } catch (err: any) {
      setOfferMsg({ type: 'error', text: err.message || 'Error communicating with server.' });
    } finally {
      setSubmittingOffer(false);
    }
  };

  const handleUpdateOfferStatus = async (offerId: string, status: 'accepted' | 'rejected') => {
    try {
      const res = await api.updateOfferStatus(offerId, status);
      if (res.success) {
        fetchListingData();
      } else {
        alert(res.error || 'Could not update offer status.');
      }
    } catch (err: any) {
      alert(err.message || 'Error updating status.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-2">
        <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-gray-500">Loading harvest lot details...</p>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-3">
        <h2 className="text-xl font-bold text-gray-800">Crop listing not found.</h2>
        <Link to="/crop-market" className="btn-primary text-xs mx-auto inline-flex">
          Back to Crop Market
        </Link>
      </div>
    );
  }

  const isOwner = user && listing.farmerId === user._id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb / Back button */}
      <div>
        <Link to="/crop-market" className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Crop Marketplace
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Photos & Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-video w-full rounded-3xl overflow-hidden bg-gray-100 border shadow-sm">
            <img
              src={listing.images?.[0] || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1000&q=80'}
              alt={listing.cropName}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="card space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="badge-forest mb-1">{listing.qualityGrade}</span>
                <h1 className="text-2xl font-extrabold text-forest-900">{listing.cropName}</h1>
                {listing.variety && <p className="text-xs text-forest-700 font-semibold">Variety: {listing.variety}</p>}
              </div>
              <span className="badge-forest text-xs">{listing.status.toUpperCase()}</span>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {listing.description || 'Verified agricultural lot listed directly from farmgate.'}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t">
              <div className="p-2.5 rounded-xl bg-forest-50/60 text-center">
                <span className="text-[10px] text-gray-500 block">Total Lot Quantity</span>
                <span className="text-sm font-bold text-forest-900">{listing.quantityQuintals} Quintals</span>
              </div>
              <div className="p-2.5 rounded-xl bg-forest-50/60 text-center">
                <span className="text-[10px] text-gray-500 block">Available</span>
                <span className="text-sm font-bold text-forest-900">{listing.availableQuantityQuintals} Qtl</span>
              </div>
              <div className="p-2.5 rounded-xl bg-forest-50/60 text-center">
                <span className="text-[10px] text-gray-500 block">Expected Price</span>
                <span className="text-sm font-bold text-forest-900">₹{listing.expectedPricePerQuintal}/Qtl</span>
              </div>
              <div className="p-2.5 rounded-xl bg-forest-50/60 text-center">
                <span className="text-[10px] text-gray-500 block">Moisture %</span>
                <span className="text-sm font-bold text-forest-900">{listing.moisturePercentage || 12}%</span>
              </div>
            </div>

            {/* Farmer & Location Specs */}
            <div className="p-3.5 bg-gray-50 rounded-2xl space-y-2 text-xs">
              <div className="flex items-center gap-2 text-gray-700">
                <User className="w-4 h-4 text-forest-700 shrink-0" />
                <span>Listed by: <strong>{listing.farmerName}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <MapPin className="w-4 h-4 text-forest-700 shrink-0" />
                <span>Farm Location: {listing.location?.village ? `${listing.location.village}, ` : ''}{listing.location?.district}, {listing.location?.state}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="w-4 h-4 text-forest-700 shrink-0" />
                <span>Harvest Date: {listing.harvestDate}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Buyer Offer Form OR Farmer Offers View */}
        <div className="lg:col-span-5 space-y-6">
          {isOwner ? (
            /* Farmer View of incoming offers */
            <div className="card space-y-4">
              <div className="flex justify-between items-center pb-2 border-b">
                <h3 className="font-bold text-sm text-gray-900">
                  Buyer Offers on Your Crop ({offers.length})
                </h3>
                <span className="badge-forest text-xs">Farmer Management</span>
              </div>

              {offers.length === 0 ? (
                <div className="text-center py-8 text-xs text-gray-500">
                  No buyer offers received yet. Your lot is active on the mandi!
                </div>
              ) : (
                <div className="space-y-3">
                  {offers.map((offer) => (
                    <div key={offer._id} className="p-3.5 rounded-2xl border border-gray-100 bg-gray-50/50 space-y-2 text-xs">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-forest-900 text-sm">
                            ₹{offer.offeredPricePerQuintal} / Quintal
                          </p>
                          <p className="text-[11px] text-gray-600 font-medium">
                            {offer.quantityRequestedQuintals} Quintals (Total: ₹{offer.totalOfferAmount?.toLocaleString('en-IN')})
                          </p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          offer.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' :
                          offer.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {offer.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="text-[11px] text-gray-500 space-y-0.5">
                        <p>Buyer: <strong>{offer.buyerName}</strong> ({offer.buyerCompany || 'Wholesaler'})</p>
                        {offer.proposedPickupDate && <p>Proposed Pickup: {offer.proposedPickupDate}</p>}
                        {offer.message && <p className="italic text-gray-600">"{offer.message}"</p>}
                        {offer.meetingRequest?.requested && <div className="mt-2 rounded-xl border border-sky-200 bg-sky-50 p-2.5 text-sky-950"><p className="font-bold">In-person crop inspection: {offer.meetingRequest.status}</p><p>{offer.meetingRequest.date} · {offer.meetingRequest.time}</p><p>{offer.meetingRequest.location}</p></div>}
                      </div>

                      {offer.meetingRequest?.status === 'requested' && <div className="flex gap-2"><button type="button" onClick={async () => { const r = await api.updateOfferMeeting(offer._id, 'confirmed'); if (r.success) fetchListingData(); else alert(r.error || 'Could not confirm meeting.'); }} className="btn-secondary px-3 py-1.5 text-xs">Confirm inspection</button><button type="button" onClick={async () => { const r = await api.updateOfferMeeting(offer._id, 'declined'); if (r.success) fetchListingData(); else alert(r.error || 'Could not decline meeting.'); }} className="btn-outline px-3 py-1.5 text-xs">Decline</button></div>}

                      {offer.status === 'pending' && (
                        <div className="flex gap-2 pt-2 border-t border-gray-200/60">
                          <button
                            onClick={() => handleUpdateOfferStatus(offer._id, 'accepted')}
                            className="flex-1 btn-primary py-1.5 text-xs font-semibold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accept Offer
                          </button>
                          <button
                            onClick={() => handleUpdateOfferStatus(offer._id, 'rejected')}
                            className="btn-outline py-1.5 px-3 text-xs text-red-600 hover:border-red-600 hover:text-red-700"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Buyer Offer Submission Box */
            <div className="card space-y-4">
              <div className="pb-3 border-b">
                <span className="badge-forest mb-1">APMC Wholesale Counter</span>
                <h3 className="font-bold text-base text-gray-900">Submit Binding Price Offer</h3>
                <p className="text-xs text-gray-500">
                  Your offer will be sent directly to farmer {listing.farmerName} for review.
                </p>
              </div>

              {offerMsg && (
                <div className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                  offerMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200'
                }`}>
                  {offerMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" /> : <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />}
                  <span>{offerMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleOfferSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Offered Price per Quintal (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={offeredPrice}
                    onChange={(e) => setOfferedPrice(e.target.value)}
                    placeholder="e.g. 2780"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                  <span className="text-[10px] text-gray-500">Farmer expected: ₹{listing.expectedPricePerQuintal}/Qtl</span>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Quantity to Procure (Quintals)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={listing.availableQuantityQuintals}
                    value={requestedQty}
                    onChange={(e) => setRequestedQty(e.target.value)}
                    placeholder={`Max ${listing.availableQuantityQuintals} Quintals`}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Company / Mill / Trading Name
                  </label>
                  <input
                    type="text"
                    value={buyerCompany}
                    onChange={(e) => setBuyerCompany(e.target.value)}
                    placeholder="e.g. Shree Laxmi Rice Mills or Independent Trader"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Proposed Farmgate Pickup Date
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>

                <label className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs font-semibold text-sky-950">
                  <input type="checkbox" checked={requestInspection} onChange={(e) => setRequestInspection(e.target.checked)} className="h-4 w-4 accent-forest-800" />
                  Request an in-person visit to inspect the crop before purchase
                </label>
                {requestInspection && <div className="grid gap-3 rounded-xl border border-sky-100 p-3 sm:grid-cols-2"><label className="text-xs font-semibold text-gray-700">Visit date<input required type="date" value={inspectionDate} onChange={(e) => setInspectionDate(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label><label className="text-xs font-semibold text-gray-700">Time window<select value={inspectionTime} onChange={(e) => setInspectionTime(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"><option>10:00 AM - 12:00 PM</option><option>02:00 PM - 04:00 PM</option><option>05:00 PM - 07:00 PM</option></select></label><label className="text-xs font-semibold text-gray-700 sm:col-span-2">Meeting place<input required maxLength={200} value={inspectionLocation} onChange={(e) => setInspectionLocation(e.target.value)} placeholder="Farm, village, or agreed public meeting point" className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label></div>}

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Message / Payment Terms for Farmer
                  </label>
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g. Will arrange our own 10-wheeler truck with instant NEFT/Cash payment on weighment."
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-forest-800"
                  />
                </div>

                <div className="p-3 bg-forest-50 rounded-xl space-y-1">
                  <div className="flex justify-between items-center text-xs font-bold text-forest-900">
                    <span>Estimated Total Value:</span>
                    <span className="text-base text-forest-800">
                      ₹{((Number(offeredPrice) || 0) * (Number(requestedQty) || 0)).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingOffer}
                  className="w-full btn-primary py-3 text-sm font-semibold"
                >
                  <Send className="w-4 h-4" />
                  {submittingOffer ? 'Submitting Offer...' : 'Send Offer to Farmer'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
