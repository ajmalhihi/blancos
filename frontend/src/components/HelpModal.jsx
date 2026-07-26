import React, { useState } from 'react';
import { X, Headphones, Phone, Mail, MessageSquare, Check, AlertCircle, Clock, ShieldCheck } from 'lucide-react';

export default function HelpModal({ isOpen, onClose }) {
  const [category, setCategory] = useState('Order Tracking');
  const [userEmail, setUserEmail] = useState('');
  const [orderId, setOrderId] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  if (!isOpen) return null;

  const handleSubmitIssue = (e) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      setSubmittedTicket(`TK-${Math.floor(100000 + Math.random() * 900000)}`);
      setSubmitting(false);
    }, 1200);
  };

  const handleResetForm = () => {
    setSubmittedTicket(null);
    setIssueDescription('');
    setOrderId('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      
      <div className="w-full max-w-xl bg-[#121216] border border-white/15 rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-full bg-white/5 hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 border-b border-white/10 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-[#FF6B00]/20 border border-[#FF6B00]/40 text-[#FF6B00] flex items-center justify-center font-bold">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-heading font-extrabold text-white">Customer Service & Help Desk</h3>
            <p className="text-xs text-gray-400">Connect with a BLANCOS customer support specialist 24/7</p>
          </div>
        </div>

        {/* Direct Contact Personnel Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
            <div className="flex items-center space-x-2 text-[#FF6B00] font-bold">
              <Phone className="w-4 h-4" />
              <span>Customer Support Line</span>
            </div>
            <p className="font-mono text-white text-sm font-bold">+1 (800) 555-BLNC</p>
            <span className="text-[10px] text-gray-400">Toll-free 24/7 Live Assistance</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
            <div className="flex items-center space-x-2 text-[#FF6B00] font-bold">
              <Mail className="w-4 h-4" />
              <span>Email Personnel Desk</span>
            </div>
            <p className="font-mono text-white text-sm font-bold">support@blancos.com</p>
            <span className="text-[10px] text-gray-400">Response time within 15 mins</span>
          </div>
        </div>

        {/* Issue Submission Form / Success View */}
        {submittedTicket ? (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 text-center space-y-3 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <Check className="w-7 h-7 stroke-[3]" />
            </div>
            <h4 className="text-white font-extrabold text-lg">Support Ticket Created!</h4>
            <p className="text-xs text-emerald-300">
              Ticket Number: <strong className="font-mono text-white">{submittedTicket}</strong>
            </p>
            <p className="text-xs text-gray-300">
              Our customer service personnel has received your issue request regarding <strong>{category}</strong> and will contact you via email shortly.
            </p>
            <button
              onClick={handleResetForm}
              className="mt-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs"
            >
              Submit Another Inquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitIssue} className="space-y-4 text-xs">
            <div className="flex items-center space-x-2 text-white font-bold">
              <MessageSquare className="w-4 h-4 text-[#FF6B00]" />
              <span>Report an Issue or Inquiry</span>
            </div>

            <div>
              <label className="text-gray-300 font-semibold block mb-1">Issue Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 rounded-xl bg-white/10 border border-white/10 text-white focus:outline-none focus:border-[#FF6B00]"
              >
                <option value="Order Tracking" className="bg-[#121216] text-white">Order Status & Delivery Tracking</option>
                <option value="Size & Fit Guidance" className="bg-[#121216] text-white">Size & Fit Guidance</option>
                <option value="Return or Exchange" className="bg-[#121216] text-white">Returns & Refund Request</option>
                <option value="Payment Issue" className="bg-[#121216] text-white">Payment or Razorpay Authorization</option>
                <option value="General Query" className="bg-[#121216] text-white">Other Support Request</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-gray-300 font-semibold block mb-1">Your Email</label>
                <input
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <div>
                <label className="text-gray-300 font-semibold block mb-1">Order ID (Optional)</label>
                <input
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="e.g. #14"
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#FF6B00]"
                />
              </div>
            </div>

            <div>
              <label className="text-gray-300 font-semibold block mb-1">Describe Your Issue</label>
              <textarea
                rows={4}
                required
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                placeholder="Explain what issue you are experiencing or what help you need from our support personnel..."
                className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#FF6B00] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8800] text-black font-extrabold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,107,0,0.4)] hover:scale-[1.01] transition-all"
            >
              {submitting ? 'Submitting Issue Ticket...' : 'Submit Issue to Personnel'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
