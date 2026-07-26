import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], total_price: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart({ items: [], total_price: 0 });
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/cart/');
      setCart(res.data);
    } catch (e) {
      console.error('Error fetching cart:', e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (sneakerId, size, quantity = 1) => {
    if (!user) {
      throw new Error('Please login to add items to cart.');
    }
    const res = await api.post('/cart/item/', {
      sneaker_id: sneakerId,
      size,
      quantity,
    });
    setCart(res.data);
    return res.data;
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (!user) return;
    const res = await api.patch(`/cart/item/${itemId}/`, {
      quantity: newQuantity,
    });
    setCart(res.data);
  };

  const removeFromCart = async (itemId) => {
    if (!user) return;
    const res = await api.delete(`/cart/item/${itemId}/`);
    setCart(res.data);
  };

  const clearCartState = () => {
    setCart({ items: [], total_price: 0 });
  };

  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCartState,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
