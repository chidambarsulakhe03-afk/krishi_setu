import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle2,
  Star,
  Plus,
  Minus,
  Trash2,
  X,
  CreditCard,
  Truck,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface CartItem {
  product: any;
  quantity: number;
}

export const MarketplacePage: React.FC = () => {
  const { user, t } = useAuth();

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [organicOnly, setOrganicOnly] = useState(false);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Checkout address
  const [deliveryVillage, setDeliveryVillage] = useState(user?.address?.village || '');
  const [deliveryDistrict, setDeliveryDistrict] = useState(user?.address?.district || 'Dharwad');
  const [deliveryState, setDeliveryState] = useState(user?.address?.state || 'Karnataka');
  const [deliveryPincode, setDeliveryPincode] = useState(user?.address?.pincode || '580001');
  const [requestSellerMeet, setRequestSellerMeet] = useState(false);
  const [sellerMeetDate, setSellerMeetDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [sellerMeetTime, setSellerMeetTime] = useState('10:00 AM - 12:00 PM');
  const [sellerMeetLocation, setSellerMeetLocation] = useState('');

  const categories = [
    { id: 'all', label: 'All Supplies' },
    { id: 'seeds', label: '🌱 Certified Seeds' },
    { id: 'organic_inputs', label: '🌿 Bio-Fertilizers & Neem' },
    { id: 'fertilizers', label: '🧪 Soluble Nutrients' },
    { id: 'tools', label: '🔋 Sprayers & Tools' },
    { id: 'irrigation', label: '💧 Drip & Sprinklers' },
  ];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (organicOnly) params.organicOnly = 'true';
      if (search) params.search = search;

      const res = await api.getProducts(params);
      if (res.success && res.data) {
        setProducts(res.data.products || []);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, organicOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product._id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const cartTotal = cart.reduce((acc, item) => {
    const price = item.product.discountPrice || item.product.price;
    return acc + price * item.quantity;
  }, 0);

  const handleCheckout = async () => {
    if (!user) {
      alert('Please log in to place an order.');
      return;
    }

    if (cart.length === 0) return;

    setIsSubmittingOrder(true);
    setOrderError(null);
    setOrderSuccess(null);

    try {
      const payload = {
        items: cart.map((c) => ({
          productId: c.product._id,
          quantity: c.quantity
        })),
        shippingAddress: {
          village: deliveryVillage,
          district: deliveryDistrict,
          state: deliveryState,
          pincode: deliveryPincode
        },
        paymentMethod: 'cash_on_delivery',
        meetingRequest: requestSellerMeet ? { requested: true, date: sellerMeetDate, time: sellerMeetTime, location: sellerMeetLocation } : { requested: false }
      };

      const res = await api.placeOrder(payload);
      if (res.success) {
        setOrderSuccess(`Order placed successfully! Order ID: ${res.data.order._id}. Pay on delivery at your farm.`);
        setCart([]);
      } else {
        setOrderError(res.error || 'Failed to place order.');
      }
    } catch (err: any) {
      setOrderError(err.message || 'Error communicating with server.');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header and Cart summary */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b">
        <div>
          <span className="badge-forest mb-1.5">Verified Agricultural Inputs</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Agricultural Marketplace
          </h1>
          <p className="text-xs text-gray-500">
            Certified hybrid seeds, bio-fungicides, natural neem formulations, battery sprayers, and drip accessories.
          </p>
        </div>

        <button
          onClick={() => setIsCartOpen(true)}
          className="btn-primary py-2.5 px-4 text-xs sm:text-sm font-semibold relative"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>My Cart</span>
          {cart.length > 0 && (
            <span className="w-5 h-5 bg-accent text-forest-900 font-bold rounded-full text-xs flex items-center justify-center">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          )}
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by seed variety, fertilizer brand, or item name..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>
          <button type="submit" className="btn-primary text-xs py-2 px-4 shrink-0">
            Search Supplies
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {/* Categories */}
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.id)}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                  selectedCategory === c.id
                    ? 'bg-forest-800 text-white font-semibold'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Organic filter toggle */}
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-forest-900">
            <input
              type="checkbox"
              checked={organicOnly}
              onChange={(e) => setOrganicOnly(e.target.checked)}
              className="rounded text-forest-800 focus:ring-forest-800 w-4 h-4"
            />
            <span>🌿 100% Certified Organic Only</span>
          </label>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="text-center py-16 space-y-2">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-gray-500">Loading certified agricultural supplies...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="font-bold text-gray-700">No products match your criteria</h3>
          <p className="text-xs text-gray-500">Try adjusting your search terms or filters.</p>
          <button onClick={() => { setSelectedCategory('all'); setSearch(''); setOrganicOnly(false); }} className="btn-outline text-xs mx-auto">
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((p) => {
            const isDiscounted = p.discountPrice && p.discountPrice < p.price;
            return (
              <div key={p._id} className="card flex flex-col justify-between group space-y-3 border-gray-100 hover:border-forest-700">
                <div className="space-y-3">
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    {p.isOrganicCertified && (
                      <span className="absolute top-2 left-2 bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                        🌿 Organic Certified
                      </span>
                    )}
                    <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-medium px-1.5 py-0.5 rounded backdrop-blur-xs">
                      {p.brand}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-gray-900 group-hover:text-forest-800 transition line-clamp-2">
                      {p.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t">
                  <div className="flex justify-between items-baseline">
                    <div>
                      <span className="text-lg font-extrabold text-forest-900">
                        ₹{p.discountPrice || p.price}
                      </span>
                      {isDiscounted && (
                        <span className="text-xs text-gray-400 line-through ml-1.5">
                          ₹{p.price}
                        </span>
                      )}
                      <span className="text-[11px] text-gray-500 block">per {p.unit}</span>
                    </div>

                    <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{p.rating || 4.8}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => addToCart(p)}
                    className="w-full btn-primary text-xs py-2"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-over Cart Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto animate-in slide-in-from-right">
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-forest-800" />
                  <h3 className="font-bold text-base text-gray-900">Your Agricultural Cart</h3>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="text-gray-400 hover:text-gray-600 p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {orderSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                  <span>{orderSuccess}</span>
                </div>
              )}

              {orderError && (
                <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                  <span>{orderError}</span>
                </div>
              )}

              {cart.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
                  <p className="text-xs text-gray-500">Your cart is currently empty.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {cart.map((item) => {
                    const price = item.product.discountPrice || item.product.price;
                    return (
                      <div key={item.product._id} className="p-3 rounded-xl border bg-gray-50/50 flex justify-between items-center text-xs">
                        <div className="space-y-0.5 max-w-[200px]">
                          <p className="font-semibold text-gray-900 truncate">{item.product.title}</p>
                          <p className="text-forest-800 font-bold">₹{price} / {item.product.unit}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.product._id, -1)}
                            className="p-1 rounded bg-white border hover:bg-gray-100"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-sm w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product._id, 1)}
                            className="p-1 rounded bg-white border hover:bg-gray-100"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Delivery Details */}
              {cart.length > 0 && (
                <div className="pt-3 border-t space-y-2">
                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                    Farm Delivery Address
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] text-gray-500">Village/Landmark</label>
                      <input
                        type="text"
                        value={deliveryVillage}
                        onChange={(e) => setDeliveryVillage(e.target.value)}
                        placeholder="e.g. Alnavar"
                        className="w-full px-2 py-1.5 rounded border text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500">District</label>
                      <input
                        type="text"
                        value={deliveryDistrict}
                        onChange={(e) => setDeliveryDistrict(e.target.value)}
                        placeholder="District"
                        className="w-full px-2 py-1.5 rounded border text-xs"
                      />
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-forest-50 border border-forest-100 text-[11px] text-forest-900 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-forest-700 shrink-0" />
                    <span>Free Delivery to Panchayat collection center. Cash / UPI on Delivery.</span>
                  </div>
                  <label className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs font-semibold text-sky-950"><input type="checkbox" checked={requestSellerMeet} onChange={(e) => setRequestSellerMeet(e.target.checked)} className="mt-0.5 h-4 w-4 accent-forest-800" /><span>Ask the seller to meet in person to discuss this order</span></label>
                  {requestSellerMeet && <div className="grid grid-cols-2 gap-2 rounded-xl border border-sky-100 p-3 text-xs"><label className="font-semibold text-gray-700">Date<input required type="date" value={sellerMeetDate} onChange={(e) => setSellerMeetDate(e.target.value)} className="mt-1 w-full rounded-lg border px-2 py-1.5 font-normal" /></label><label className="font-semibold text-gray-700">Time<select value={sellerMeetTime} onChange={(e) => setSellerMeetTime(e.target.value)} className="mt-1 w-full rounded-lg border px-2 py-1.5 font-normal"><option>10:00 AM - 12:00 PM</option><option>02:00 PM - 04:00 PM</option><option>05:00 PM - 07:00 PM</option></select></label><label className="col-span-2 font-semibold text-gray-700">Suggested meeting place<input required maxLength={200} value={sellerMeetLocation} onChange={(e) => setSellerMeetLocation(e.target.value)} placeholder="Shop, farm, or agreed public place" className="mt-1 w-full rounded-lg border px-2 py-1.5 font-normal" /></label></div>}
                </div>
              )}
            </div>

            {/* Bottom Total & Checkout */}
            {cart.length > 0 && (
              <div className="pt-4 border-t space-y-3">
                <div className="flex justify-between items-center text-sm font-bold text-gray-900">
                  <span>Grand Total:</span>
                  <span className="text-xl text-forest-900 font-extrabold">₹{cartTotal}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={isSubmittingOrder}
                  className="w-full btn-primary py-3 text-sm font-semibold"
                >
                  {isSubmittingOrder ? 'Placing Order...' : 'Confirm Order (Cash on Delivery)'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
