import React, { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Pencil, Plus, Store, Trash2, X } from 'lucide-react';
import { api } from '../services/api';

type Product = {
  _id: string;
  title: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  discountPrice?: number;
  unit: string;
  stockQuantity: number;
  minOrderQuantity: number;
  imageUrl: string;
  isOrganicCertified: boolean;
  isAvailable: boolean;
};

type ProductForm = {
  title: string;
  description: string;
  category: string;
  brand: string;
  price: string;
  discountPrice: string;
  unit: string;
  stockQuantity: string;
  minOrderQuantity: string;
  imageUrl: string;
  isOrganicCertified: boolean;
};

const emptyForm: ProductForm = {
  title: '', description: '', category: 'seeds', brand: '', price: '', discountPrice: '',
  unit: 'kg', stockQuantity: '1', minOrderQuantity: '1', imageUrl: '', isOrganicCertified: false
};

const categories = [
  ['seeds', 'Seeds'], ['fertilizers', 'Fertilizers'], ['pesticides', 'Pesticides'],
  ['tools', 'Farming tools'], ['irrigation', 'Irrigation'], ['organic_inputs', 'Organic inputs']
];

export const SellerProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getMyProducts();
      if (!res.success) throw new Error(res.error || 'Could not load your products.');
      setProducts(res.data?.products || []);
    } catch (err: any) {
      setError(err.message || 'Could not load your products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadProducts(); }, []);

  const updateField = <K extends keyof ProductForm>(field: K, value: ProductForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const startEditing = (product: Product) => {
    setEditingId(product._id);
    setForm({
      title: product.title,
      description: product.description,
      category: product.category,
      brand: product.brand,
      price: String(product.price),
      discountPrice: product.discountPrice === undefined ? '' : String(product.discountPrice),
      unit: product.unit,
      stockQuantity: String(product.stockQuantity),
      minOrderQuantity: String(product.minOrderQuantity),
      imageUrl: product.imageUrl,
      isOrganicCertified: product.isOrganicCertified
    });
    setError('');
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    const payload = {
      ...form,
      price: Number(form.price),
      ...(form.discountPrice ? { discountPrice: Number(form.discountPrice) } : { discountPrice: undefined }),
      stockQuantity: Number(form.stockQuantity),
      minOrderQuantity: Number(form.minOrderQuantity)
    };
    try {
      const res = editingId
        ? await api.updateProduct(editingId, payload)
        : await api.createProduct(payload);
      if (!res.success) throw new Error(res.error || 'Could not save this product.');
      setNotice(editingId ? 'Product updated.' : 'Product listed in the marketplace.');
      setEditingId(null);
      setForm(emptyForm);
      await loadProducts();
    } catch (err: any) {
      setError(err.message || 'Could not save this product.');
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (product: Product) => {
    setError('');
    setNotice('');
    try {
      const res = await api.updateProduct(product._id, { isAvailable: !product.isAvailable });
      if (!res.success) throw new Error(res.error || 'Could not update availability.');
      setProducts((current) => current.map((item) => item._id === product._id ? res.data.product : item));
      setNotice(product.isAvailable ? 'Listing paused.' : 'Listing is active in the marketplace.');
    } catch (err: any) {
      setError(err.message || 'Could not update availability.');
    }
  };

  const removeProduct = async (product: Product) => {
    if (!window.confirm(`Delete “${product.title}” from your listings?`)) return;
    setError('');
    setNotice('');
    try {
      const res = await api.deleteProduct(product._id);
      if (!res.success) throw new Error(res.error || 'Could not delete this listing.');
      setProducts((current) => current.filter((item) => item._id !== product._id));
      if (editingId === product._id) resetForm();
      setNotice('Listing deleted.');
    } catch (err: any) {
      setError(err.message || 'Could not delete this listing.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7 py-6">
      <header className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="badge-forest">Seller tools</span>
          <h1 className="mt-2 text-2xl font-extrabold text-forest-900 sm:text-3xl">Manage product listings</h1>
          <p className="mt-1 text-sm text-gray-600">Add supplies to the marketplace, update stock, or pause a listing.</p>
        </div>
        <Link to="/marketplace" className="btn-secondary w-fit text-xs"><Store className="h-4 w-4" /> View marketplace</Link>
      </header>

      {(error || notice) && <div role="status" className={`rounded-xl border px-4 py-3 text-sm ${error ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>{error || notice}</div>}

      <section className="card space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-forest-900"><Plus className="h-5 w-5" />{editingId ? 'Edit product' : 'List a product'}</h2>
            <p className="mt-1 text-xs text-gray-500">Your listing will appear in the Agricultural Marketplace.</p>
          </div>
          {editingId && <button type="button" onClick={resetForm} className="btn-outline text-xs"><X className="h-4 w-4" /> Cancel edit</button>}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-xs font-semibold text-gray-700">Product name<input required maxLength={120} value={form.title} onChange={(e) => updateField('title', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" placeholder="e.g. Hybrid tomato seeds" /></label>
          <label className="text-xs font-semibold text-gray-700">Category<select value={form.category} onChange={(e) => updateField('category', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm">{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="text-xs font-semibold text-gray-700">Brand / supplier<input required value={form.brand} onChange={(e) => updateField('brand', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" placeholder="Brand name" /></label>
          <label className="text-xs font-semibold text-gray-700">Price (₹)<input required type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => updateField('price', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
          <label className="text-xs font-semibold text-gray-700">Discount price (optional)<input type="number" min="0" step="0.01" value={form.discountPrice} onChange={(e) => updateField('discountPrice', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
          <label className="text-xs font-semibold text-gray-700">Sold per<input required value={form.unit} onChange={(e) => updateField('unit', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" placeholder="kg, bag, piece" /></label>
          <label className="text-xs font-semibold text-gray-700">Available quantity<input required type="number" min="0" step="1" value={form.stockQuantity} onChange={(e) => updateField('stockQuantity', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
          <label className="text-xs font-semibold text-gray-700">Minimum order quantity<input required type="number" min="1" step="1" value={form.minOrderQuantity} onChange={(e) => updateField('minOrderQuantity', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" /></label>
          <label className="text-xs font-semibold text-gray-700 sm:col-span-2 lg:col-span-1">Product image URL<input required type="url" value={form.imageUrl} onChange={(e) => updateField('imageUrl', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" placeholder="https://…" /></label>
          <label className="text-xs font-semibold text-gray-700 sm:col-span-2 lg:col-span-3">Description<textarea required rows={3} value={form.description} onChange={(e) => updateField('description', e.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm" placeholder="Describe the product, pack size, or use…" /></label>
          <label className="flex items-center gap-2 text-sm text-gray-700 sm:col-span-2 lg:col-span-3"><input type="checkbox" checked={form.isOrganicCertified} onChange={(e) => updateField('isOrganicCertified', e.target.checked)} className="h-4 w-4 accent-forest-800" />Certified organic product</label>
          <div className="sm:col-span-2 lg:col-span-3"><button disabled={saving} className="btn-primary text-sm">{saving ? 'Saving…' : editingId ? 'Save changes' : 'Publish listing'}</button></div>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-bold text-forest-900"><Package className="h-5 w-5" />Your listings</h2><span className="text-xs text-gray-500">{products.length} total</span></div>
        {loading ? <div className="card py-10 text-center text-sm text-gray-500">Loading your listings…</div> : products.length === 0 ? (
          <div className="card py-12 text-center"><Package className="mx-auto h-8 w-8 text-gray-300" /><p className="mt-3 font-semibold text-gray-700">You have no product listings yet.</p><p className="mt-1 text-xs text-gray-500">Use the form above to add your first item.</p></div>
        ) : <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{products.map((product) => (
          <article key={product._id} className="card flex gap-4 p-4">
            <img src={product.imageUrl} alt="" className="h-24 w-24 shrink-0 rounded-xl bg-gray-100 object-cover" onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate font-bold text-gray-900">{product.title}</h3><p className="text-xs text-gray-500">{product.brand} · {product.category}</p></div><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${product.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{product.isAvailable ? 'Active' : 'Paused'}</span></div>
              <p className="mt-2 text-sm font-bold text-forest-900">₹{product.price.toLocaleString('en-IN')} / {product.unit}</p>
              <p className="text-xs text-gray-500">Stock: {product.stockQuantity} · Minimum order: {product.minOrderQuantity}</p>
              <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => startEditing(product)} className="btn-outline px-2.5 py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" /> Edit</button><button type="button" onClick={() => void toggleAvailability(product)} className="btn-outline px-2.5 py-1.5 text-xs">{product.isAvailable ? 'Pause listing' : 'Make available'}</button><button type="button" onClick={() => void removeProduct(product)} className="btn-outline px-2.5 py-1.5 text-xs text-rose-700"><Trash2 className="h-3.5 w-3.5" /> Delete</button></div>
            </div>
          </article>
        ))}</div>}
      </section>
    </div>
  );
};
