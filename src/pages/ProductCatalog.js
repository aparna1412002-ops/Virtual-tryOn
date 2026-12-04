import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { Heart, Search, Filter, Grid, List, Sparkles } from 'lucide-react';
import geminiService from '../utils/geminiService'; // Gemini AI service
import './productcatalog.css';

const ProductCatalog = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [isGeneratingRecommendations, setIsGeneratingRecommendations] = useState(false);
  const [showAiRecommendations, setShowAiRecommendations] = useState(false);
  const { currentUser } = useAuth();
  const { isInWishlist, addToWishlist, removeFromWishlist, wishlist } = useWishlist();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const productsCollection = collection(db, 'products');
      const productsSnapshot = await getDocs(productsCollection);
      const productsList = productsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsList);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWishlistToggle = (product) => {
    if (!currentUser) {
      alert('Please login to add items to wishlist');
      return;
    }
    
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  // Generate AI recommendations based on user preferences
  const generateAiRecommendations = async () => {
    if (!currentUser) {
      alert('Please login to get AI recommendations');
      return;
    }

    setIsGeneratingRecommendations(true);
    try {
      // Create user preferences based on wishlist and browsing history
      const userPreferences = {
        wishlistCategories: wishlist.map(item => item.category),
        preferredGender: currentUser.gender || 'unisex',
        priceRange: 'moderate', // Could be enhanced with user profile
        style: 'modern' // Could be enhanced with user profile
      };

      const recommendedIds = await geminiService.generateRecommendations(
        userPreferences, 
        products, 
        6
      );

      // Get the actual product objects
      const recommendedProducts = products.filter(product => 
        recommendedIds.includes(product.id)
      );

      setAiRecommendations(recommendedProducts);
      setShowAiRecommendations(true);
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      alert('Failed to generate AI recommendations. Please try again.');
    } finally {
      setIsGeneratingRecommendations(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch =
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesGender = genderFilter === 'all' || product.gender === genderFilter;
    return matchesSearch && matchesCategory && matchesGender;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'name':
        return a.name?.localeCompare(b.name) || 0;
      default:
        return 0;
    }
  });

  const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))];
  const genders = ['all', ...new Set(products.map(p => p.gender).filter(Boolean))];

  if (loading) {
    return (
      <div className="loader">
        <div className="spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="catalog-container">
      {/* Header */}
      <header className="catalog-header">
        <div className="logo">
          <span className="logo-icon">VT</span>
          <h1 className="logo-text">VirtualTryOn</h1>
        </div>
        <nav className="nav">
          <Link to="/" className="nav-link">Home</Link>
          {currentUser && (
            <Link to="/wishlist" className="wishlist-link">
              <Heart className="heart-icon" />
              <span>Wishlist</span>
            </Link>
          )}
          {currentUser ? (
            <div className="user-badge">
              {currentUser.email.charAt(0).toUpperCase()}
            </div>
          ) : (
            <Link to="/" className="login-btn">Login</Link>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Discover Your <span className="gradient-text">Perfect Style</span>
          </h1>
          <p className="hero-subtitle">
            Experience the future of fashion with AI-powered virtual try-on. 
            Find your perfect fit before you buy.
          </p>
        </div>
      </section>

      {/* Search & Controls */}
      <section className="controls-section">
        <div className="search-container">
          <div className="search-bar">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search for products, brands, or styles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="controls-row">
          <div className="filter-section">
            <button 
              className="filter-toggle"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="filter-icon" />
              Filters
            </button>
            
            <div className="sort-dropdown">
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="name">Sort by Name</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

            <div className="view-toggle">
              <button 
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid className="view-icon" />
              </button>
              <button 
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <List className="view-icon" />
              </button>
            </div>

            {/* AI Recommendations Button */}
            {currentUser && (
              <button 
                className={`ai-recommendations-btn ${isGeneratingRecommendations ? 'loading' : ''}`}
                onClick={generateAiRecommendations}
                disabled={isGeneratingRecommendations}
              >
                <Sparkles className="sparkles-icon" />
                {isGeneratingRecommendations ? 'Generating...' : 'AI Recommendations'}
              </button>
            )}
          </div>

          <div className="results-count">
            {filteredProducts.length} products found
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="filters-panel">
            <div className="filter-group">
              <h4>Category</h4>
              <div className="filter-options">
                {categories.map(cat => (
                  <label key={cat} className="filter-option">
                    <input
                      type="radio"
                      name="category"
                      checked={categoryFilter === cat}
                      onChange={() => setCategoryFilter(cat)}
                    />
                    <span>{cat === 'all' ? 'All Categories' : cat}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h4>Gender</h4>
              <div className="filter-options">
                {genders.map(g => (
                  <label key={g} className="filter-option">
                    <input
                      type="radio"
                      name="gender"
                      checked={genderFilter === g}
                      onChange={() => setGenderFilter(g)}
                    />
                    <span>{g === 'all' ? 'All Genders' : g}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* AI Recommendations Section */}
      {showAiRecommendations && aiRecommendations.length > 0 && (
        <section className="ai-recommendations-section">
          <div className="ai-recommendations-header">
            <h2>
              <Sparkles className="sparkles-icon" />
              AI-Powered Recommendations for You
            </h2>
            <button 
              className="close-ai-btn"
              onClick={() => setShowAiRecommendations(false)}
            >
              ×
            </button>
          </div>
          <div className="ai-recommendations-grid">
            {aiRecommendations.map(product => (
              <Link 
                key={product.id}
                to={`/product/${product.id}`}
                className="ai-recommendation-card"
              >
                <div className="product-image-container">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    loading="lazy"
                  />
                  <button
                    className={`wishlist-btn ${isInWishlist(product.id) ? 'active' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleWishlistToggle(product);
                    }}
                    aria-label="Add to wishlist"
                  >
                    <Heart className="heart-icon" />
                  </button>
                </div>
                
                <div className="product-details">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-category">{product.category}</p>
                  <div className="product-footer">
                    <span className="product-price">₹{product.price?.toLocaleString()}</span>
                    <span className="ai-badge">AI Recommended</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Products Grid/List */}
      <main className={`products-container ${viewMode}`}>
        {sortedProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No products found</h3>
            <p>Try adjusting your search or filter criteria</p>
            <button 
              className="clear-filters-btn"
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('all');
                setGenderFilter('all');
              }}
            >
              Clear all filters
            </button>
          </div>
        ) : (
          sortedProducts.map(product => (
            <Link 
              key={product.id} 
              to={`/product/${product.id}`} 
              className="product-card-link"
            >
              <div className="product-card">
                <div className="product-image-container">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    loading="lazy"
                  />
                  <button
                    className={`wishlist-btn ${isInWishlist(product.id) ? 'active' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleWishlistToggle(product);
                    }}
                    aria-label="Add to wishlist"
                  >
                    <Heart className="heart-icon" />
                  </button>
                </div>
                
                <div className="product-details">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-category">{product.category}</p>
                  {product.description && (
                    <p className="product-description">{product.description}</p>
                  )}
                  <div className="product-footer">
                    <span className="product-price">₹{product.price?.toLocaleString()}</span>
                    <span className="try-on-badge">View</span>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </main>
    </div>
  );
};

export default ProductCatalog;
