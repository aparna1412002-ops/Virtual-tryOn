import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { Heart, Trash2, Eye, ArrowLeft, ShoppingBag } from 'lucide-react';
import './wishlist.css';

const WishlistPage = () => {
  const { wishlist, removeFromWishlist, clearWishlist, loading } = useWishlist();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [removingItem, setRemovingItem] = useState(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleRemoveFromWishlist = async (productId) => {
    setRemovingItem(productId);
    try {
      const success = await removeFromWishlist(productId);
      if (success) {
        console.log('Item removed from wishlist');
      }
    } catch (error) {
      console.error('Error removing item:', error);
    } finally {
      setRemovingItem(null);
    }
  };

  const handleClearWishlist = async () => {
    try {
      const success = await clearWishlist();
      if (success) {
        console.log('Wishlist cleared');
        setShowClearConfirm(false);
      }
    } catch (error) {
      console.error('Error clearing wishlist:', error);
    }
  };

  const handleTryOn = (product) => {
    navigate('/vtryon', { 
      state: { 
        clothingImage: product.imageUrl,
        productName: product.name,
        productCategory: product.category
      } 
    });
  };

  if (!currentUser) {
    return (
      <div className="wishlist-container">
        <div className="auth-required">
          <div className="auth-icon">
            <Heart className="heart-large" />
          </div>
          <h2>Access Your Wishlist</h2>
          <p>Please login to view and manage your saved items</p>
          <Link to="/" className="login-cta">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="wishlist-container">
        <div className="loading-state">
          <div className="spinner-large"></div>
          <p>Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-container">
      {/* Header */}
      <header className="wishlist-header">
        <div className="header-content">
          <div className="header-left">
            <button 
              onClick={() => navigate(-1)}
              className="back-btn"
              aria-label="Go back"
            >
              <ArrowLeft className="back-icon" />
            </button>
            <div className="logo-section">
              <div className="wishlist-logo">
                <Heart className="logo-heart" />
              </div>
              <div className="title-section">
                <h1 className="page-title">My Wishlist</h1>
                <p className="page-subtitle">Your saved favorites</p>
              </div>
            </div>
          </div>
          
          <nav className="header-nav">
            <Link to="/collection" className="nav-link">Collection</Link>
            <Link to="/" className="nav-link">Home</Link>
            {currentUser && (
              <div className="user-info">
                <div className="user-avatar">
                  {currentUser.email.charAt(0).toUpperCase()}
                </div>
                <span className="user-name">
                  {currentUser.email.split('@')[0]}
                </span>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="wishlist-main">
        {/* Wishlist Stats */}
        <div className="wishlist-stats">
          <div className="stats-content">
            <div className="stats-info">
              <h2 className="stats-title">Your Collection</h2>
              <p className="stats-description">
                {wishlist.length === 0 
                  ? "Start building your dream wardrobe" 
                  : `${wishlist.length} item${wishlist.length === 1 ? '' : 's'} saved for later`
                }
              </p>
            </div>
            
            {wishlist.length > 0 && (
              <div className="stats-actions">
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="clear-all-btn"
                >
                  <Trash2 className="trash-icon" />
                  Clear All
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Clear Confirmation Modal */}
        {showClearConfirm && (
          <div className="modal-overlay" onClick={() => setShowClearConfirm(false)}>
            <div className="confirmation-modal" onClick={(e) => e.stopPropagation()}>
              <h3>Clear Wishlist?</h3>
              <p>Are you sure you want to remove all items from your wishlist? This action cannot be undone.</p>
              <div className="modal-actions">
                <button 
                  onClick={() => setShowClearConfirm(false)}
                  className="cancel-btn"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleClearWishlist}
                  className="confirm-btn"
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Wishlist Content */}
        {wishlist.length === 0 ? (
          <div className="empty-wishlist">
            <div className="empty-illustration">
              <div className="empty-icon">
                <Heart className="empty-heart" />
              </div>
              <div className="empty-sparkles">✨</div>
            </div>
            <h3 className="empty-title">Your Wishlist is Empty</h3>
            <p className="empty-description">
              Discover amazing products and save your favorites here. 
              Start exploring our collection to find items you'll love!
            </p>
            <div className="empty-actions">
              <Link to="/collection" className="browse-btn">
                <ShoppingBag className="bag-icon" />
                Browse Collection
              </Link>
            </div>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlist.map((item) => (
              <article key={item.id} className="wishlist-item">
                <div className="item-image-container">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="item-image"
                    loading="lazy"
                  />
                  
                  {/* Stock Status */}
                  <div className="stock-badge">
                    <span className={`stock-indicator ${item.inStock ? 'in-stock' : 'out-of-stock'}`}>
                      {item.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>

                  {/* Quick Remove */}
                  <button
                    onClick={() => handleRemoveFromWishlist(item.id)}
                    disabled={removingItem === item.id}
                    className="remove-btn"
                    aria-label="Remove from wishlist"
                  >
                    {removingItem === item.id ? (
                      <div className="removing-spinner"></div>
                    ) : (
                      <Trash2 className="remove-icon" />
                    )}
                  </button>

                  {/* Image Overlay */}
                  <div className="image-overlay">
                    <button
                      onClick={() => handleTryOn(item)}
                      disabled={!item.inStock}
                      className={`try-on-overlay ${!item.inStock ? 'disabled' : ''}`}
                    >
                      <Eye className="eye-icon" />
                      <span>Quick Try On</span>
                    </button>
                  </div>
                </div>

                <div className="item-details">
                  <div className="item-header">
                    <h3 className="item-name">{item.name}</h3>
                    <div className="item-meta">
                      <span className="item-category">{item.category}</span>
                      {item.gender && (
                        <>
                          <span className="meta-separator">•</span>
                          <span className="item-gender">{item.gender}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {item.size && (
                    <div className="size-info">
                      <span className="size-label">Size:</span>
                      <span className="size-value">{item.size}</span>
                    </div>
                  )}

                  <div className="item-footer">
                    <div className="price-section">
                      <span className="current-price">₹{item.price?.toLocaleString() || '0'}</span>
                    </div>
                    
                    <div className="added-date">
                      <span>Added {new Date(item.addedAt).toLocaleDateString('en-IN', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="item-actions">
                    <Link 
                      to={`/product/${item.id}`}
                      className="view-details-btn"
                    >
                      View Details
                    </Link>
                    <button
                      onClick={() => handleTryOn(item)}
                      disabled={!item.inStock}
                      className={`try-on-btn ${!item.inStock ? 'disabled' : ''}`}
                    >
                      <Eye className="try-icon" />
                      Try On
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default WishlistPage;