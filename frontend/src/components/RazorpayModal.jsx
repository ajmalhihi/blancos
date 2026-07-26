import React, { useState, useEffect } from 'react';
import { CreditCard, Lock, CheckCircle2, X, Shield, Cpu, MapPin, Tag, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RazorpayModal({ isOpen, onClose, totalAmount, onPaymentSuccess }) {
  const { user } = useAuth();

  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8892');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('942');
  const [cardHolder, setCardHolder] = useState(user?.name || 'Alex Mercer');
  
  // Delivery Location Input State
  const [deliveryLocation, setDeliveryLocation] = useState(user?.location || '742 Evergreen Terrace, Sector 4, New York, NY 10001');

  // Promo Code State
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [promoError, setPromoError] = useState('');

  const [status, setStatus] = useState('idle'); // 'idle' | 'processing' | 'success'

  useEffect(() => {
    if (user?.location) {
      setDeliveryLocation(user.location);
    }
    if (user?.name) {
      setCardHolder(user.name);
    }
  }, [user]);

  if (!isOpen) return null;

  const basePrice = parseFloat(totalAmount || 0);
  const finalPrice = Math.max(0, basePrice - discountAmount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError('');
    const code = promoInput.trim().toUpperCase();
    
    // 1. Check expiration date (30-day promotion: Aug 24, 2026)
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

    if (code === 'BLANCOS10' || code === 'VAULT' || code === 'APP10') {
      const disc = basePrice * 0.10;
      setDiscountAmount(disc);
      setAppliedCode(code);
      setPromoInput('');
    } else {
      setPromoError('Invalid code. Try "BLANCOS10" for 10% off.');
    }
  };

  const handlePay = (e) => {
    e.preventDefault();
    if (!deliveryLocation.trim()) {
      alert('Please enter a delivery location/address.');
      return;
    }
    setStatus('processing');

    // Record one-time promo code usage for user
    if (appliedCode) {
      const userKey = user?.email || 'guest';
      localStorage.setItem(`blancos_used_promo_${userKey}_${appliedCode}`, 'true');
    }
    
    // Simulate Razorpay Gateway authorization
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onPaymentSuccess(deliveryLocation);
      }, 1800);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      
      {/* Modal Container styling matching Razorpay Dark Mode UI */}
      <div className="w-full max-w-md bg-[#0f141c] border border-gray-800 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(255,107,0,0.25)] relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        {status !== 'processing' && status !== 'success' && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-full bg-white/5 hover:bg-white/10 z-10"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Razorpay Top Header Banner */}
        <div className="bg-gradient-to-r from-[#0d182b] to-[#162947] p-5 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-extrabold text-white text-xs shadow-md">
              RZP
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-white font-bold text-base tracking-wide">Razorpay</span>
                <span className="bg-blue-500/20 text-blue-400 text-[10px] font-bold px-1.5 py-0.5 rounded border border-blue-500/30">
                  SECURE
                </span>
              </div>
              <p className="text-[11px] text-gray-400">BLANCOS Sneaker Vault Checkout</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold block">Total</span>
            <span className="text-xl font-extrabold text-[#FF6B00]">
              ${finalPrice.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6">

          {status === 'idle' && (
            <form onSubmit={handlePay} className="space-y-4">
              
              {/* Delivery Location Input Field */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-300 flex items-center justify-between">
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                    <span>Delivery Location / Address</span>
                  </span>
                  <span className="text-[10px] text-gray-400 font-normal">Editable</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  placeholder="Enter complete shipping address..."
                  className="w-full p-2.5 rounded-xl bg-white/5 border border-gray-700 text-xs text-white placeholder-gray-500 focus:border-[#FF6B00] outline-none resize-none"
                />
              </div>

              {/* Promo Code Coupon Option */}
              <div className="space-y-1.5 pt-1 border-t border-gray-800">
                <label className="text-xs font-bold text-gray-300 flex items-center space-x-1">
                  <Tag className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span>Promo Code Option</span>
                </label>

                {appliedCode ? (
                  <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center justify-between font-bold">
                    <span className="flex items-center space-x-1 text-[11px]">
                      <Check className="w-3.5 h-3.5" />
                      <span>Code '{appliedCode}' Applied (10% OFF)</span>
                    </span>
                    <button type="button" onClick={() => { setAppliedCode(''); setDiscountAmount(0); }} className="text-red-400 text-[10px] underline">
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Use code 'BLANCOS10'"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-white/5 border border-gray-700 text-xs text-white placeholder-gray-500 focus:border-[#FF6B00] outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-gray-700"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {promoError && <p className="text-red-400 text-[10px]">{promoError}</p>}
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
                <span className="font-semibold text-gray-300 flex items-center gap-1">
                  <CreditCard className="w-4 h-4 text-[#FF6B00]" /> Pay with Card
                </span>
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Shield className="w-3 h-3" /> 256-Bit Encrypted
                </span>
              </div>

              {/* Fake Interactive Card Display */}
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-gray-900 to-gray-800 border border-gray-700/60 text-white space-y-3 relative overflow-hidden shadow-inner">
                <div className="flex justify-between items-center">
                  <Cpu className="w-7 h-7 text-amber-400" />
                  <span className="text-xs font-bold tracking-widest text-gray-400">VISA / MASTERCARD</span>
                </div>
                <div>
                  <label className="text-[9px] uppercase tracking-widest text-gray-400 block">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                    className="w-full bg-transparent font-mono text-sm tracking-widest text-white border-b border-gray-600 focus:border-[#FF6B00] outline-none py-1"
                    placeholder="4532 0000 0000 0000"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[9px] uppercase tracking-widest text-gray-400 block">Valid Thru</label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      required
                      className="w-full bg-transparent font-mono text-xs text-white border-b border-gray-600 focus:border-[#FF6B00] outline-none py-0.5"
                      placeholder="MM/YY"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-widest text-gray-400 block">CVV</label>
                    <input
                      type="password"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      required
                      maxLength={4}
                      className="w-full bg-transparent font-mono text-xs text-white border-b border-gray-600 focus:border-[#FF6B00] outline-none py-0.5"
                      placeholder="•••"
                    />
                  </div>
                </div>
              </div>

              {/* Cardholder Name Input */}
              <div>
                <label className="text-xs text-gray-400 font-medium block mb-1">Cardholder Name</label>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-gray-700 text-sm text-white focus:border-[#FF6B00] outline-none"
                  placeholder="Full Name as on card"
                />
              </div>

              {/* Fake Gateway Note */}
              <div className="bg-blue-950/30 border border-blue-800/40 rounded-xl p-2 text-[11px] text-blue-300 flex items-center space-x-2">
                <Lock className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span>Test Mode active. Any 16-digit card input will be authorized.</span>
              </div>

              {/* Pay Now Button */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8800] text-black font-extrabold text-sm hover:shadow-[0_0_25px_rgba(255,107,0,0.6)] hover:scale-[1.01] transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <Lock className="w-4 h-4" />
                <span>PAY ${finalPrice.toFixed(2)}</span>
              </button>
            </form>
          )}

          {/* Processing State */}
          {status === 'processing' && (
            <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-gray-800 border-t-[#FF6B00] animate-spin" />
                <Lock className="w-6 h-6 text-[#FF6B00] absolute inset-0 m-auto" />
              </div>
              <div>
                <h4 className="text-white font-bold text-lg">Authorizing Payment...</h4>
                <p className="text-xs text-gray-400 mt-1">Connecting to Razorpay gateway servers</p>
              </div>
            </div>
          )}

          {/* Success State */}
          {status === 'success' && (
            <div className="py-10 flex flex-col items-center justify-center space-y-4 text-center animate-in zoom-in-95 duration-300">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.5)]">
                <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
              </div>
              <div>
                <h4 className="text-white font-extrabold text-2xl">Payment Successful!</h4>
                <p className="text-xs text-emerald-400 mt-1 font-semibold">Transaction ID: RZP_TXN_{Math.floor(100000 + Math.random() * 900000)}</p>
                <p className="text-xs text-gray-400 mt-2">Placing sneaker order to location: <strong className="text-white">{deliveryLocation}</strong></p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
