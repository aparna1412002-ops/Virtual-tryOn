import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { doc, setDoc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { Timestamp } from 'firebase/firestore';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      loadWishlist();
    } else {
      setWishlist([]);
      setLoading(false);
    }
  }, [currentUser]);

  const loadWishlist = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const userDoc = doc(db, 'users', currentUser.uid);
      const userSnapshot = await getDoc(userDoc);

      if (userSnapshot.exists()) {
        setWishlist(userSnapshot.data().wishlist || []);
      } else {
        await setDoc(userDoc, { wishlist: [] });
        setWishlist([]);
      }
    } catch (err) {
      console.error('Error loading wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  const addToWishlist = async (product) => {
    if (!currentUser) return false;
    const userDoc = doc(db, 'users', currentUser.uid);
    const productData = { ...product, addedAt: Timestamp.now() };

    try {
      const userSnapshot = await getDoc(userDoc);

      if (userSnapshot.exists()) {
        const userData = userSnapshot.data();
        if (userData.wishlist?.some(item => item.id === product.id)) return false;
        await updateDoc(userDoc, { wishlist: arrayUnion(productData) });
      } else {
        await setDoc(userDoc, { wishlist: [productData] });
      }

      setWishlist(prev => [...prev, productData]);
      return true;
    } catch (err) {
      console.error('Error adding to wishlist:', err);
      return false;
    }
  };

  const removeFromWishlist = async (productId) => {
    if (!currentUser) return false;
    // Optimistic update
    const previous = wishlist;
    const locallyUpdated = previous.filter(item => item.id !== productId);
    setWishlist(locallyUpdated);
    try {
      const userDoc = doc(db, 'users', currentUser.uid);
      await updateDoc(userDoc, { wishlist: locallyUpdated });
      return true;
    } catch (err) {
      console.error('Error removing from wishlist:', err);
      // Revert on failure
      setWishlist(previous);
      return false;
    }
  };

  const clearWishlist = async () => {
    if (!currentUser) return false;
    try {
      const userDoc = doc(db, 'users', currentUser.uid);
      await setDoc(userDoc, { wishlist: [] }, { merge: true });
      setWishlist([]);
      return true;
    } catch (err) {
      console.error('Error clearing wishlist:', err);
      return false;
    }
  };

  const isInWishlist = (productId) => wishlist.some(item => item.id === productId);

  return (
    <WishlistContext.Provider
      value={{ wishlist, addToWishlist, removeFromWishlist, clearWishlist, isInWishlist, loading }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
