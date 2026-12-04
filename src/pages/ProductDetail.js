import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase"; // Firebase init
import { Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext"; // Auth Context
import { useWishlist } from "../context/WishlistContext"; // Wishlist Context
import { useCart } from "../context/CartContext"; // Cart Context
import geminiService from "../utils/geminiService"; // Gemini AI service
import "./productdetail.css";

const ProductDetail = () => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [aiDescription, setAiDescription] = useState(null);
  const [descriptionLoading, setDescriptionLoading] = useState(false);

  const { currentUser } = useAuth();
  const { wishlist, isInWishlist, addToWishlist, removeFromWishlist } =
    useWishlist();
  const { addToCart } = useCart();
  const { productId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  // Fetch product details
  const fetchProduct = async () => {
    try {
      if (!productId) {
        console.error("Product ID missing.");
        setLoading(false);
        return;
      }

      const productDocRef = doc(db, "products", productId);
      const productSnapshot = await getDoc(productDocRef);

      if (productSnapshot.exists()) {
        const productData = { id: productSnapshot.id, ...productSnapshot.data() };
        setProduct(productData);
        fetchRecommendedProducts(productData);
        generateAiDescription(productData);
      } else {
        console.log("Product not found");
      }
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };

  // Generate AI description using Gemini
  const generateAiDescription = async (productData) => {
    if (!productData || productData.description) {
      return; // Skip if product already has description
    }

    setDescriptionLoading(true);
    try {
      const description = await geminiService.generateProductDescription(productData);
      setAiDescription(description);
    } catch (error) {
      console.error("Error generating AI description:", error);
    } finally {
      setDescriptionLoading(false);
    }
  };

  // Fetch recommended products
  const fetchRecommendedProducts = async (currentProduct) => {
    try {
      const productRef = collection(db, "products");

      // Build categories to match: current + related + wishlist
      let categoriesToMatch = [currentProduct.category];
      if (currentProduct.relatedCategories?.length > 0) {
        categoriesToMatch = [...categoriesToMatch, ...currentProduct.relatedCategories];
      }
      if (wishlist.length > 0) {
        const wishlistCategories = wishlist.map((item) => item.category);
        categoriesToMatch = [...categoriesToMatch, ...wishlistCategories];
      }
      categoriesToMatch = [...new Set(categoriesToMatch)];

      // Firestore query: only filter by category (gender handled in JS)
      const q = query(productRef, where("category", "in", categoriesToMatch));
      const querySnapshot = await getDocs(q);

      // Filter by gender in JS
      let recommendedProductsList = querySnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((item) => item.id !== currentProduct.id) // exclude current
        .filter((item) => {
          if (currentProduct.gender === "unisex") {
            return true; // include all genders
          } else {
            return item.gender === currentProduct.gender || item.gender === "unisex";
          }
        });

      // Deduplicate
      recommendedProductsList = [
        ...new Map(recommendedProductsList.map((item) => [item.id, item])).values(),
      ];

      // Shuffle & limit
      recommendedProductsList = shuffleArray(recommendedProductsList).slice(0, 6);

      setRecommendedProducts(recommendedProductsList);
    } catch (error) {
      console.error("Error fetching recommended products:", error);
      fetchFallbackRecommendations();
    }
  };

  const fetchFallbackRecommendations = () => {
    setRecommendedProducts([
      {
        id: "default1",
        name: "No Recommendation",
        price: "N/A",
        imageUrl: "/path/to/default-image.jpg",
      },
    ]);
  };

  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const toggleWishlist = () => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleTryOn = () => {
    if (!product) return;
    navigate("/vtryon", {
      state: {
        clothingImage: product.imageUrl,
        productName: product.name,
        productCategory: product.category,
      },
    });
  };

  const toggleAddToCart = async () => {
    if (!product) return;
    const success = await addToCart(product, 1);
    if (success) {
      navigate('/cart');
    } else {
      setShowModal(true);
    }
  };
  const closeModal = () => setShowModal(false);

  // Fallback e‑commerce style description generator based on product name
  const getDescriptionForName = (name) => {
    if (!name) return 'No description available.';
    const lower = name.toLowerCase();
    const library = {
      'atomic habits':
        'Atomic Habits is a best‑selling playbook for building life‑changing routines. Featuring actionable frameworks, science‑backed tactics, and real‑world examples, it helps you create lasting results by focusing on small, consistent improvements. Ideal for professionals, students, and anyone seeking peak performance.',
      'the alchemist':
        'The Alchemist is a modern classic that blends adventure, philosophy, and inspiration. Follow Santiago on a transformative journey to discover purpose and possibility, told in elegant, uplifting prose. Perfect for gifting and for readers seeking a timeless, motivational read.',
      'rich dad poor dad':
        'Rich Dad Poor Dad is the ultimate primer on money mindset and financial literacy. Learn the difference between assets and liabilities, how to make money work for you, and practical steps to build long‑term wealth. A must‑have for entrepreneurs and investors at any stage.',
      ikigai:
        'Ikigai reveals the Japanese art of finding purpose for a long, happy life. Combining research with gentle wisdom, it offers practical tips on flow, community, and healthy living. A calming, beautifully simple guide to meaning and longevity you will return to often.',
    };
    for (const key in library) {
      if (lower.includes(key)) return library[key];
    }
    // Generic template fallback
    return `${name} is a customer‑favorite title pairing engaging storytelling with practical takeaways. Expect premium print quality and an inspiring read—ideal for gifting or personal growth.`;
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail">
        <h2>Product not found</h2>
      </div>
    );
  }

  return (
    <div className="product-detail">
      <div className="product-detail-container">
        {/* Product Image */}
        <div className="product-image">
          <img src={product.imageUrl} alt={product.name} />
        </div>

        {/* Product Info */}
        <div className="product-info">
          <h1 className="product-name">{product.name}</h1>
          <p className="product-category">{product.category}</p>
          <div className="product-description">
            {descriptionLoading ? (
              <div className="description-loading">
                <div className="spinner-small"></div>
                <span>Generating AI description...</span>
              </div>
            ) : (
              <p>{product.description || aiDescription || getDescriptionForName(product.name)}</p>
            )}
          </div>
          <p className="product-price">₹{product.price}</p>

          {/* Wishlist */}
          <button onClick={toggleWishlist} className="wishlist-button">
            <Heart className={isInWishlist(product.id) ? "in-wishlist" : ""} />
            {isInWishlist(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
          </button>

          {/* Try On */}
          <button onClick={handleTryOn} className="wishlist-button" style={{ marginTop: "12px" }}>
            Try On
          </button>

          {/* Add to Cart */}
          <button onClick={toggleAddToCart} className="wishlist-button" style={{ marginTop: "24px" }}>
            Add to Cart
          </button>

          {/* Back */}
          <Link to="/collection" className="back-to-catalog" style={{ marginTop: "21px", display: "flex" }}>
            Back to Catalog
          </Link>
        </div>
      </div>

      {/* Recommended Section */}
      <section className="recommended-products">
        <h2>Recommended Products</h2>
        <div className="recommended-product-grid">
          {recommendedProducts.length > 0 ? (
            recommendedProducts.map((rec) => (
              <Link to={`/product/${rec.id}`} className="recommended-product-card" key={rec.id}>
                <img src={rec.imageUrl} alt={rec.name} />
                <p>{rec.name}</p>
                <p>₹{rec.price}</p>
              </Link>
            ))
          ) : (
            <p>No recommendations available.</p>
          )}
        </div>
      </section>

      {/* Modal */}
      {showModal && (
        <div className="modal show">
          <div className="modal-content">
            <button className="close-modal" onClick={closeModal}>X</button>
            <h2>Recommended for You</h2>
            <div className="modal-product-grid">
              {recommendedProducts.length > 0 ? (
                recommendedProducts.map((rec) => (
                  <div className="modal-product-card" key={rec.id}>
                    <img src={rec.imageUrl} alt={rec.name} />
                    <p>{rec.name}</p>
                    <p>₹{rec.price}</p>
                    <button className="add-to-cart-btn" onClick={async () => {
                      await addToCart(rec, 1);
                    }}>Add</button>
                  </div>
                ))
              ) : (
                <p>No recommended products available.</p>
              )}
            </div>
            <button className="skip-button" onClick={closeModal}>Skip for Now</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
