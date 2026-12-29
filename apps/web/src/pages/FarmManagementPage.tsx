import React, { FormEvent, useEffect, useState } from 'react';
import { CalendarDays, ClipboardList, Plus, Sprout, Wallet } from 'lucide-react';
import { api } from '../services/api';

type CropPlan = {
  _id: string;
  cropName: string;
  season: 'Kharif' | 'Rabi' | 'Zaid';
  fieldSizeAcres: number;
  sowingDate: string;
  expectedHarvestDate: string;
  estimatedYieldQuintals?: number;
  expectedPricePerQuintal?: number;
  expenses: Array<{ category: string; description: string; amount: number; date: string }>;
  activities: Array<{ title: string; notes?: string; date: string }>;
};

const today = () => new Date().toISOString().slice(0, 10);

export const FarmManagementPage: React.FC = () => {
  const [plans, setPlans] = useState<CropPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cropName, setCropName] = useState('');
  const [season, setSeason] = useState<CropPlan['season']>('Kharif');
  const [fieldSizeAcres, setFieldSizeAcres] = useState('');
  const [sowingDate, setSowingDate] = useState(today());
  const [expectedHarvestDate, setExpectedHarvestDate] = useState('');
  const [estimatedYieldQuintals, setEstimatedYieldQuintals] = useState('');
  const [expectedPricePerQuintal, setExpectedPricePerQuintal] = useState('');
  const [expenseDraft, setExpenseDraft] = useState<Record<string, { description: string; category: string; amount: string }>>({});
  const [activityDraft, setActivityDraft] = useState<Record<string, { title: string; notes: string }>>({});

  const loadPlans = async () => {
    try {
      const res = await api.getMyCropPlans();
      if (res.success) setPlans(res.data?.plans || []);
      else setError(res.error || 'Could not load farm records.');
    } catch (err: any) {
      setError(err.message || 'Could not connect to farm records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadPlans(); }, []);

  const handleCreatePlan = async (event: FormEvent) => {
    event.preventDefault();
    setError(''); setSuccess(''); setSaving(true);
    try {
      const res = await api.createCropPlan({
        cropName, season, fieldSizeAcres: Number(fieldSizeAcres), sowingDate, expectedHarvestDate,
        ...(estimatedYieldQuintals ? { estimatedYieldQuintals: Number(estimatedYieldQuintals) } : {}),
        ...(expectedPricePerQuintal ? { expectedPricePerQuintal: Number(expectedPricePerQuintal) } : {})
      });
      if (!res.success) throw new Error(res.error || 'Could not save this crop plan.');
      setPlans((current) => [res.data.plan, ...current]);
      setCropName(''); setFieldSizeAcres(''); setEstimatedYieldQuintals(''); setExpectedPricePerQuintal('');
      setSuccess('Crop plan saved.');
    } catch (err: any) {
      setError(err.message || 'Could not save this crop plan.');
    } finally { setSaving(false); }
  };

  const handleAddExpense = async (event: FormEvent, plan: CropPlan) => {
    event.preventDefault();
    const draft = expenseDraft[plan._id];
    if (!draft) return;
    setError(''); setSuccess('');
    try {
      const res = await api.addCropPlanExpense(plan._id, { ...draft, amount: Number(draft.amount), date: today() });
      if (!res.success) throw new Error(res.error || 'Could not save the expense.');
      setPlans((current) => current.map((item) => item._id === plan._id ? res.data.plan : item));
      setExpenseDraft((current) => ({ ...current, [plan._id]: { description: '', category: 'other', amount: '' } }));
      setSuccess('Expense recorded.');
    } catch (err: any) { setError(err.message || 'Could not save the expense.'); }
  };

  const handleAddActivity = async (event: FormEvent, plan: CropPlan) => {
    event.preventDefault();
    const draft = activityDraft[plan._id];
    if (!draft) return;
    setError(''); setSuccess('');
    try {
      const res = await api.addCropPlanActivity(plan._id, { ...draft, date: today() });
      if (!res.success) throw new Error(res.error || 'Could not save the activity.');
      setPlans((current) => current.map((item) => item._id === plan._id ? res.data.plan : item));
      setActivityDraft((current) => ({ ...current, [plan._id]: { title: '', notes: '' } }));
      setSuccess('Farm activity recorded.');
    } catch (err: any) { setError(err.message || 'Could not save the activity.'); }
  };

  return (
    <div className="space-y-7 py-6">
      <header>
        <span className="badge-forest">Farm Management</span>
        <h1 className="mt-2 text-2xl font-extrabold text-forest-900 sm:text-3xl">Plan crops and track farm costs</h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-600">Keep crop calendars, expenses, and field activities together. Profit figures are estimates from the values you enter.</p>
      </header>

      {(error || success) && <div role="status" className={`rounded-xl border px-4 py-3 text-xs ${error ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>{error || success}</div>}

      <form onSubmit={handleCreatePlan} className="card space-y-4 p-5">
        <div className="flex items-center gap-2"><Sprout className="h-5 w-5 text-forest-800" /><h2 className="font-bold text-forest-900">Add a crop plan</h2></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-semibold text-gray-700">Crop name<input required value={cropName} onChange={(e) => setCropName(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" placeholder="e.g. Tomato" /></label>
          <label className="text-xs font-semibold text-gray-700">Season<select value={season} onChange={(e) => setSeason(e.target.value as CropPlan['season'])} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"><option>Kharif</option><option>Rabi</option><option>Zaid</option></select></label>
          <label className="text-xs font-semibold text-gray-700">Field size (acres)<input required type="number" min="0.1" step="0.1" value={fieldSizeAcres} onChange={(e) => setFieldSizeAcres(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label>
          <label className="text-xs font-semibold text-gray-700">Sowing date<input required type="date" value={sowingDate} onChange={(e) => setSowingDate(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label>
          <label className="text-xs font-semibold text-gray-700">Expected harvest<input required type="date" value={expectedHarvestDate} onChange={(e) => setExpectedHarvestDate(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label>
          <label className="text-xs font-semibold text-gray-700">Estimated yield (quintals)<input type="number" min="0" step="0.1" value={estimatedYieldQuintals} onChange={(e) => setEstimatedYieldQuintals(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label>
          <label className="text-xs font-semibold text-gray-700">Expected price per quintal (₹)<input type="number" min="0" step="1" value={expectedPricePerQuintal} onChange={(e) => setExpectedPricePerQuintal(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" /></label>
        </div>
        <button disabled={saving} className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs"><Plus className="h-4 w-4" />{saving ? 'Saving…' : 'Save Crop Plan'}</button>
      </form>

      <section className="space-y-4">
        <h2 className="font-bold text-forest-900">Your crop records</h2>
        {loading ? <div className="card p-10 text-center text-sm text-gray-500">Loading farm records…</div> : plans.length === 0 ? (
          <div className="card p-10 text-center text-sm text-gray-500">No crop plans yet. Add your first plan above.</div>
        ) : plans.map((plan) => {
          const totalExpense = (plan.expenses || []).reduce((sum, item) => sum + Number(item.amount || 0), 0);
          const hasEstimate = Number.isFinite(plan.estimatedYieldQuintals) && Number.isFinite(plan.expectedPricePerQuintal);
          const estimatedProfit = hasEstimate ? (plan.estimatedYieldQuintals || 0) * (plan.expectedPricePerQuintal || 0) - totalExpense : undefined;
          const expense = expenseDraft[plan._id] || { description: '', category: 'other', amount: '' };
          const activity = activityDraft[plan._id] || { title: '', notes: '' };
          return (
            <article key={plan._id} className="card space-y-5 p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div><div className="flex items-center gap-2"><Sprout className="h-4 w-4 text-forest-700" /><h3 className="text-lg font-bold text-forest-900">{plan.cropName}</h3><span className="badge-forest text-[10px]">{plan.season}</span></div><p className="mt-1 text-xs text-gray-500">{plan.fieldSizeAcres} acres · Sown {plan.sowingDate} · Harvest estimate {plan.expectedHarvestDate}</p></div>
                <div className="grid grid-cols-2 gap-3 text-right text-xs"><div><p className="text-gray-500">Total expenses</p><p className="font-bold text-gray-900">₹{totalExpense.toLocaleString('en-IN')}</p></div><div><p className="text-gray-500">Estimated profit</p><p className={`font-bold ${estimatedProfit === undefined ? 'text-gray-500' : estimatedProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{estimatedProfit === undefined ? 'Add yield and price' : `₹${estimatedProfit.toLocaleString('en-IN')}`}</p></div></div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="space-y-3 rounded-xl bg-gray-50 p-4">
                  <h4 className="flex items-center gap-2 text-xs font-bold text-gray-800"><Wallet className="h-4 w-4" />Expense records</h4>
                  {(plan.expenses || []).length === 0 ? <p className="text-xs text-gray-500">No expenses recorded for this crop.</p> : <ul className="space-y-2">{plan.expenses.map((item, index) => <li key={`${item.date}-${index}`} className="flex justify-between gap-2 text-xs"><span className="text-gray-700">{item.description} <span className="text-gray-400">· {item.date}</span></span><strong>₹{Number(item.amount).toLocaleString('en-IN')}</strong></li>)}</ul>}
                  <form onSubmit={(event) => void handleAddExpense(event, plan)} className="grid grid-cols-2 gap-2 border-t border-gray-200 pt-3">
                    <input required value={expense.description} onChange={(e) => setExpenseDraft((current) => ({ ...current, [plan._id]: { ...expense, description: e.target.value } }))} className="col-span-2 rounded-lg border border-gray-300 px-2.5 py-2 text-xs" placeholder="Expense description" />
                    <select value={expense.category} onChange={(e) => setExpenseDraft((current) => ({ ...current, [plan._id]: { ...expense, category: e.target.value } }))} className="rounded-lg border border-gray-300 px-2.5 py-2 text-xs"><option value="seeds">Seeds</option><option value="fertilizer">Fertilizer</option><option value="labour">Labour</option><option value="machinery">Machinery</option><option value="irrigation">Irrigation</option><option value="other">Other</option></select>
                    <input required type="number" min="0" step="0.01" value={expense.amount} onChange={(e) => setExpenseDraft((current) => ({ ...current, [plan._id]: { ...expense, amount: e.target.value } }))} className="rounded-lg border border-gray-300 px-2.5 py-2 text-xs" placeholder="Amount ₹" />
                    <button className="col-span-2 justify-self-start rounded-lg bg-forest-800 px-3 py-2 text-xs font-semibold text-white hover:bg-forest-900">Add expense</button>
                  </form>
                </div>

                <div className="space-y-3 rounded-xl bg-gray-50 p-4">
                  <h4 className="flex items-center gap-2 text-xs font-bold text-gray-800"><ClipboardList className="h-4 w-4" />Farm activities</h4>
                  {(plan.activities || []).length === 0 ? <p className="text-xs text-gray-500">No activities recorded for this crop.</p> : <ul className="space-y-2">{plan.activities.map((item, index) => <li key={`${item.date}-${index}`} className="text-xs"><strong className="text-gray-800">{item.title}</strong><span className="ml-2 text-gray-400">{item.date}</span>{item.notes && <p className="mt-0.5 text-gray-600">{item.notes}</p>}</li>)}</ul>}
                  <form onSubmit={(event) => void handleAddActivity(event, plan)} className="space-y-2 border-t border-gray-200 pt-3">
                    <input required value={activity.title} onChange={(e) => setActivityDraft((current) => ({ ...current, [plan._id]: { ...activity, title: e.target.value } }))} className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-xs" placeholder="Activity, e.g. Irrigation" />
                    <input value={activity.notes} onChange={(e) => setActivityDraft((current) => ({ ...current, [plan._id]: { ...activity, notes: e.target.value } }))} className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-xs" placeholder="Notes (optional)" />
                    <button className="inline-flex items-center gap-1 rounded-lg bg-forest-800 px-3 py-2 text-xs font-semibold text-white hover:bg-forest-900"><CalendarDays className="h-3.5 w-3.5" />Record activity</button>
                  </form>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
