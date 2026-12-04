// src/utils/firebaseUtils.js

import { db } from '../firebase';  // Import Firestore instance
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';

// Function to update viewed products
export const updateViewedProducts = async (userId, productId) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      viewed_products: arrayUnion(productId),  // Adds productId to viewed_products
    });
    console.log(`Product ${productId} added to viewed_products for ${userId}`);
  } catch (error) {
    console.error('Error updating viewed products:', error);
  }
};

// Function to update purchased products
export const updatePurchasedProducts = async (userId, productId) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      purchased_products: arrayUnion(productId),  // Adds productId to purchased_products
    });
    console.log(`Product ${productId} added to purchased_products for ${userId}`);
  } catch (error) {
    console.error('Error updating purchased products:', error);
  }
};
