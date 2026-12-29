import React, { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Tractor } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const equipmentTypes = [
  ['tractor', 'Tractor'], ['rotavator', 'Rotavator'], ['harvester', 'Harvester'],
  ['drone_sprayer', 'Drone sprayer'], ['power_tiller', 'Power tiller'],
  ['seed_drill', 'Seed drill'], ['thresher', 'Thresher'], ['laser_leveler', 'Laser leveler']
];

export const SellerEquipmentPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '', type: 'tractor', machineModel: '', horsePower: '', rate: '', pricingType: 'hourly',
    village: user?.address?.village || '', district: user?.address?.district || '',
    state: user?.address?.state || '', operationalRadiusKm: '25', imageUrl: '',
    includesOperator: true, fuelCostIncluded: false
  });
  const set = (field: keyof typeof form, value: string | boolean) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const result = await api.createEquipment({
        title: form.title,
        type: form.type,
        machineModel: form.machineModel,
        horsePower: form.horsePower || undefined,
        rate: Number(form.rate),
        pricingType: form.pricingType,
        includesOperator: form.includesOperator,
        fuelCostIncluded: form.fuelCostIncluded,
        location: { village: form.village, district: form.district, state: form.state },
        operationalRadiusKm: Number(form.operationalRadiusKm),
        imageUrl: form.imageUrl
      });
      if (!result.success) throw new Error(result.error || 'Could not publish your rental listing.');
      navigate('/equipment');
    } catch (err: any) {
      setError(err.message || 'Could not publish your rental listing.');
    } finally {
      setSaving(false);
    }
  };

  return <div className="mx-auto max-w-4xl space-y-6 py-6">
    <Link to="/seller-dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:underline"><ArrowLeft className="h-4 w-4" /> Seller dashboard</Link>
    <header><span className="badge-forest">Seller tools</span><h1 className="mt-2 text-2xl font-extrabold text-forest-900 sm:text-3xl">List rental equipment</h1><p className="mt-1 text-sm text-gray-600">Publish your machine on the equipment directory so nearby farmers can request a booking.</p></header>
    {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
    <form onSubmit={submit} className="card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
      <label className="text-xs font-semibold text-gray-700">Listing title<input required maxLength={120} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. John Deere tractor with operator" className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
      <label className="text-xs font-semibold text-gray-700">Equipment type<select value={form.type} onChange={(e) => set('type', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm">{equipmentTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="text-xs font-semibold text-gray-700">Make / model<input required value={form.machineModel} onChange={(e) => set('machineModel', e.target.value)} placeholder="e.g. 5310" className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
      <label className="text-xs font-semibold text-gray-700">Horsepower (optional)<input type="number" min="1" value={form.horsePower} onChange={(e) => set('horsePower', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
      <label className="text-xs font-semibold text-gray-700">Rental rate<input required type="number" min="1" value={form.rate} onChange={(e) => set('rate', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
      <label className="text-xs font-semibold text-gray-700">Rate unit<select value={form.pricingType} onChange={(e) => set('pricingType', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm"><option value="hourly">Per hour</option><option value="daily">Per day</option><option value="per_acre">Per acre</option></select></label>
      <label className="text-xs font-semibold text-gray-700">Village<input value={form.village} onChange={(e) => set('village', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
      <label className="text-xs font-semibold text-gray-700">District<input required value={form.district} onChange={(e) => set('district', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
      <label className="text-xs font-semibold text-gray-700">State<input required value={form.state} onChange={(e) => set('state', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
      <label className="text-xs font-semibold text-gray-700">Service radius (km)<input type="number" min="1" value={form.operationalRadiusKm} onChange={(e) => set('operationalRadiusKm', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
      <label className="text-xs font-semibold text-gray-700 sm:col-span-2">Image URL<input required type="url" value={form.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} placeholder="https://…" className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
      <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={form.includesOperator} onChange={(e) => set('includesOperator', e.target.checked)} className="h-4 w-4 accent-forest-800" />Operator included</label>
      <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={form.fuelCostIncluded} onChange={(e) => set('fuelCostIncluded', e.target.checked)} className="h-4 w-4 accent-forest-800" />Fuel included</label>
      <div className="sm:col-span-2"><button disabled={saving} className="btn-primary text-sm"><Tractor className="h-4 w-4" />{saving ? 'Publishing…' : 'Publish rental listing'}</button></div>
    </form>
  </div>;
};
