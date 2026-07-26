import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Check, ShieldCheck, Truck, RefreshCw, Flame, Plus, Minus, AlertCircle, Award, Zap, CreditCard, Clock } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import RazorpayModal from '../components/RazorpayModal';

export default function SneakerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, clearCartState } = useCart();
  const { user } = useAuth();

  const [sneaker, setSneaker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Buy Now Modal & Instant Order State
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/sneakers/${id}/`);
        setSneaker(res.data);
        if (res.data.sizes && res.data.sizes.length > 0) {
          setSelectedSize(res.data.sizes[0]);
        }
      } catch (err) {
        console.error('Failed to fetch sneaker details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!selectedSize) {
      setErrorMsg('Please select a sneaker size.');
      return;
    }
    setErrorMsg('');
    setAdding(true);
    try {
      await addToCart(sneaker.id, selectedSize, quantity);
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to add item to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!selectedSize) {
      setErrorMsg('Please select a sneaker size.');
      return;
    }
    setErrorMsg('');
    try {
      await addToCart(sneaker.id, selectedSize, quantity);
      setIsRazorpayOpen(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to initialize checkout');
    }
  };

  const handlePaymentSuccess = async (deliveryLocation) => {
    setIsRazorpayOpen(false);
    setPlacingOrder(true);
    try {
      const address = deliveryLocation || user?.location || '742 Evergreen Terrace, Sector 4, New York, NY 10001';
      await api.post('/orders/create/', { address });
      clearCartState();
      navigate('/orders');
    } catch (err) {
      console.error('Buy Now order creation failed:', err);
      alert(err.response?.data?.detail || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-16 px-4 flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-gray-800 border-t-[#FF6B00] rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Authenticating sneaker details...</p>
        </div>
      </div>
    );
  }

  if (!sneaker) {
    return (
      <div className="max-w-xl mx-auto my-16 glass-card rounded-3xl p-8 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Sneaker Not Found</h2>
        <p className="text-gray-400 text-xs">The requested kick could not be located in our vault.</p>
        <Link to="/" className="inline-block px-6 py-2.5 rounded-xl bg-[#FF6B00] text-black font-bold text-xs">
          Return to Vault
        </Link>
      </div>
    );
  }

  const isSoldOut = sneaker.stock <= 0 || !sneaker.is_available;

  const getRestockDateDisplay = () => {
    if (sneaker.restock_date) {
      const dt = new Date(sneaker.restock_date);
      return dt.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
    }
    const dt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    return dt.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const restockDateStr = getRestockDateDisplay();
  const estResale = (parseFloat(sneaker.price) * 1.35).toFixed(2);
  const itemTotal = (sneaker.price * quantity);

  return (
    <div className="space-y-8 pb-20">
      
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-xs font-bold text-gray-400 hover:text-[#FF6B00] transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Collection</span>
        </Link>

        <div className="flex items-center space-x-2 text-xs text-gray-400">
          <span className="text-[#FF6B00] font-bold">100% Authentic</span>
          <span>•</span>
          <span>Vault ID: BLNC-{sneaker.id}09</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Image Showcase */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card rounded-3xl p-8 sm:p-12 relative overflow-hidden border border-white/10 flex items-center justify-center min-h-[460px] bg-hero-radial">
            
            <div className="absolute inset-0 bg-radial from-[#FF6B00]/20 via-transparent to-transparent blur-3xl pointer-events-none" />
            
            <img
              src={sneaker.image_url}
              alt={sneaker.name}
              className={`w-full max-h-[440px] object-contain filter drop-shadow-[0_25px_35px_rgba(0,0,0,0.9)] hover:scale-105 transition-transform duration-500 ${
                isSoldOut ? 'grayscale-[40%] opacity-85' : ''
              }`}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1000&q=80';
              }}
            />

            <div className="absolute top-6 left-6 flex items-center space-x-2">
              <span className="px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#FF6B00]/20 text-[#FF6B00] border border-[#FF6B00]/40 backdrop-blur-md shadow-[0_0_15px_rgba(255,107,0,0.4)]">
                {sneaker.brand}
              </span>
              <span className="px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-white backdrop-blur-md">
                DEADSTOCK
              </span>
            </div>
          </div>

          {/* Detailed Specs Grid */}
          <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-4">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF6B00] flex items-center space-x-1.5">
              <Award className="w-4 h-4 text-[#FF6B00]" />
              <span>Sneaker Authentication & Specifications</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                <span className="text-gray-400 font-semibold block text-[10px] uppercase">Silhouette</span>
                <span className="font-bold text-white mt-0.5 block">{sneaker.brand} {sneaker.name.split(' ')[0]}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                <span className="text-gray-400 font-semibold block text-[10px] uppercase">Est. Resale Value</span>
                <span className="font-bold text-emerald-400 mt-0.5 block">${estResale}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                <span className="text-gray-400 font-semibold block text-[10px] uppercase">Condition</span>
                <span className="font-bold text-white mt-0.5 block">Brand New (Deadstock)</span>
              </div>
              <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                <span className="text-gray-400 font-semibold block text-[10px] uppercase">Packaging</span>
                <span className="font-bold text-white mt-0.5 block">Original Box & Tag</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Sneaker Buying Column */}
        <div className="lg:col-span-5 space-y-6">
          
          <div>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                !isSoldOut ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}>
                {!isSoldOut ? `${sneaker.stock} Available in Stock` : 'Sold Out'}
              </span>
              <span className="text-[11px] text-emerald-400 font-bold flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Authentic</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-white mt-3 leading-tight">
              {sneaker.name}
            </h1>

            <div className="mt-4 flex items-baseline space-x-3">
              <span className="text-3xl sm:text-4xl font-extrabold text-white orange-gradient-text">
                ${parseFloat(sneaker.price).toFixed(2)}
              </span>
              <span className="text-xs text-gray-500 line-through font-medium">Est. ${estResale}</span>
            </div>
          </div>

          {/* SOLD OUT RESTOCK DATE BANNER */}
          {isSoldOut && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 space-y-1.5 animate-in fade-in">
              <div className="flex items-center space-x-2 font-extrabold text-sm text-amber-400">
                <Clock className="w-4 h-4" />
                <span>Vault Stock Sold Out!</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                This exclusive sneaker has run out of stock. It is scheduled to automatically restock and re-open for sale on:
              </p>
              <div className="inline-block px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-white font-mono font-bold text-xs">
                📅 Scheduled Restock Date: {restockDateStr}
              </div>
            </div>
          )}

          <hr className="border-white/10" />

          {/* Size Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-white">Select Size (US Men's)</label>
              <span className="text-xs text-[#FF6B00] font-semibold cursor-pointer hover:underline">Sizing Guide</span>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {sneaker.sizes && sneaker.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  disabled={isSoldOut}
                  onClick={() => setSelectedSize(sz)}
                  className={`py-3 rounded-2xl text-sm font-bold transition-all duration-200 ${
                    String(selectedSize) === String(sz)
                      ? 'bg-[#FF6B00] text-black shadow-[0_0_20px_rgba(255,107,0,0.6)] scale-105'
                      : 'bg-white/5 text-gray-200 hover:bg-white/10 border border-white/10'
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  US {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Selector */}
          {!isSoldOut && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-white">Quantity</label>
              <div className="flex items-center space-x-4">
                <div className="flex items-center rounded-2xl bg-white/5 border border-white/10 p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-white text-sm">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(sneaker.stock, quantity + 1))}
                    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-xs text-gray-400">Total Price: <strong className="text-white">${itemTotal.toFixed(2)}</strong></span>
              </div>
            </div>
          )}

          {/* Alerts */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {addedSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2 animate-in fade-in">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>Added to shopping cart! <Link to="/cart" className="underline font-bold">View Cart</Link></span>
            </div>
          )}

          {/* ACTION BUTTONS: BUY NOW (ABOVE) & ADD TO CART (BELOW) */}
          <div className="space-y-3 pt-2">
            {/* 1. BUY NOW BUTTON (ABOVE ADD TO CART) */}
            <button
              onClick={handleBuyNow}
              disabled={isSoldOut || placingOrder}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black font-extrabold text-base shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:shadow-[0_0_35px_rgba(16,185,129,0.7)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 uppercase tracking-wider"
            >
              <Zap className="w-5 h-5 fill-black stroke-black" />
              <span>{isSoldOut ? `Sold Out — Restocking ${restockDateStr}` : 'Buy Now (Instant Checkout)'}</span>
            </button>

            {/* 2. ADD TO CART BUTTON (BELOW BUY NOW) */}
            <button
              onClick={handleAddToCart}
              disabled={isSoldOut || adding}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8800] text-black font-extrabold text-base shadow-[0_0_25px_rgba(255,107,0,0.5)] hover:shadow-[0_0_45px_rgba(255,107,0,0.85)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <ShoppingBag className="w-5 h-5 fill-black stroke-black" />
              <span>{adding ? 'Adding...' : !isSoldOut ? `Add to Cart (US ${selectedSize})` : `Out of Stock — Restocks ${restockDateStr}`}</span>
            </button>
          </div>

          {/* Product Description */}
          <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2">
            <h4 className="text-xs uppercase tracking-wider text-[#FF6B00] font-extrabold">Sneaker Overview</h4>
            <p className="text-xs text-gray-300 leading-relaxed">{sneaker.description}</p>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-3 pt-2 text-center text-[11px] text-gray-400">
            <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
              <ShieldCheck className="w-5 h-5 text-[#FF6B00] mx-auto" />
              <span className="font-bold text-white block">100% Authentic</span>
              <span className="text-[10px] text-gray-500">Verified by Experts</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
              <Truck className="w-5 h-5 text-[#FF6B00] mx-auto" />
              <span className="font-bold text-white block">Express Dispatch</span>
              <span className="text-[10px] text-gray-500">Insured Delivery</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
              <RefreshCw className="w-5 h-5 text-[#FF6B00] mx-auto" />
              <span className="font-bold text-white block">14-Day Guarantee</span>
              <span className="text-[10px] text-gray-500">Hassle-free Returns</span>
            </div>
          </div>

        </div>

      </div>

      {/* Instant Razorpay Direct Checkout Modal */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        totalAmount={itemTotal}
        onPaymentSuccess={handlePaymentSuccess}
      />

    </div>
  );
}
