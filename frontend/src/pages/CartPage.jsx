import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, MapPin, ShieldCheck, CreditCard, AlertCircle, Tag, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import RazorpayModal from '../components/RazorpayModal';
import api from '../api/axios';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, clearCartState } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState(user?.location || '742 Evergreen Terrace, Sector 4, New York, NY 10001');
  const [addressError, setAddressError] = useState('');
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Promo Code State
  const [promoInput, setPromoInput] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCode, setAppliedCode] = useState('');
  const [promoError, setPromoError] = useState('');

  const subtotal = cart.items ? cart.items.reduce((sum, item) => sum + item.sneaker.price * item.quantity, 0) : 0;
  const shippingFee = subtotal > 150 ? 0.00 : 15.00;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError('');
    const code = promoInput.trim().toUpperCase();

    // 1. Check expiration date (30-day promo: Aug 24, 2026)
    const expirationTime = new Date('2026-08-24T23:59:59Z').getTime();
    if (Date.now() > expirationTime) {
      setPromoError(`Promo code '${code}' has expired.`);
      return;
    }

    // 2. Check 1-time usage per user account
    const userKey = user?.email || 'guest';
    const alreadyUsed = localStorage.getItem(`blancos_used_promo_${userKey}_${code}`);
    if (alreadyUsed) {
      setPromoError(`You have already redeemed promo code '${code}' on your account.`);
      return;
    }

    if (code === 'BLANCOS10' || code === 'VAULT') {
      const disc = subtotal * 0.10;
      setDiscountAmount(disc);
      setAppliedCode(code);
      setPromoInput('');
    } else {
      setPromoError('Invalid coupon code. Try "BLANCOS10" for 10% off.');
    }
  };

  const handleCheckoutClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!address.trim()) {
      setAddressError('Please enter a valid shipping address.');
      return;
    }
    setAddressError('');
    setIsRazorpayOpen(true);
  };

  const handlePaymentSuccess = async (deliveryLocation) => {
    setIsRazorpayOpen(false);
    setPlacingOrder(true);
    try {
      const finalAddress = deliveryLocation || address;
      await api.post('/orders/create/', { address: finalAddress });
      clearCartState();
      navigate('/orders');
    } catch (err) {
      console.error('Order creation failed:', err);
      alert(err.response?.data?.detail || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-xl mx-auto my-16 glass-card rounded-3xl p-10 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-[#FF6B00]/10 border border-[#FF6B00]/30 text-[#FF6B00] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Your Cart is Empty</h2>
          <p className="text-gray-400 text-xs mt-1">You haven't added any exclusive sneakers to your cart yet.</p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-2xl bg-[#FF6B00] text-black font-extrabold text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(255,107,0,0.5)] hover:scale-105 transition-all"
        >
          <span>Explore Sneaker Vault</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white">Shopping Cart</h1>
          <p className="text-xs text-gray-400">Review selected kicks and enter shipping destination</p>
        </div>
        <span className="px-3.5 py-1 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/30 font-extrabold text-xs">
          {cart.items.length} Unique Items
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="glass-card rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border border-white/10 hover:border-white/20 transition-all"
            >
              {/* Thumbnail & Title */}
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                <div className="w-24 h-24 rounded-2xl bg-black/40 p-2 overflow-hidden flex-shrink-0 flex items-center justify-center border border-white/5">
                  <img
                    src={item.sneaker.image_url}
                    alt={item.sneaker.name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-extrabold text-[#FF6B00] bg-[#FF6B00]/15 px-2.5 py-0.5 rounded-full border border-[#FF6B00]/30">
                    {item.sneaker.brand}
                  </span>
                  <h3 className="text-white font-bold text-base leading-snug line-clamp-1">
                    {item.sneaker.name}
                  </h3>
                  <div className="flex items-center space-x-3 text-xs text-gray-400">
                    <span>Size: <strong className="text-white font-bold">US {item.size}</strong></span>
                    <span>•</span>
                    <span>Unit: <strong className="text-[#FF6B00]">${parseFloat(item.sneaker.price).toFixed(2)}</strong></span>
                  </div>
                </div>
              </div>

              {/* Quantity Controls & Actions */}
              <div className="flex items-center justify-between sm:justify-end space-x-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                <div className="flex items-center rounded-xl bg-white/5 border border-white/10 p-1">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-bold text-white text-xs">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <span className="text-base font-extrabold text-white block">
                    ${(item.sneaker.price * item.quantity).toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-2.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                  title="Remove Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Address & Summary Box */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-6">
            
            <h3 className="text-white font-bold text-lg border-b border-white/10 pb-3">
              Order Summary
            </h3>

            {/* Address Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-300 flex items-center space-x-1">
                <MapPin className="w-4 h-4 text-[#FF6B00]" />
                <span>Shipping Address</span>
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter complete delivery address..."
                className="w-full p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6B00] transition-colors resize-none"
              />
              {addressError && (
                <p className="text-red-400 text-[11px] flex items-center space-x-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>{addressError}</span>
                </p>
              )}
            </div>

            {/* Promo Code Input */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="text-xs font-bold text-gray-300 flex items-center space-x-1">
                <Tag className="w-4 h-4 text-[#FF6B00]" />
                <span>Promo Code</span>
              </label>

              {appliedCode ? (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center justify-between font-bold">
                  <span className="flex items-center space-x-1">
                    <Check className="w-4 h-4" />
                    <span>Coupon '{appliedCode}' Applied (10% OFF)</span>
                  </span>
                  <button onClick={() => { setAppliedCode(''); setDiscountAmount(0); }} className="text-red-400 text-[10px] underline">Remove</button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter code 'BLANCOS10'"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6B00]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/10 transition-colors"
                  >
                    Apply
                  </button>
                </form>
              )}
              {promoError && <p className="text-red-400 text-[10px]">{promoError}</p>}
            </div>

            {/* Cost Calculation Breakdown */}
            <div className="space-y-2.5 text-xs text-gray-300 pt-3 border-t border-white/10">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-white">${subtotal.toFixed(2)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Discount (10% OFF)</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Express Shipping</span>
                <span className="font-semibold text-white">
                  {shippingFee === 0 ? <strong className="text-emerald-400">FREE</strong> : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between text-base font-extrabold text-white pt-3 border-t border-white/10">
                <span>Total Amount</span>
                <span className="text-[#FF6B00] orange-glow-text text-lg">${totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Razorpay Checkout Launch Button */}
            <button
              onClick={handleCheckoutClick}
              disabled={placingOrder}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8800] text-black font-extrabold text-sm shadow-[0_0_25px_rgba(255,107,0,0.5)] hover:shadow-[0_0_40px_rgba(255,107,0,0.85)] hover:scale-[1.02] transition-all flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>{placingOrder ? 'Processing...' : 'Pay with Razorpay'}</span>
            </button>

            <div className="flex items-center justify-center space-x-2 text-[11px] text-gray-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Encrypted Razorpay Checkout Gateway</span>
            </div>

          </div>
        </div>

      </div>

      {/* Razorpay Modal */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        totalAmount={totalAmount}
        onPaymentSuccess={handlePaymentSuccess}
      />

    </div>
  );
}
