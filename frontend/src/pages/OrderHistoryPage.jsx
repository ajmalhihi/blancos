import React, { useState, useEffect } from 'react';
import { Package, Clock, MapPin, CheckCircle, Truck, AlertTriangle, Calendar, ShieldCheck, ChevronRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const STATUS_CONFIG = {
  PENDING: { color: 'bg-amber-500/10 text-amber-400 border-amber-500/30', icon: Clock },
  CONFIRMED: { color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', icon: CheckCircle },
  SHIPPED: { color: 'bg-blue-500/10 text-blue-400 border-blue-500/30', icon: Truck },
  DELIVERED: { color: 'bg-purple-500/10 text-purple-400 border-purple-500/30', icon: CheckCircle },
  CANCELLED: { color: 'bg-red-500/10 text-red-400 border-red-500/30', icon: AlertTriangle },
};

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await api.get('/orders/');
        setOrders(res.data);
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-16 px-4 flex justify-center items-center min-h-[50vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-gray-800 border-t-[#FF6B00] rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading your order tracking history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      
      {/* Header */}
      <div className="border-b border-white/10 pb-4">
        <h1 className="text-3xl font-heading font-extrabold text-white">My Orders & Tracking</h1>
        <p className="text-xs text-gray-400">Track delivery progress and estimated delivery dates for your orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto">
          <Package className="w-12 h-12 text-gray-500 mx-auto stroke-1" />
          <h3 className="text-white font-bold text-lg">No Orders Placed Yet</h3>
          <p className="text-gray-400 text-xs">When you acquire sneakers from the BLANCOS vault, your orders will appear here.</p>
          <Link
            to="/"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#FF6B00] text-black font-bold text-xs uppercase tracking-wider"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING;
            const StatusIcon = statusConfig.icon;

            const createdDate = new Date(order.created_at);
            const estDeliveryDate = new Date(createdDate.getTime() + 4 * 24 * 60 * 60 * 1000);

            // Step Progress Index (0: Confirmed, 1: Shipped, 2: Out for Delivery, 3: Delivered)
            let stepIndex = 0;
            if (order.status === 'SHIPPED') stepIndex = 1;
            else if (order.status === 'DELIVERED') stepIndex = 3;

            return (
              <div
                key={order.id}
                className="glass-card rounded-3xl p-6 border border-white/10 space-y-6 hover:border-white/20 transition-all"
              >
                {/* Order Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                      <span className="font-extrabold text-white text-lg">
                        Order #{order.id}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center space-x-1.5 ${statusConfig.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        <span>{order.status}</span>
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">
                      Placed on {createdDate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  {/* Estimated Delivery Date Badge */}
                  <div className="bg-[#FF6B00]/10 border border-[#FF6B00]/30 rounded-2xl p-3 flex items-center space-x-3">
                    <Calendar className="w-6 h-6 text-[#FF6B00]" />
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Estimated Delivery</span>
                      <span className="text-xs font-extrabold text-white">
                        {order.status === 'DELIVERED'
                          ? 'Package Delivered'
                          : order.status === 'CANCELLED'
                          ? 'Order Cancelled'
                          : estDeliveryDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* VISUAL ORDER PROGRESS STEP TRACKER */}
                {order.status !== 'CANCELLED' ? (
                  <div className="bg-white/[0.02] p-5 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex justify-between items-center text-xs font-bold text-gray-300">
                      <span>Live Delivery Tracking Progress</span>
                      <span className="text-[#FF6B00]">Tracking #: BLNC-TRK-{order.id}928</span>
                    </div>

                    <div className="relative pt-2 pb-1">
                      {/* Step Line */}
                      <div className="h-1 bg-white/10 rounded-full w-full absolute top-5 left-0 z-0" />
                      <div
                        className="h-1 bg-[#FF6B00] rounded-full absolute top-5 left-0 z-0 transition-all duration-500"
                        style={{ width: `${(stepIndex / 3) * 100}%` }}
                      />

                      <div className="flex justify-between items-center relative z-10 text-[11px]">
                        
                        {/* Step 1 */}
                        <div className="flex flex-col items-center space-y-1">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            stepIndex >= 0 ? 'bg-[#FF6B00] text-black shadow-[0_0_12px_rgba(255,107,0,0.8)]' : 'bg-gray-800 text-gray-400'
                          }`}>
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                          <span className="font-semibold text-white">Order Confirmed</span>
                        </div>

                        {/* Step 2 */}
                        <div className="flex flex-col items-center space-y-1">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            stepIndex >= 1 ? 'bg-[#FF6B00] text-black shadow-[0_0_12px_rgba(255,107,0,0.8)]' : 'bg-gray-800 text-gray-400'
                          }`}>
                            <Truck className="w-4 h-4" />
                          </div>
                          <span className={stepIndex >= 1 ? 'font-semibold text-white' : 'text-gray-500'}>Shipped</span>
                        </div>

                        {/* Step 3 */}
                        <div className="flex flex-col items-center space-y-1">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            stepIndex >= 2 ? 'bg-[#FF6B00] text-black shadow-[0_0_12px_rgba(255,107,0,0.8)]' : 'bg-gray-800 text-gray-400'
                          }`}>
                            <Clock className="w-4 h-4" />
                          </div>
                          <span className={stepIndex >= 2 ? 'font-semibold text-white' : 'text-gray-500'}>Out for Delivery</span>
                        </div>

                        {/* Step 4 */}
                        <div className="flex flex-col items-center space-y-1">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            stepIndex >= 3 ? 'bg-[#FF6B00] text-black shadow-[0_0_12px_rgba(255,107,0,0.8)]' : 'bg-gray-800 text-gray-400'
                          }`}>
                            <Package className="w-4 h-4" />
                          </div>
                          <span className={stepIndex >= 3 ? 'font-semibold text-white' : 'text-gray-500'}>Delivered</span>
                        </div>

                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold">
                    This order was cancelled. Refund initialized to original payment method.
                  </div>
                )}

                {/* Delivery Address */}
                <div className="flex items-start space-x-2 text-xs text-gray-300 bg-white/5 p-3 rounded-xl border border-white/5">
                  <MapPin className="w-4 h-4 text-[#FF6B00] flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white block">Shipping Destination:</span>
                    <p className="text-gray-400">{order.address}</p>
                  </div>
                </div>

                {/* Order Items List */}
                <div className="space-y-3 pt-1">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Purchased Kicks</h4>
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5"
                    >
                      <div className="flex items-center space-x-3">
                        {item.sneaker?.image_url && (
                          <div className="w-12 h-12 rounded-lg bg-black/40 p-1 flex-shrink-0">
                            <img
                              src={item.sneaker.image_url}
                              alt={item.sneaker?.name || 'Sneaker'}
                              className="w-full h-full object-cover rounded"
                            />
                          </div>
                        )}
                        <div>
                          <h5 className="text-white font-bold text-xs">
                            {item.sneaker ? item.sneaker.name : 'Unknown Sneaker'}
                          </h5>
                          <div className="text-[11px] text-gray-400 space-x-2">
                            <span>Brand: {item.sneaker?.brand}</span>
                            <span>•</span>
                            <span>Size: <strong>US {item.size}</strong></span>
                            <span>•</span>
                            <span>Qty: <strong>{item.quantity}</strong></span>
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-white">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
