import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import HomePage from './pages/HomePage';
import SneakerDetailPage from './pages/SneakerDetailPage';
import CartPage from './pages/CartPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

// Protected Admin Route
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }
  return children;
};

// Protected User Route
const UserRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App() {
  const [selectedNavBrand, setSelectedNavBrand] = useState('All');

  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-[#0d0d0f] text-gray-100 flex flex-col justify-between selection:bg-[#FF6B00] selection:text-black">
            
            {/* Header */}
            <Navbar onSelectCategory={(brand) => setSelectedNavBrand(brand)} />

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex-grow w-full">
              <Routes>
                <Route path="/" element={<HomePage selectedBrandFromNav={selectedNavBrand} />} />
                <Route path="/sneakers/:id" element={<SneakerDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                {/* Protected User Routes */}
                <Route
                  path="/orders"
                  element={
                    <UserRoute>
                      <OrderHistoryPage />
                    </UserRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <UserRoute>
                      <ProfilePage />
                    </UserRoute>
                  }
                />

                {/* Protected Admin Route */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminDashboardPage />
                    </AdminRoute>
                  }
                />

                {/* Fallback Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Footer */}
            <Footer />

          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
