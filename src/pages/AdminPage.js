import React, { useState, useEffect } from 'react';
import './AdminPage.css';
import { Link, useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase'; // Import from your existing firebase.js
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { signOut } from 'firebase/auth';

function AdminPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    gender: '',
    price: '',
    size: '',
    imageUrl: '',
    inStock: true,
    relatedCategories: ['']
  });
  const [editingId, setEditingId] = useState(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Fetch existing products
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'products'));
      const productsList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsList);
    } catch (error) {
      console.error('Error fetching products:', error);
      setMessage('Error fetching products');
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else if (name === 'price') {
      setFormData(prev => ({
        ...prev,
        [name]: parseFloat(value) || ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleRelatedCategoryChange = (index, value) => {
    const newCategories = [...formData.relatedCategories];
    newCategories[index] = value;
    setFormData(prev => ({
      ...prev,
      relatedCategories: newCategories
    }));
  };

  const addRelatedCategory = () => {
    setFormData(prev => ({
      ...prev,
      relatedCategories: [...prev.relatedCategories, '']
    }));
  };

  const removeRelatedCategory = (index) => {
    const newCategories = formData.relatedCategories.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      relatedCategories: newCategories
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Filter out empty related categories
      const filteredCategories = formData.relatedCategories.filter(cat => cat.trim() !== '');
      
      const productData = {
        ...formData,
        relatedCategories: filteredCategories,
        price: parseFloat(formData.price)
      };

      if (editingId) {
        await setDoc(doc(db, 'products', editingId), productData, { merge: true });
        setMessage('Product updated successfully!');
      } else {
        await addDoc(collection(db, 'products'), productData);
        setMessage('Product added successfully!');
      }
      setFormData({
        name: '',
        category: '',
        gender: '',
        price: '',
        size: '',
        imageUrl: '',
        inStock: true,
        relatedCategories: ['']
      });
      setEditingId(null);
      
      // Refresh products list
      fetchProducts();
    } catch (error) {
      console.error('Error adding product:', error);
      setMessage('Error adding product. Please try again.');
    }
    
    setLoading(false);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const deleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteDoc(doc(db, 'products', productId));
        setMessage('Product deleted successfully!');
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        setMessage('Error deleting product.');
      }
    }
  };

  // Don't render if user is not authenticated
  if (!currentUser) {
    return <div>Loading...</div>;
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
      
      <div className="admin-content">
        {/* Add Product Form */}
        <div className="form-section">
          <h3>Add New Product</h3>
          <form onSubmit={handleSubmit} className="product-form">
            <div className="form-group">
              <label>Product Name:</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="e.g., White T-Shirt"
              />
            </div>

            <div className="form-group">
              <label>Category:</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Category</option>
                <option value="T-Shirts">T-Shirts</option>
                <option value="Shirts">Shirts</option>
                <option value="Hoodies">Hoodies</option>
                <option value="Jeans">Jeans</option>
                <option value="Trousers">Trousers</option>
                <option value="Jackets">Jackets</option>
              </select>
            </div>

            <div className="form-group">
              <label>Gender:</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Unisex">Unisex</option>
              </select>
            </div>

            <div className="form-group">
              <label>Price:</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                placeholder="499"
              />
            </div>

            <div className="form-group">
              <label>Size:</label>
              <select
                name="size"
                value={formData.size}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Size</option>
                <option value="XS">XS</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
              </select>
            </div>

            <div className="form-group">
              <label>Image URL:</label>
              <input
                type="url"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleInputChange}
                required
                placeholder="https://example.com/image.jpg"
              />
              {formData.imageUrl && (
                <div className="image-preview">
                  <img src={formData.imageUrl} alt="Preview" />
                </div>
              )}
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="inStock"
                  checked={formData.inStock}
                  onChange={handleInputChange}
                />
                In Stock
              </label>
            </div>

            <div className="form-group">
              <label>Related Categories:</label>
              {formData.relatedCategories.map((category, index) => (
                <div key={index} className="related-category">
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => handleRelatedCategoryChange(index, e.target.value)}
                    placeholder="Related category"
                  />
                  {formData.relatedCategories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRelatedCategory(index)}
                      className="remove-btn"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addRelatedCategory}
                className="add-category-btn"
              >
                Add Related Category
              </button>
            </div>

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Adding Product...' : 'Add Product'}
            </button>
          </form>

          {message && (
            <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
              {message}
            </div>
          )}
        </div>

        {/* Products List */}
        <div className="products-section">
          <h3>Existing Products ({products.length})</h3>
          <div className="products-grid">
            {products.map((product) => (
              <div className="product-card" key={product.id}>
                <img src={product.imageUrl} alt={product.name} />
                <h4>{product.name}</h4>
                <p>Category: {product.category}</p>
                <p>Gender: {product.gender}</p>
                <p>Price: ₹{product.price}</p>
                <p>Size: {product.size}</p>
                <p>Stock: {product.inStock ? 'In Stock' : 'Out of Stock'}</p>
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button
                    onClick={() => {
                      setFormData({
                        name: product.name || '',
                        category: product.category || '',
                        gender: product.gender || '',
                        price: product.price || '',
                        size: product.size || '',
                        imageUrl: product.imageUrl || '',
                        inStock: !!product.inStock,
                        relatedCategories: Array.isArray(product.relatedCategories) && product.relatedCategories.length > 0 ? product.relatedCategories : ['']
                      });
                      setEditingId(product.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="edit-btn"
                  >
                    Edit
                  </button>
                <button
                  onClick={() => deleteProduct(product.id)}
                  className="delete-btn"
                >
                  Delete
                </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Link to="/" className="back-link">← Back to Home</Link>
    </div>
  );
}

export default AdminPage;
