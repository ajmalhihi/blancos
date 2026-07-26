import React, { useState } from 'react';
import { Flame, ShieldCheck, Truck, RefreshCw, Lock, Send, Check } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="mt-28 border-t border-white/[0.08] bg-[#050507] text-neutral-400">
      
      {/* VIP Deadstock Newsletter Card */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14">
        <div className="surface-card rounded-3xl p-8 sm:p-10 border border-white/15 bg-gradient-to-r from-[#0d0d10] via-[#161210] to-[#0d0d10] relative overflow-hidden shadow-[0_0_50px_rgba(255,85,0,0.15)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left max-w-lg">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#FF5500]/20 text-[#FF5500] text-[10px] font-extrabold uppercase tracking-widest border border-[#FF5500]/40">
              <Flame className="w-3.5 h-3.5 fill-[#FF5500]" />
              <span>Vault Alerts</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
              Get Early Access To <span className="accent-gradient-text">Rare Sneaker Drops</span>
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Join 40,000+ sneakerheads receiving early password drop codes for Jordan, Yeezy & Nike releases.
            </p>
          </div>

          <div className="w-full md:w-auto">
            {subscribed ? (
              <div className="px-6 py-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold text-xs flex items-center space-x-2">
                <Check className="w-4 h-4 stroke-[3]" />
                <span>VIP Access Granted! Check your inbox shortly.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 w-full max-w-md">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address..."
                  className="px-4 py-3.5 rounded-2xl bg-white/5 border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF5500] min-w-[250px]"
                />
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-2xl bg-[#FF5500] hover:bg-[#e04b00] text-black font-extrabold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,85,0,0.4)] transition-all flex items-center justify-center space-x-2"
                >
                  <span>Subscribe</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-white/5 mt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center space-y-2 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <ShieldCheck className="w-7 h-7 text-[#FF5500]" />
            <h4 className="text-white font-bold text-xs">100% Authentic Kicks</h4>
            <p className="text-[11px] text-neutral-500">Verified by sneaker experts</p>
          </div>

          <div className="flex flex-col items-center space-y-2 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <Truck className="w-7 h-7 text-[#FF5500]" />
            <h4 className="text-white font-bold text-xs">Express Dispatch</h4>
            <p className="text-[11px] text-neutral-500">Free global shipping on $150+</p>
          </div>

          <div className="flex flex-col items-center space-y-2 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <RefreshCw className="w-7 h-7 text-[#FF5500]" />
            <h4 className="text-white font-bold text-xs">14-Day Returns</h4>
            <p className="text-[11px] text-neutral-500">Money-back guarantee</p>
          </div>

          <div className="flex flex-col items-center space-y-2 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <Lock className="w-7 h-7 text-[#FF5500]" />
            <h4 className="text-white font-bold text-xs">Encrypted Gateway</h4>
            <p className="text-[11px] text-neutral-500">Razorpay 256-Bit SSL Security</p>
          </div>
        </div>
      </div>

      {/* Links & Footer Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FF5500] flex items-center justify-center text-black">
                <Flame className="w-5 h-5 fill-black stroke-black" />
              </div>
              <span className="font-heading font-extrabold text-2xl text-white tracking-tight">
                BLANCOS<span className="text-[#FF5500]">.</span>
              </span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Curated deadstock sneaker marketplace. Verified grail drops from Nike, Jordan, Adidas, Yeezy, New Balance and more.
            </p>
          </div>

          <div>
            <h5 className="text-white font-bold text-xs tracking-wider uppercase mb-4 text-[#FF5500]">Official Brands</h5>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>Air Jordan</li>
              <li>Nike Sportswear</li>
              <li>Adidas & Yeezy</li>
              <li>New Balance</li>
              <li>Puma, Vans, Converse, Reebok</li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-bold text-xs tracking-wider uppercase mb-4 text-[#FF5500]">Navigation</h5>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>Vault Catalog</li>
              <li>My Orders</li>
              <li>Account Settings</li>
              <li>Admin Portal</li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-bold text-xs tracking-wider uppercase mb-4 text-[#FF5500]">Vault HQ</h5>
            <p className="text-xs text-neutral-400 leading-relaxed mb-3">
              100 Sneaker Vault Way, District 9<br />
              New York, NY 10001<br />
              support@blancos.com
            </p>
            <span className="inline-block px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-[#FF5500] font-bold">
              Exclusive Footwear Only
            </span>
          </div>

        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} BLANCOS Sneaker Vault Inc. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Designed for Sneakerheads.</p>
        </div>
      </div>

    </footer>
  );
}
