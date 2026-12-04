import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './wishlist.css';

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart();

  const handleQuantityChange = (id, value) => {
    const qty = Number(value) || 1;
    updateQuantity(id, qty);
  };

  return (
    <div className="wishlist-container">
      <header className="wishlist-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="wishlist-logo">🛒</div>
            <div className="title-section">
              <h1 className="page-title">My Cart</h1>
              <p className="page-subtitle">Review your selected items</p>
            </div>
          </div>
          <nav className="header-nav">
            <Link to="/collection" className="nav-link">Continue Shopping</Link>
          </nav>
        </div>
      </header>

      <main className="wishlist-main">
        {cart.length === 0 ? (
          <div className="empty-wishlist">
            <div className="empty-illustration">
              <div className="empty-icon">🛍️</div>
            </div>
            <h3 className="empty-title">Your cart is empty</h3>
            <p className="empty-description">Add items from the collection to see them here.</p>
            <div className="empty-actions">
              <Link to="/collection" className="browse-btn">Browse Collection</Link>
            </div>
          </div>
        ) : (
          <div className="wishlist-grid">
            {cart.map(item => (
              <article key={item.id} className="wishlist-item">
                <div className="item-image-container">
                  <img src={item.imageUrl} alt={item.name} className="item-image" />
                </div>
                <div className="item-details">
                  <div className="item-header">
                    <h3 className="item-name">{item.name}</h3>
                    <div className="item-meta">
                      <span className="item-category">{item.category}</span>
                    </div>
                  </div>
                  <div className="size-info">
                    <span className="size-label">Qty:</span>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity || 1}
                      onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                      style={{ width: 64 }}
                    />
                  </div>
                  <div className="item-footer">
                    <div className="price-section">
                      <span className="current-price">₹{((item.price || 0) * (item.quantity || 1)).toLocaleString()}</span>
                    </div>
                    <button className="remove-btn" onClick={() => removeFromCart(item.id)}>Remove</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {cart.length > 0 && (
          <div className="wishlist-stats" style={{ marginTop: 24 }}>
            <div className="stats-content" style={{ justifyContent: 'space-between' }}>
              <div className="stats-info">
                <h2 className="stats-title">Order Summary</h2>
                <p className="stats-description">Items: {cart.reduce((s, i) => s + (i.quantity || 1), 0)}</p>
              </div>
              <div>
                <div className="current-price" style={{ fontSize: 24 }}>Total: ₹{cartTotal.toLocaleString()}</div>
                <div style={{ marginTop: 12, display: 'flex', gap: 12 }}>
                  <button className="confirm-btn">Checkout</button>
                  <button className="clear-all-btn" onClick={clearCart}>Clear Cart</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CartPage;



