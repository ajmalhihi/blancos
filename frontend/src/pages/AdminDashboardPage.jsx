import React, { useState, useEffect } from 'react';
import { Shield, Package, Users, DollarSign, Plus, Edit2, Trash2, CheckCircle2, Clock, Truck, X, RefreshCw } from 'lucide-react';
import api from '../api/axios';

const BRANDS = ['Nike', 'Adidas', 'Jordan', 'Puma', 'New Balance', 'Converse', 'Vans', 'Reebok'];
const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('sneakers'); // 'sneakers' | 'orders' | 'users'
  
  const [stats, setStats] = useState({
    total_sneakers: 0,
    total_users: 0,
    total_orders: 0,
    total_revenue: 0,
  });

  const [sneakers, setSneakers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sneaker Modal State
  const [isSneakerModalOpen, setIsSneakerModalOpen] = useState(false);
  const [editingSneaker, setEditingSneaker] = useState(null);
  const [sneakerForm, setSneakerForm] = useState({
    name: '',
    brand: 'Nike',
    description: '',
    price: '',
    image_url: '',
    sizes: '7, 8, 8.5, 9, 9.5, 10, 11',
    stock: 10,
    is_available: true,
  });

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, sneakersRes, ordersRes, usersRes] = await Promise.all([
        api.get('/admin/dashboard/'),
        api.get('/sneakers/'),
        api.get('/orders/'),
        api.get('/admin/users/'),
      ]);
      setStats(statsRes.data);
      setSneakers(sneakersRes.data);
      setOrders(ordersRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const openAddSneakerModal = () => {
    setEditingSneaker(null);
    setSneakerForm({
      name: '',
      brand: 'Nike',
      description: '',
      price: '',
      image_url: '',
      sizes: '7, 8, 8.5, 9, 9.5, 10, 11',
      stock: 10,
      is_available: true,
    });
    setIsSneakerModalOpen(true);
  };

  const openEditSneakerModal = (sneaker) => {
    setEditingSneaker(sneaker);
    setSneakerForm({
      name: sneaker.name,
      brand: sneaker.brand,
      description: sneaker.description,
      price: sneaker.price,
      image_url: sneaker.image_url,
      sizes: Array.isArray(sneaker.sizes) ? sneaker.sizes.join(', ') : '',
      stock: sneaker.stock,
      is_available: sneaker.is_available,
    });
    setIsSneakerModalOpen(true);
  };

  const handleSneakerFormSubmit = async (e) => {
    e.preventDefault();
    try {
      // Parse sizes string into list of numbers/strings
      const parsedSizes = sneakerForm.sizes
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map((s) => (isNaN(Number(s)) ? s : Number(s)));

      const payload = {
        name: sneakerForm.name,
        brand: sneakerForm.brand,
        description: sneakerForm.description,
        price: parseFloat(sneakerForm.price),
        image_url: sneakerForm.image_url,
        sizes: parsedSizes,
        stock: parseInt(sneakerForm.stock),
        is_available: sneakerForm.is_available,
      };

      if (editingSneaker) {
        await api.put(`/sneakers/${editingSneaker.id}/`, payload);
      } else {
        await api.post('/sneakers/', payload);
      }

      setIsSneakerModalOpen(false);
      fetchDashboardData();
    } catch (err) {
      console.error('Failed to save sneaker', err);
      alert(err.response?.data?.detail || 'Failed to save sneaker');
    }
  };

  const handleDeleteSneaker = async (id) => {
    if (!window.confirm('Are you sure you want to delete this sneaker?')) return;
    try {
      await api.delete(`/sneakers/${id}/`);
      fetchDashboardData();
    } catch (err) {
      console.error('Delete failed', err);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status/`, { status: newStatus });
      fetchDashboardData();
    } catch (err) {
      console.error('Failed to update order status', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-16 px-4 flex justify-center items-center min-h-[50vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-gray-800 border-t-[#FF6B00] rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading admin dashboard portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Shield className="w-6 h-6 text-[#FF6B00]" />
            <h1 className="text-3xl font-heading font-extrabold text-white">Admin Command Center</h1>
          </div>
          <p className="text-xs text-gray-400 mt-1">Manage vault inventory, client orders, and platform statistics</p>
        </div>

        <button
          onClick={openAddSneakerModal}
          className="px-5 py-2.5 rounded-xl bg-[#FF6B00] text-black font-extrabold text-xs shadow-[0_0_15px_rgba(255,107,0,0.4)] hover:bg-[#e05e00] transition-all flex items-center space-x-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Sneaker</span>
        </button>
      </div>

      {/* Top Analytics Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400">Total Revenue</span>
            <div className="p-2 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00]">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <span className="text-2xl font-extrabold text-white orange-gradient-text block">
            ${stats.total_revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400">Total Sneakers</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <span className="text-2xl font-extrabold text-white block">
            {stats.total_sneakers} Kicks
          </span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400">Total Orders</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <span className="text-2xl font-extrabold text-white block">
            {stats.total_orders} Orders
          </span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400">Total Users</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <span className="text-2xl font-extrabold text-white block">
            {stats.total_users} Users
          </span>
        </div>

      </div>

      {/* Tabs Navigation */}
      <div className="flex space-x-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('sneakers')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'sneakers'
              ? 'bg-[#FF6B00] text-black shadow-[0_0_15px_rgba(255,107,0,0.4)]'
              : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          Manage Sneakers ({sneakers.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'orders'
              ? 'bg-[#FF6B00] text-black shadow-[0_0_15px_rgba(255,107,0,0.4)]'
              : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          Manage Orders ({orders.length})
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'users'
              ? 'bg-[#FF6B00] text-black shadow-[0_0_15px_rgba(255,107,0,0.4)]'
              : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          Registered Users ({users.length})
        </button>
      </div>

      {/* TAB 1: SNEAKERS TABLE */}
      {activeTab === 'sneakers' && (
        <div className="glass-card rounded-3xl overflow-hidden border border-white/10">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-gray-400 uppercase tracking-wider font-semibold border-b border-white/10">
                <tr>
                  <th className="py-3.5 px-4">Sneaker</th>
                  <th className="py-3.5 px-4">Brand</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Sizes</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {sneakers.map((sneaker) => (
                  <tr key={sneaker.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4 flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-black/40 p-1 flex-shrink-0">
                        <img
                          src={sneaker.image_url}
                          alt={sneaker.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                      <div>
                        <span className="font-bold text-white text-xs block">{sneaker.name}</span>
                        <span className="text-[10px] text-gray-500 line-clamp-1">{sneaker.description}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded bg-white/5 text-gray-300 border border-white/10 font-bold">
                        {sneaker.brand}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-[#FF6B00]">
                      ${parseFloat(sneaker.price).toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        sneaker.stock > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {sneaker.stock} units
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[10px] text-gray-400 max-w-[150px] truncate">
                      {Array.isArray(sneaker.sizes) ? sneaker.sizes.join(', ') : ''}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditSneakerModal(sneaker)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
                        title="Edit Sneaker"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteSneaker(sneaker.id)}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400"
                        title="Delete Sneaker"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="glass-card rounded-2xl p-5 border border-white/10 space-y-3">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-white/10 pb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-white text-base">Order #{order.id}</span>
                    <span className="text-xs text-gray-400">• Customer: <strong className="text-white">{order.user?.name}</strong> ({order.user?.email})</span>
                  </div>
                  <p className="text-xs text-gray-400">Date: {new Date(order.created_at).toLocaleString()}</p>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-xs font-bold text-gray-300">Status:</span>
                  <select
                    value={order.status}
                    onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-bold text-white focus:outline-none focus:border-[#FF6B00]"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-[#121214] text-white">
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs text-gray-300">
                <span>Address: <strong className="text-gray-200">{order.address}</strong></span>
                <span className="text-sm font-extrabold text-[#FF6B00]">Total: ${parseFloat(order.total_price).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: USERS LIST */}
      {activeTab === 'users' && (
        <div className="glass-card rounded-3xl overflow-hidden border border-white/10">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 text-gray-400 uppercase tracking-wider font-semibold border-b border-white/10">
              <tr>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3.5 px-4 font-bold text-white">{u.name}</td>
                  <td className="py-3.5 px-4 font-mono text-gray-400">{u.email}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-extrabold ${
                      u.role === 'ADMIN' ? 'bg-[#FF6B00]/20 text-[#FF6B00] border border-[#FF6B00]/40' : 'bg-white/10 text-gray-300'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-400">{new Date(u.date_joined).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Sneaker Modal */}
      {isSneakerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-xl glass-card rounded-3xl border border-white/15 p-6 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-xl font-heading font-extrabold text-white">
                {editingSneaker ? 'Edit Sneaker' : 'Add New Sneaker to Vault'}
              </h3>
              <button
                onClick={() => setIsSneakerModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-full bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSneakerFormSubmit} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 font-semibold block mb-1">Sneaker Name</label>
                  <input
                    type="text"
                    required
                    value={sneakerForm.name}
                    onChange={(e) => setSneakerForm({ ...sneakerForm, name: e.target.value })}
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-[#FF6B00] outline-none"
                    placeholder="Air Jordan 1 High"
                  />
                </div>

                <div>
                  <label className="text-gray-300 font-semibold block mb-1">Brand</label>
                  <select
                    value={sneakerForm.brand}
                    onChange={(e) => setSneakerForm({ ...sneakerForm, brand: e.target.value })}
                    className="w-full p-3 rounded-xl bg-white/10 border border-white/10 text-white focus:border-[#FF6B00] outline-none"
                  >
                    {BRANDS.map((b) => (
                      <option key={b} value={b} className="bg-[#121214] text-white">
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-gray-300 font-semibold block mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={sneakerForm.description}
                  onChange={(e) => setSneakerForm({ ...sneakerForm, description: e.target.value })}
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-[#FF6B00] outline-none resize-none"
                  placeholder="Detailed sneaker description..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 font-semibold block mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={sneakerForm.price}
                    onChange={(e) => setSneakerForm({ ...sneakerForm, price: e.target.value })}
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-[#FF6B00] outline-none"
                    placeholder="180.00"
                  />
                </div>

                <div>
                  <label className="text-gray-300 font-semibold block mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={sneakerForm.stock}
                    onChange={(e) => setSneakerForm({ ...sneakerForm, stock: e.target.value })}
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-[#FF6B00] outline-none"
                    placeholder="10"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-300 font-semibold block mb-1">Image URL</label>
                <input
                  type="url"
                  required
                  value={sneakerForm.image_url}
                  onChange={(e) => setSneakerForm({ ...sneakerForm, image_url: e.target.value })}
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-[#FF6B00] outline-none"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div>
                <label className="text-gray-300 font-semibold block mb-1">Sizes (comma separated)</label>
                <input
                  type="text"
                  required
                  value={sneakerForm.sizes}
                  onChange={(e) => setSneakerForm({ ...sneakerForm, sizes: e.target.value })}
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-[#FF6B00] outline-none"
                  placeholder="7, 7.5, 8, 8.5, 9, 9.5, 10, 11"
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8800] text-black font-extrabold text-sm shadow-[0_0_20px_rgba(255,107,0,0.5)] hover:shadow-[0_0_30px_rgba(255,107,0,0.8)] transition-all"
                >
                  {editingSneaker ? 'Save Changes' : 'Create Sneaker'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
