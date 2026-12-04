import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { Timestamp } from 'firebase/firestore';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadCart();
    } else {
      setCart([]);
      setLoading(false);
    }
  }, [currentUser]);

  const loadCart = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        setCart(userSnap.data().cart || []);
      } else {
        await setDoc(userDocRef, { cart: [] }, { merge: true });
        setCart([]);
      }
    } catch (err) {
      console.error('Error loading cart:', err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product, quantity = 1) => {
    if (!currentUser) return false;
    const userDocRef = doc(db, 'users', currentUser.uid);
    const cartItem = { ...product, quantity, addedAt: Timestamp.now() };
    try {
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const existing = userData.cart?.find((item) => item.id === product.id);
        if (existing) {
          const updated = userData.cart.map((item) =>
            item.id === product.id ? { ...item, quantity: (item.quantity || 1) + quantity } : item
          );
          await updateDoc(userDocRef, { cart: updated });
          setCart(updated);
        } else {
          await updateDoc(userDocRef, { cart: arrayUnion(cartItem) }).catch(async () => {
            await setDoc(userDocRef, { cart: [cartItem] }, { merge: true });
          });
          setCart((prev) => [...prev, cartItem]);
        }
      } else {
        await setDoc(userDocRef, { cart: [cartItem] }, { merge: true });
        setCart([cartItem]);
      }
      return true;
    } catch (err) {
      console.error('Error adding to cart:', err);
      return false;
    }
  };

  const removeFromCart = async (productId) => {
    if (!currentUser) return false;
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        const updated = (userSnap.data().cart || []).filter((i) => i.id !== productId);
        await updateDoc(userDocRef, { cart: updated });
        setCart(updated);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error removing from cart:', err);
      return false;
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!currentUser) return false;
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        const updated = (userSnap.data().cart || []).map((i) =>
          i.id === productId ? { ...i, quantity: Math.max(1, quantity) } : i
        );
        await updateDoc(userDocRef, { cart: updated });
        setCart(updated);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error updating quantity:', err);
      return false;
    }
  };

  const clearCart = async () => {
    if (!currentUser) return false;
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      await setDoc(userDocRef, { cart: [] }, { merge: true });
      setCart([]);
      return true;
    } catch (err) {
      console.error('Error clearing cart:', err);
      return false;
    }
  };

  const cartCount = cart.reduce((sum, i) => sum + (i.quantity || 1), 0);
  const cartTotal = cart.reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 1), 0);

  return (
    <CartContext.Provider
      value={{ cart, loading, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;



