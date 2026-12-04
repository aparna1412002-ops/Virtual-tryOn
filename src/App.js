import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
 
import LoginPage from './pages/LoginPage';
import ForgotPassword from './pages/ForgotPassword';
import CreateAccount from './pages/CreateAccount';
import LandingPage from './pages/LandingPage';
import BrowseCollection from './pages/BrowseCollection';
import ProductCatalog from './pages/ProductCatalog';
import Admin from './pages/admin'; // Admin Login Page
import AdminDashboard from './pages/AdminDashboard'; // Admin Dashboard Page
import AdminPage from './pages/AdminPage';
import VirtualTryOnApp from './pages/vtryon'; // VirtualTryOnApp Page
import WishlistPage from './pages/WishlistPage'; // WishlistPage
import ProductDetail from './pages/ProductDetail'; // ProductDetail Page
 
import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartProvider } from './context/CartContext';
import CartPage from './pages/CartPage';
 
function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <CartProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/collection" element={<ProductCatalog />} />
            <Route path="/product/:productId" element={<ProductDetail />} />
            <Route path="/vtryon" element={<VirtualTryOnApp />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/create-account" element={<CreateAccount />} />
           
            {/* Admin Routes */}
            <Route path="/admin" element={<Admin />} /> {/* Admin Login Page */}
            <Route path="/admin-dashboard" element={<AdminPage />} /> {/* Admin Dashboard (functional) */}
          </Routes>
        </Router>
        </CartProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}
 
export default App;