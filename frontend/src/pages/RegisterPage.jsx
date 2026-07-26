import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Flame, ArrowRight, AlertCircle, Eye, EyeOff, Check, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Password validation criteria checks
  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNum = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const isPasswordValid = hasMinLen && hasUpper && hasNum && hasSpecial;

  // Strength score
  const validCount = [hasMinLen, hasUpper, hasNum, hasSpecial].filter(Boolean).length;
  
  const getStrengthLabel = () => {
    if (!password) return { text: 'Empty', color: 'bg-gray-700', width: 'w-0' };
    if (validCount <= 1) return { text: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
    if (validCount <= 3) return { text: 'Medium', color: 'bg-amber-500', width: 'w-3/4' };
    return { text: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
  };

  const strength = getStrengthLabel();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isPasswordValid) {
      setErrorMsg('Please fulfill all password requirements before registering.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      await register(email, name, password);
      navigate('/');
    } catch (err) {
      if (err.response?.data?.email) {
        setErrorMsg('User with this email already exists.');
      } else {
        setErrorMsg(err.response?.data?.detail || 'Registration failed. Check inputs.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 space-y-6">
      
      <div className="text-center space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF6B00] to-[#FF9E43] flex items-center justify-center text-black shadow-[0_0_30px_rgba(255,107,0,0.5)] mx-auto">
          <Flame className="w-8 h-8 fill-black stroke-black" />
        </div>
        <h1 className="font-heading font-extrabold text-3xl text-white">Join BLANCOS</h1>
        <p className="text-xs text-gray-400">Create your account for exclusive sneaker drops & orders</p>
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
        
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="text-xs font-semibold text-gray-300 block mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Marcus Vance"
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-gray-500 focus:border-[#FF6B00] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-300 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="marcus@example.com"
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-gray-500 focus:border-[#FF6B00] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-300 block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-gray-500 focus:border-[#FF6B00] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-gray-400 hover:text-white"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password Strength Bar */}
            {password && (
              <div className="mt-2 space-y-1">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400 uppercase">Password Strength:</span>
                  <span className={validCount === 4 ? 'text-emerald-400' : validCount >= 2 ? 'text-amber-400' : 'text-red-400'}>
                    {strength.text}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className={`h-full ${strength.color} ${strength.width} transition-all duration-300`} />
                </div>
              </div>
            )}

            {/* Real-time Validation Checklist */}
            <div className="mt-3 p-3 rounded-xl bg-white/5 border border-white/5 space-y-1.5 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Requirements Checklist:</span>
              
              <div className={`flex items-center space-x-2 text-[11px] ${hasMinLen ? 'text-emerald-400 font-semibold' : 'text-gray-400'}`}>
                {hasMinLen ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-red-400" />}
                <span>At least 8 characters long</span>
              </div>

              <div className={`flex items-center space-x-2 text-[11px] ${hasUpper ? 'text-emerald-400 font-semibold' : 'text-gray-400'}`}>
                {hasUpper ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-red-400" />}
                <span>At least one uppercase letter (A-Z)</span>
              </div>

              <div className={`flex items-center space-x-2 text-[11px] ${hasNum ? 'text-emerald-400 font-semibold' : 'text-gray-400'}`}>
                {hasNum ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-red-400" />}
                <span>At least one number (0-9)</span>
              </div>

              <div className={`flex items-center space-x-2 text-[11px] ${hasSpecial ? 'text-emerald-400 font-semibold' : 'text-gray-400'}`}>
                {hasSpecial ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-red-400" />}
                <span>At least one special character (!@#$%^&*)</span>
              </div>
            </div>

          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !isPasswordValid}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8800] text-black font-extrabold text-sm shadow-[0_0_20px_rgba(255,107,0,0.5)] hover:shadow-[0_0_30px_rgba(255,107,0,0.8)] hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Creating Account...' : 'Register Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </form>

        <div className="text-center pt-2">
          <p className="text-xs text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-[#FF6B00] font-bold hover:underline">
              Sign In
            </Link>
          </p>
        </div>

      </div>

    </div>
  );
}
