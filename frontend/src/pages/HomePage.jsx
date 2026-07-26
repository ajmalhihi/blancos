import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, Flame, Sparkles, RefreshCw, Layers, ArrowUpDown, Filter, ChevronDown, Check, Copy, Clock, Tag } from 'lucide-react';
import api from '../api/axios';
import SneakerCard from '../components/SneakerCard';

const BRANDS = ['All', 'Nike', 'Adidas', 'Jordan', 'Puma', 'New Balance', 'Converse', 'Vans', 'Reebok'];
const SIZES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12];

export default function HomePage({ selectedBrandFromNav }) {
  const [sneakers, setSneakers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedSize, setSelectedSize] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(400);
  const [sortBy, setSortBy] = useState('featured');
  const [showFilters, setShowFilters] = useState(true);

  // Promo Banner Copy State & Live 30-Day Countdown
  const [copiedCode, setCopiedCode] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 30, hours: 0, minutes: 0, seconds: 0 });

  // Expiration Target: 30 days from launch (August 24, 2026)
  const expirationTarget = new Date('2026-08-24T23:59:59Z').getTime();

  useEffect(() => {
    const updateCountdown = () => {
      const diff = expirationTarget - Date.now();
      if (diff <= 0) {
        setTimeLeft(null);
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [expirationTarget]);

  // Sync category selected from Navbar
  useEffect(() => {
    if (selectedBrandFromNav) {
      setSelectedBrand(selectedBrandFromNav);
    }
  }, [selectedBrandFromNav]);

  const fetchSneakers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedBrand !== 'All') params.brand = selectedBrand;
      if (selectedSize) params.size = selectedSize;
      if (searchQuery) params.q = searchQuery;
      if (maxPrice < 400) params.max_price = maxPrice;

      const res = await api.get('/sneakers/', { params });
      let data = res.data;

      if (sortBy === 'price_low') {
        data.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
      } else if (sortBy === 'price_high') {
        data.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
      }

      setSneakers(data);
    } catch (err) {
      console.error('Failed to load sneakers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSneakers();
  }, [selectedBrand, selectedSize, maxPrice, sortBy]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText('BLANCOS10');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleResetFilters = () => {
    setSelectedBrand('All');
    setSelectedSize('');
    setSearchQuery('');
    setMaxPrice(400);
    setSortBy('featured');
  };

  return (
    <div className="space-y-12 pb-20">
      
      {/* 1. Nike Style Full-Bleed Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-[#16161c] border border-white/10 p-8 sm:p-14 lg:p-16">
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10" />
        
        {/* Background Sneaker Photography */}
        <img
          src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1600&q=80"
          alt="Nike Store Hero"
          className="absolute inset-0 w-full h-full object-cover object-center filter opacity-40"
        />

        <div className="relative z-20 max-w-2xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-[#FF6B00]/20 border border-[#FF6B00]/40 text-[#FF6B00] text-xs font-extrabold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>BLANCOS Exclusive Vault</span>
          </div>

          <h1 className="font-nike text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-none uppercase">
            DON'T WASTE <br />
            <span className="text-[#FF6B00]">YOUR ENERGY.</span>
          </h1>

          <p className="text-gray-300 text-sm sm:text-base font-medium leading-relaxed max-w-lg">
            Engineered for high performance and iconic streetwear culture. Discover 100% verified authentic deadstock releases.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#catalog"
              className="px-8 py-3.5 rounded-full bg-white text-black font-extrabold text-xs uppercase tracking-wider hover:bg-[#FF6B00] hover:text-black transition-all shadow-lg"
            >
              Shop Collection
            </a>
            <a
              href="#catalog"
              onClick={() => setSelectedBrand('Jordan')}
              className="px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-extrabold text-xs uppercase tracking-wider border border-white/20 transition-all"
            >
              Explore Jordan
            </a>
          </div>
        </div>
      </section>

      {/* 2. ADVERTISED LIMITED-TIME PROMO BANNER WIDGET WITH COUNTDOWN */}
      {timeLeft && (
        <section className="glass-card rounded-3xl p-6 sm:p-8 border border-[#FF6B00]/40 relative overflow-hidden bg-gradient-to-r from-[#FF6B00]/15 via-black to-black shadow-[0_0_40px_rgba(255,107,0,0.15)]">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#FF6B00]/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 rounded-full bg-[#FF6B00] text-black text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-1 shadow-md">
                  <Tag className="w-3 h-3 fill-black stroke-black" />
                  <span>Limited Time Vault Offer</span>
                </span>
                <span className="text-emerald-400 text-xs font-bold flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Expires in 30 Days</span>
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
                Get <span className="orange-gradient-text">10% OFF</span> On Your Next Kick Order
              </h2>

              <p className="text-xs text-gray-300 max-w-xl">
                Use promo code <strong className="text-white font-mono">BLANCOS10</strong> at checkout to redeem 10% instant discount. Valid for 1-time use per customer account for 30 days.
              </p>
            </div>

            {/* Promo Code Box + Live Countdown Widget */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
              
              {/* Copy Code Box */}
              <div className="flex items-center space-x-2 bg-black/60 px-4 py-3 rounded-xl border border-[#FF6B00]/40">
                <span className="font-mono text-lg font-extrabold text-[#FF6B00] tracking-wider">
                  BLANCOS10
                </span>
                <button
                  onClick={handleCopyCode}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                  title="Copy Promo Code"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {/* Countdown Display */}
              <div className="text-center sm:text-left text-xs">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Offer Expiry Countdown:</span>
                <div className="flex items-center space-x-2 font-mono font-bold text-white mt-1 text-sm">
                  <span className="bg-white/10 px-2 py-1 rounded">{timeLeft.days}d</span>
                  <span>:</span>
                  <span className="bg-white/10 px-2 py-1 rounded">{String(timeLeft.hours).padStart(2, '0')}h</span>
                  <span>:</span>
                  <span className="bg-white/10 px-2 py-1 rounded">{String(timeLeft.minutes).padStart(2, '0')}m</span>
                  <span>:</span>
                  <span className="bg-white/10 px-2 py-1 rounded text-[#FF6B00]">{String(timeLeft.seconds).padStart(2, '0')}s</span>
                </div>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* 3. Nike Style Category Tabs Row */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-nike font-extrabold text-xl tracking-tight uppercase flex items-center space-x-2">
            <Flame className="w-5 h-5 text-[#FF6B00]" />
            <span>Shop By Brand</span>
          </h3>
          <span className="text-xs text-gray-400 font-medium">Select brand to filter</span>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-1">
          {BRANDS.map((b) => (
            <button
              key={b}
              onClick={() => setSelectedBrand(b)}
              className={`px-5 py-2.5 rounded-full text-xs font-extrabold tracking-wider whitespace-nowrap transition-all duration-200 ${
                selectedBrand === b
                  ? 'bg-[#FF6B00] text-black shadow-md scale-105'
                  : 'bg-[#18181d] text-gray-300 hover:text-white hover:bg-white/10 border border-white/10'
              }`}
            >
              {b.toUpperCase()}
            </button>
          ))}
        </div>
      </section>

      {/* 4. Nike Style Product Catalog Header & Filter Control Bar */}
      <section id="catalog" className="space-y-6">
        
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/10 pb-4 gap-4">
          <div>
            <h2 className="text-2xl font-nike font-extrabold text-white tracking-tight uppercase">
              {selectedBrand === 'All' ? 'New & Featured Sneakers' : `${selectedBrand} Sneakers`}
            </h2>
            <span className="text-xs text-gray-400 font-medium">
              Showing {sneakers.length} Verified Items
            </span>
          </div>

          <div className="flex items-center space-x-4 self-end sm:self-auto">
            {/* Filter Toggle Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-4 py-2 rounded-full bg-[#18181d] hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-200 transition-colors"
            >
              <Filter className="w-4 h-4 text-[#FF6B00]" />
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-gray-400">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-full bg-[#18181d] border border-white/10 text-xs font-bold text-white focus:outline-none focus:border-[#FF6B00]"
              >
                <option value="featured" className="bg-[#141418] text-white">Featured</option>
                <option value="price_low" className="bg-[#141418] text-white">Price: Low-High</option>
                <option value="price_high" className="bg-[#141418] text-white">Price: High-Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Catalog Main Layout (Sidebar + Product Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Filter Sidebar (Nike Style Accordion) */}
          {showFilters && (
            <div className="lg:col-span-3 space-y-6 bg-[#141418] p-5 rounded-2xl border border-white/10 h-fit">
              
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-white">Filters</span>
                {(selectedBrand !== 'All' || selectedSize || maxPrice < 400) && (
                  <button onClick={handleResetFilters} className="text-[11px] text-[#FF6B00] hover:underline font-bold">
                    Clear All
                  </button>
                )}
              </div>

              {/* Brand Filter */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-gray-300 block">Brand</span>
                <div className="space-y-1 max-h-48 overflow-y-auto no-scrollbar">
                  {BRANDS.map((b) => (
                    <label key={b} className="flex items-center space-x-2 text-xs text-gray-300 hover:text-white cursor-pointer py-1">
                      <input
                        type="radio"
                        name="brandFilter"
                        checked={selectedBrand === b}
                        onChange={() => setSelectedBrand(b)}
                        className="accent-[#FF6B00]"
                      />
                      <span>{b}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="space-y-2 pt-3 border-t border-white/10">
                <div className="flex justify-between text-xs font-bold text-gray-300">
                  <span>Max Price</span>
                  <span className="text-[#FF6B00]">${maxPrice}</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="400"
                  step="10"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#FF6B00] cursor-pointer"
                />
              </div>

              {/* Size Grid Filter */}
              <div className="space-y-2 pt-3 border-t border-white/10">
                <span className="text-xs font-bold text-gray-300 block">US Men's Size</span>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    onClick={() => setSelectedSize('')}
                    className={`py-1.5 rounded-lg text-xs font-bold ${
                      selectedSize === '' ? 'bg-[#FF6B00] text-black' : 'bg-white/5 text-gray-400'
                    }`}
                  >
                    All
                  </button>
                  {SIZES.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(selectedSize === String(sz) ? '' : String(sz))}
                      className={`py-1.5 rounded-lg text-xs font-bold font-mono transition-colors ${
                        selectedSize === String(sz) ? 'bg-[#FF6B00] text-black font-extrabold' : 'bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* Sneaker Grid */}
          <div className={showFilters ? 'lg:col-span-9' : 'lg:col-span-12'}>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-[#141418] rounded-2xl p-4 h-80 animate-pulse space-y-4 border border-white/10">
                    <div className="w-full h-44 bg-white/5 rounded-xl" />
                    <div className="h-4 bg-white/10 rounded w-3/4" />
                    <div className="h-3 bg-white/5 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : sneakers.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sneakers.map((sneaker) => (
                  <SneakerCard key={sneaker.id} sneaker={sneaker} />
                ))}
              </div>
            ) : (
              <div className="bg-[#141418] rounded-2xl p-12 text-center space-y-4 border border-white/10">
                <SlidersHorizontal className="w-12 h-12 text-gray-500 mx-auto stroke-1" />
                <h3 className="text-white font-bold text-xl">No Sneakers Match Your Filters</h3>
                <p className="text-gray-400 text-xs max-w-md mx-auto">
                  Try clearing your brand or size selection to view the full collection.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-full bg-[#FF6B00] text-black font-bold text-xs"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>

        </div>

      </section>

    </div>
  );
}
