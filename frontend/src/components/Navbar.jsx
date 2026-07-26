import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, User, LogOut, ShieldAlert, Package, Flame, Menu, X, ChevronDown, Search, Heart, ArrowRight, Headphones } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../api/axios';
import HelpModal from './HelpModal';

const NAV_CATEGORIES = [
  { label: 'New & Featured', brand: 'All' },
  { label: 'Jordan', brand: 'Jordan' },
  { label: 'Nike', brand: 'Nike' },
  { label: 'Adidas', brand: 'Adidas' },
  { label: 'New Balance', brand: 'New Balance' },
  { label: 'Puma', brand: 'Puma' },
  { label: 'Sale', brand: 'All' },
];

export default function Navbar({ onSelectCategory }) {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  // Help / Customer Support Personnel Modal State
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        const res = await api.get('/sneakers/', { params: { q: searchQuery } });
        setSearchResults(res.data.slice(0, 5));
      } catch (err) {
        console.error('Search query failed', err);
      } finally {
        setSearchLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectSearchSneaker = (id) => {
    setSearchFocused(false);
    setSearchQuery('');
    navigate(`/sneakers/${id}`);
  };

  const handleCategoryClick = (brand) => {
    if (onSelectCategory) {
      onSelectCategory(brand);
    }
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#0d0d0f]/95 backdrop-blur-md border-b border-white/10">
        
        {/* 1. Nike Style Top Utility Bar (Right-aligned Links) */}
        <div className="bg-[#08080a] border-b border-white/5 py-1.5 px-4 text-[11px] font-medium text-gray-400">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-[#FF6B00] inline-block animate-pulse" />
              <span className="text-gray-300 font-semibold">100% Authentic Sneaker Vault</span>
            </div>

            <div className="flex items-center space-x-4">
              {/* HELP BUTTON OPENS CUSTOMER SERVICE PERSONNEL MODAL */}
              <button
                onClick={() => setIsHelpOpen(true)}
                className="hover:text-white cursor-pointer transition-colors flex items-center space-x-1"
              >
                <Headphones className="w-3 h-3 text-[#FF6B00]" />
                <span>Help & Support</span>
              </button>
              
              <span className="text-gray-600">|</span>

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center space-x-1.5 text-gray-200 hover:text-[#FF6B00] transition-colors focus:outline-none"
                  >
                    <span className="font-bold text-white">{user.name}</span>
                    {user.role === 'ADMIN' && (
                      <span className="bg-[#FF6B00]/20 text-[#FF6B00] text-[9px] px-1.5 py-0.5 rounded font-extrabold uppercase">
                        Admin
                      </span>
                    )}
                    <ChevronDown className="w-3 h-3" />
                  </button>

                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-48 bg-[#141418] rounded-xl p-2 border border-white/15 shadow-2xl z-50 text-xs"
                      onMouseLeave={() => setUserDropdownOpen(false)}
                    >
                      <Link
                        to="/profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg"
                      >
                        Account Profile
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg"
                      >
                        Order History
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="block px-3 py-2 text-[#FF6B00] font-bold hover:bg-[#FF6B00]/10 rounded-lg"
                        >
                          Admin Portal
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full text-left px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg mt-1"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link to="/register" className="hover:text-white transition-colors">Sign Up</Link>
                  <span className="text-gray-600">|</span>
                  <Link to="/login" className="text-white font-bold hover:text-[#FF6B00] transition-colors">Log In</Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 2. Main Nike Style Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            
            {/* Left: Brand Swoosh / Logo */}
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF6B00] to-[#FF8800] flex items-center justify-center text-black shadow-[0_0_20px_rgba(255,107,0,0.5)] group-hover:scale-105 transition-transform duration-300">
                <Flame className="w-6 h-6 fill-black stroke-black" />
              </div>
              <span className="font-nike font-extrabold text-2xl tracking-tight text-white group-hover:text-[#FF6B00] transition-colors">
                BLANCOS<span className="text-[#FF6B00]">.</span>
              </span>
            </Link>

            {/* Center: Category Links */}
            <nav className="hidden md:flex items-center space-x-8">
              {NAV_CATEGORIES.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => handleCategoryClick(cat.brand)}
                  className="text-sm font-extrabold tracking-tight text-gray-200 hover:text-[#FF6B00] hover:border-b-2 hover:border-[#FF6B00] pb-1 transition-all"
                >
                  {cat.label}
                </button>
              ))}
            </nav>

            {/* Right: Search Pill & Shopping Bag */}
            <div className="flex items-center space-x-4">
              
              {/* Search Pill Input */}
              <div className="relative hidden sm:block">
                <div className="flex items-center bg-[#1a1a1f] hover:bg-[#22222a] border border-white/10 rounded-full px-3.5 py-2 w-44 lg:w-56 transition-all focus-within:w-64 focus-within:border-[#FF6B00]">
                  <Search className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    className="bg-transparent text-xs text-white placeholder-gray-400 focus:outline-none w-full font-medium"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-white text-xs">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Instant Search Popup Dropdown */}
                {searchFocused && (searchResults.length > 0 || searchLoading) && (
                  <div
                    className="absolute right-0 mt-2 w-80 bg-[#141418] border border-white/15 rounded-2xl p-3 shadow-2xl z-50"
                    onMouseLeave={() => setSearchFocused(false)}
                  >
                    <p className="text-[10px] font-bold text-[#FF6B00] uppercase tracking-wider mb-2">Search Results</p>
                    {searchLoading ? (
                      <div className="py-4 text-center text-xs text-gray-400">Searching...</div>
                    ) : (
                      <div className="space-y-2">
                        {searchResults.map((snk) => (
                          <div
                            key={snk.id}
                            onClick={() => handleSelectSearchSneaker(snk.id)}
                            className="p-2 rounded-xl hover:bg-white/10 flex items-center space-x-3 cursor-pointer transition-colors"
                          >
                            <img src={snk.image_url} alt={snk.name} className="w-10 h-10 object-cover rounded-lg bg-black/40" />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-bold text-white truncate">{snk.name}</h4>
                              <span className="text-[10px] text-gray-400">{snk.brand}</span>
                            </div>
                            <span className="text-xs font-bold text-[#FF6B00]">${parseFloat(snk.price).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Shopping Bag Icon */}
              <Link
                to="/cart"
                className="relative p-2.5 rounded-full hover:bg-white/10 text-gray-200 hover:text-[#FF6B00] transition-colors"
                title="Shopping Bag"
              >
                <ShoppingBag className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-[#FF6B00] text-black font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-pulse">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-full hover:bg-white/10 text-gray-200"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

            </div>
          </div>
        </div>

        {/* 3. Announcement Sub-bar */}
        <div className="bg-[#141418] border-t border-white/5 py-2 px-4 text-center text-xs font-semibold text-gray-300">
          <span>Enjoy 10% Off On The BLANCOS App. Use Code: <strong className="text-[#FF6B00]">BLANCOS10</strong></span>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#141418] border-b border-white/10 px-4 pt-3 pb-6 space-y-3">
            {NAV_CATEGORIES.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => {
                  handleCategoryClick(cat.brand);
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2 text-sm font-bold text-gray-200 hover:text-[#FF6B00]"
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

      </header>

      {/* CUSTOMER SERVICE PERSONNEL HELP MODAL */}
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </>
  );
}
