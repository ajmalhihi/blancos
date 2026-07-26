import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check, Clock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function SneakerCard({ sneaker }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [quickSizeOpen, setQuickSizeOpen] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const handleQuickAdd = async (sz) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    try {
      await addToCart(sneaker.id, sz, 1);
      setAddedSuccess(true);
      setQuickSizeOpen(false);
      setTimeout(() => setAddedSuccess(false), 2500);
    } catch (e) {
      console.error('Quick add failed', e);
    }
  };

  const isSoldOut = sneaker.stock <= 0 || !sneaker.is_available;

  // Format restock date
  const getRestockDateDisplay = () => {
    if (sneaker.restock_date) {
      const dt = new Date(sneaker.restock_date);
      return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    }
    // Default restock in 3 days if missing
    const dt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const restockDateStr = getRestockDateDisplay();

  return (
    <div className="group nike-card rounded-2xl overflow-hidden p-4 flex flex-col justify-between relative transition-all duration-300">
      
      {/* Top Sneaker Image Presentation Container (Nike SNKRS Style) */}
      <Link to={`/sneakers/${sneaker.id}`} className="block relative overflow-hidden rounded-xl bg-[#1c1c22] p-4 flex items-center justify-center">
        
        {/* Brand Pill */}
        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-black/60 text-[#FF6B00] border border-white/10 backdrop-blur-md">
          {sneaker.brand}
        </span>

        {/* Stock / Sold Out Badge */}
        <span className={`absolute top-3 right-3 z-10 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 ${
          !isSoldOut
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
        }`}>
          {!isSoldOut ? (
            <span>{sneaker.stock} Available</span>
          ) : (
            <span className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>Back {restockDateStr}</span>
            </span>
          )}
        </span>

        <img
          src={sneaker.image_url}
          alt={sneaker.name}
          className={`w-full h-48 sm:h-52 object-contain group-hover:scale-105 transition-transform duration-500 ease-out filter drop-shadow-[0_15px_15px_rgba(0,0,0,0.8)] ${
            isSoldOut ? 'grayscale-[50%] opacity-80' : ''
          }`}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80';
          }}
        />
      </Link>

      {/* Nike Product Info (Below Image) */}
      <div className="mt-3 space-y-1">
        <span className="text-[11px] font-medium text-gray-400 block">
          Men's Exclusive Shoes
        </span>
        
        <Link to={`/sneakers/${sneaker.id}`}>
          <h3 className="text-white font-bold text-base leading-snug group-hover:text-[#FF6B00] transition-colors line-clamp-1">
            {sneaker.name}
          </h3>
        </Link>

        {isSoldOut && (
          <div className="text-[10px] text-amber-400 font-bold flex items-center space-x-1 pt-0.5">
            <Clock className="w-3 h-3" />
            <span>Restocking on {restockDateStr}</span>
          </div>
        )}
      </div>

      {/* Available Sizes Row */}
      <div className="mt-2 flex items-center space-x-1 overflow-x-auto no-scrollbar py-1 text-[11px] text-gray-400">
        <span className="text-gray-500 font-semibold mr-1">Sizes:</span>
        {sneaker.sizes && Array.isArray(sneaker.sizes) && sneaker.sizes.slice(0, 5).map((sz, idx) => (
          <span key={idx} className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-gray-300 font-mono">
            {sz}
          </span>
        ))}
      </div>

      {/* Footer Price & Nike Style Add Button */}
      <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">MRP</span>
          <span className="text-lg font-extrabold text-white">
            ${parseFloat(sneaker.price).toFixed(2)}
          </span>
        </div>

        <div className="relative">
          {isSoldOut ? (
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-bold">
              Sold Out
            </span>
          ) : addedSuccess ? (
            <span className="px-3 py-2 rounded-xl bg-emerald-500 text-black font-extrabold text-xs flex items-center space-x-1">
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Added</span>
            </span>
          ) : (
            <button
              onClick={() => setQuickSizeOpen(!quickSizeOpen)}
              className="px-3.5 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-black font-extrabold text-xs shadow-md transition-all duration-200 flex items-center space-x-1"
              title="Add to Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add</span>
            </button>
          )}

          {/* Quick Size Select Popover */}
          {!isSoldOut && quickSizeOpen && (
            <div
              className="absolute right-0 bottom-12 w-44 bg-[#18181d] border border-white/20 rounded-xl p-2.5 shadow-2xl z-30"
              onMouseLeave={() => setQuickSizeOpen(false)}
            >
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1.5">Select US Size:</p>
              <div className="grid grid-cols-3 gap-1.5 max-h-32 overflow-y-auto no-scrollbar">
                {sneaker.sizes && sneaker.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => handleQuickAdd(sz)}
                    className="py-1 rounded bg-white/10 hover:bg-[#FF6B00] text-white hover:text-black font-bold text-xs transition-colors font-mono"
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
