import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image, Sparkles, Camera, Zap, Download, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import './vtryon.css';

export default function VirtualTryOnApp() {
  const [personImage, setPersonImage] = useState(null);
  const [clothingImage, setClothingImage] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragOver, setDragOver] = useState({ person: false, clothing: false });
  const [error, setError] = useState(null);
  const [garmentDescription, setGarmentDescription] = useState('');
  const [category, setCategory] = useState('upper_body');
  const [productName, setProductName] = useState('');
  const [isLoadingClothing, setIsLoadingClothing] = useState(false);
  
  const personInputRef = useRef(null);
  const clothingInputRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Auto-set clothing image and category when navigating from collection
  useEffect(() => {
    if (location.state) {
      const { clothingImage, productName, productCategory } = location.state;
      
      if (clothingImage) {
        setIsLoadingClothing(true);
        
        // Check if the image URL is external (GitHub, etc.) and needs proxying
        const isExternalUrl = clothingImage.startsWith('http') && !clothingImage.includes('localhost');
        
        if (isExternalUrl) {
          // Use our proxy endpoint to bypass CORS
          const proxyUrl = `http://localhost:5000/api/proxy-image?url=${encodeURIComponent(clothingImage)}`;
          
          fetch(proxyUrl)
            .then(response => {
              if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
              }
              return response.blob();
            })
            .then(blob => {
              // Create a proper File object from the blob
              const file = new File([blob], productName || 'clothing-item.jpg', { type: 'image/jpeg' });
              
              // Set the clothing image with proper file object
              setClothingImage({ 
                file: file, 
                preview: clothingImage 
              });
              
              // Set product name for display
              setProductName(productName || '');
              
              // Set category based on product category
              if (productCategory) {
                if (productCategory.toLowerCase().includes('shirt') || 
                    productCategory.toLowerCase().includes('top') || 
                    productCategory.toLowerCase().includes('jacket') ||
                    productCategory.toLowerCase().includes('blazer')) {
                  setCategory('upper_body');
                } else if (productCategory.toLowerCase().includes('pant') || 
                           productCategory.toLowerCase().includes('bottom') ||
                           productCategory.toLowerCase().includes('skirt')) {
                  setCategory('lower_body');
                } else if (productCategory.toLowerCase().includes('dress')) {
                  setCategory('dresses');
                }
              }
              
              // Set garment description
              setGarmentDescription(productName || 'Clothing item for virtual try-on');
              setIsLoadingClothing(false);
            })
            .catch(error => {
              console.error('Error loading clothing image via proxy:', error);
              // Fallback: set without file object
              setClothingImage({ 
                file: null, 
                preview: clothingImage 
              });
              setProductName(productName || '');
              setGarmentDescription(productName || 'Clothing item for virtual try-on');
              setIsLoadingClothing(false);
            });
        } else {
          // Local image, fetch directly
          fetch(clothingImage)
            .then(response => response.blob())
            .then(blob => {
              // Create a proper File object from the blob
              const file = new File([blob], productName || 'clothing-item.jpg', { type: 'image/jpeg' });
              
              // Set the clothing image with proper file object
              setClothingImage({ 
                file: file, 
                preview: clothingImage 
              });
              
              // Set product name for display
              setProductName(productName || '');
              
              // Set category based on product category
              if (productCategory) {
                if (productCategory.toLowerCase().includes('shirt') || 
                    productCategory.toLowerCase().includes('top') || 
                    productCategory.toLowerCase().includes('jacket') ||
                    productCategory.toLowerCase().includes('blazer')) {
                  setCategory('upper_body');
                } else if (productCategory.toLowerCase().includes('pant') || 
                           productCategory.toLowerCase().includes('bottom') ||
                           productCategory.toLowerCase().includes('skirt')) {
                  setCategory('lower_body');
                } else if (productCategory.toLowerCase().includes('dress')) {
                  setCategory('dresses');
                }
              }
              
              // Set garment description
              setGarmentDescription(productName || 'Clothing item for virtual try-on');
              setIsLoadingClothing(false);
            })
            .catch(error => {
              console.error('Error loading local clothing image:', error);
              // Fallback: set without file object
              setClothingImage({ 
                file: null, 
                preview: clothingImage 
              });
              setProductName(productName || '');
              setGarmentDescription(productName || 'Clothing item for virtual try-on');
              setIsLoadingClothing(false);
            });
        }
        
        // Set product name for display
        setProductName(productName || '');
        
        // Set category based on product category
        if (productCategory) {
          if (productCategory.toLowerCase().includes('shirt') || 
              productCategory.toLowerCase().includes('top') || 
              productCategory.toLowerCase().includes('jacket') ||
              productCategory.toLowerCase().includes('blazer')) {
            setCategory('upper_body');
          } else if (productCategory.toLowerCase().includes('pant') || 
                     productCategory.toLowerCase().includes('skirt') ||
                     productCategory.toLowerCase().includes('bottom')) {
            setCategory('lower_body');
          } else if (productCategory.toLowerCase().includes('dress')) {
            setCategory('dresses');
          }
        }
        
        // Set garment description
        setGarmentDescription(productName || 'Clothing item for virtual try-on');
      }
    }
  }, [location.state]);

  // Convert file to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Remove the data URL prefix to get just the base64 string
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = (file, type) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (type === 'person') {
          setPersonImage({ file, preview: e.target.result });
        } else {
          setClothingImage({ file, preview: e.target.result });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e, type) => {
    e.preventDefault();
    setDragOver(prev => ({ ...prev, [type]: false }));
    const file = e.dataTransfer.files[0];
    handleImageUpload(file, type);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragEnter = (e, type) => {
    e.preventDefault();
    setDragOver(prev => ({ ...prev, [type]: true }));
  };

  const handleDragLeave = (e, type) => {
    e.preventDefault();
    setDragOver(prev => ({ ...prev, [type]: false }));
  };

  const processVirtualTryOn = async () => {
    if (!personImage || !clothingImage) return;
    
    // Validate that both images have valid file objects
    if (!personImage.file || !clothingImage.file) {
      setError('Both person and clothing images must have valid file objects. Please re-upload the images.');
      return;
    }
    
    setIsProcessing(true);
    setResultImage(null);
    setError(null);
    
    try {
      console.log('🔄 Starting virtual try-on process...');
      
      // Convert images to base64
      const humanImgBase64 = await fileToBase64(personImage.file);
      const garmImgBase64 = await fileToBase64(clothingImage.file);
      
      console.log('📷 Images converted to base64');
      
      // Prepare the payload
      const payload = {
        crop: false,
        seed: 42,
        steps: 30,
        category: category,
        force_dc: false,
        human_img: humanImgBase64,
        garm_img: garmImgBase64,
        mask_only: false,
        garment_des: garmentDescription || "Clothing item for virtual try-on"
      };

      console.log(`📤 Sending request to backend with category: ${payload.category}`);

      // Updated API endpoint - make sure this matches your backend
      const response = await fetch('http://localhost:5000/api/tryon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key':'SG_da866e235fbb5f2f',
          //'x-api-key': process.env.REACT_APP_SEGMIND_API_KEY || 'YOUR_SEGMIND_API_KEY_HERE' // <-- insert your API key here
        },
        body: JSON.stringify(payload)
      });

      console.log(`📥 Response status: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Response not ok:', errorText);
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      // Get the image blob from response
      const imageBlob = await response.blob();
      console.log('🖼️ Received image blob, size:', imageBlob.size, 'bytes');
      
      const imageUrl = URL.createObjectURL(imageBlob);
      setResultImage(imageUrl);
      
      console.log('✅ Virtual try-on completed successfully');
      
    } catch (err) {
      console.error('❌ Error processing virtual try-on:', err);
      
      // More detailed error messages
      if (err.message.includes('Failed to fetch')) {
        setError('Cannot connect to the backend server. Please make sure the Node.js server is running on port 5000.');
      } else if (err.message.includes('CORS')) {
        setError('CORS error: Backend server is not configured to accept requests from this domain.');
      } else if (err.message.includes('408') || err.message.includes('timeout')) {
        setError('Request timed out. The AI processing is taking longer than expected. Please try again.');
      } else if (err.message.includes('500')) {
        setError('Server error: There was an issue processing your request on the backend.');
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadResult = () => {
    if (resultImage) {
      const link = document.createElement('a');
      link.href = resultImage;
      link.download = 'virtual-tryon-result.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Test backend connection
  const testConnection = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/health');
      const data = await response.json();
      console.log('✅ Backend connection test:', data);
      setError(null);
      alert('Backend connection successful! ✅');
    } catch (err) {
      console.error('❌ Backend connection failed:', err);
      setError('Cannot connect to backend server. Make sure it is running on port 5000.');
      alert('❌ Backend connection failed. Check console for details.');
    }
  };

  const ImageUploadArea = ({ type, image, inputRef }) => (
    <div
      className={`vtryon-dropzone ${dragOver[type] ? 'is-dragover' : ''} ${image ? 'has-image' : ''}`}
      onDrop={(e) => handleDrop(e, type)}
      onDragOver={handleDragOver}
      onDragEnter={(e) => handleDragEnter(e, type)}
      onDragLeave={(e) => handleDragLeave(e, type)}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleImageUpload(e.target.files[0], type)}
        className="vtryon-file-input"
      />
      {image ? (
        <div className="vtryon-dropzone-preview">
          <img src={image.preview} alt={`${type} upload`} />
          <div className="vtryon-overlay">
            <Camera className="icon-md overlay-icon" />
            <p>Change Image</p>
          </div>
        </div>
      ) : (
        <div className="vtryon-dropzone-empty">
          <div className={`vtryon-dropzone-icon ${dragOver[type] ? 'is-dragover' : ''}`}>
            <Upload className="icon-lg" />
          </div>
          <h3 className="title">{type} Image</h3>
          <p className="hint">Drag & drop your {type === 'person' ? 'photo' : 'clothing item'} here, or click to browse</p>
          <p className="subhint">PNG, JPG up to 10MB</p>
        </div>
      )}
    </div>
  );

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--x', `${x}px`);
    e.currentTarget.style.setProperty('--y', `${y}px`);
  };

  return (
    <div className="vtryon-container">
      <div className="vtryon-inner">
        <div className="vtryon-back-wrap">
          <button onClick={() => navigate('/collection')} className="vtryon-back-btn">
            <ArrowLeft className="icon-sm" />
            <span>Back to Collection</span>
          </button>
        </div>

        <div className="vtryon-header">
          <div className="vtryon-badge">
            <Sparkles className="icon-lg badge-icon" />
          </div>
          <h1 className="vtryon-title">{productName ? `Try On: ${productName}` : 'Virtual Try-On Studio'}</h1>
          <p className="vtryon-desc">
            {productName
              ? `Experience how "${productName}" looks on you with AI-powered virtual fitting. Upload your photo to get started.`
              : 'Experience the future of fashion with AI-powered virtual fitting. Upload your photo and any clothing item to see how it looks on you instantly.'}
          </p>
          <button onClick={testConnection} className="vtryon-secondary-btn">Test Backend Connection</button>
        </div>

        <div className="vtryon-config">
          <div className="vtryon-card vtryon-config-card" onMouseMove={handleCardMouseMove}>
            <h3 className="vtryon-config-title">Try-On Settings</h3>
            <div className="vtryon-config-grid">
              <div className="vtryon-field">
                <label className="vtryon-label">Clothing Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="vtryon-select">
                  <option value="upper_body">Upper Body (Shirts, Jackets, Blazers)</option>
                  <option value="lower_body">Lower Body (Pants, Skirts)</option>
                  <option value="dresses">Dresses</option>
                </select>
              </div>
              <div className="vtryon-field">
                <label className="vtryon-label">Garment Description (Optional)</label>
                <input
                  type="text"
                  value={garmentDescription}
                  onChange={(e) => setGarmentDescription(e.target.value)}
                  placeholder="e.g., Blue formal shirt"
                  className="vtryon-input"
                />
              </div>
            </div>
          </div>
        </div>

        {productName && clothingImage && !isLoadingClothing && (
          <div className="vtryon-alert vtryon-alert-success">
            <div className="vtryon-alert-icon">✓</div>
            <div>
              <h4>Clothing Item Loaded</h4>
              <p>
                "{productName}" has been automatically loaded from your collection. You can now upload your photo and generate the virtual try-on.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="vtryon-alert vtryon-alert-error">
            <AlertTriangle className="icon-sm" />
            <div>
              <h4>Error</h4>
              <p>{error}</p>
            </div>
          </div>
        )}

        <div className="vtryon-grid">
          {/* Upload Areas */}
          <div className="vtryon-col">
            <div className="vtryon-card" onMouseMove={handleCardMouseMove}>
              <div className="vtryon-card-header">
                <div className="vtryon-card-icon vtryon-card-icon-blue">
                  <Image className="icon-sm" />
                </div>
                <h2>Your Photo</h2>
              </div>
              <div className="vtryon-upload-area">
                <ImageUploadArea type="person" image={personImage} inputRef={personInputRef} />
              </div>
            </div>
          </div>

          <div className="vtryon-col">
            <div className="vtryon-card" onMouseMove={handleCardMouseMove}>
              <div className="vtryon-card-header">
                <div className="vtryon-card-icon vtryon-card-icon-green">
                  <Image className="icon-sm" />
                </div>
                <div>
                  <h2>Clothing Item</h2>
                  {productName && <p className="muted">{productName}</p>}
                </div>
              </div>
              {isLoadingClothing ? (
                <div className="vtryon-upload-area vtryon-center">
                  <div className="text-center">
                    <div className="vtryon-spinner"></div>
                    <p className="muted">Loading clothing image...</p>
                  </div>
                </div>
              ) : (
                <div className="vtryon-upload-area">
                  <ImageUploadArea type="clothing" image={clothingImage} inputRef={clothingInputRef} />
                </div>
              )}
            </div>
          </div>

          {/* Result Area */}
          <div className="vtryon-col">
            <div className="vtryon-card" onMouseMove={handleCardMouseMove}>
              <div className="vtryon-card-header space-between">
                <div className="vtryon-card-header-left">
                  <div className="vtryon-card-icon vtryon-card-icon-purple">
                    <Zap className="icon-sm" />
                  </div>
                  <h2>Virtual Try-On Result</h2>
                </div>
                {resultImage && (
                  <button onClick={downloadResult} className="vtryon-icon-btn" title="Download Result">
                    <Download className="icon-sm" />
                  </button>
                )}
              </div>
              
              <div className="vtryon-result-area">
                {isProcessing ? (
                  <div className="vtryon-center vtryon-result-loading">
                    <div className="vtryon-loader">
                      <div className="vtryon-loader-ring"></div>
                      <Sparkles className="icon-sm vtryon-loader-icon" />
                    </div>
                    <p className="muted-strong">Creating your virtual try-on...</p>
                    <p className="muted small">This may take up to 60 seconds</p>
                  </div>
                ) : resultImage ? (
                  <div className="vtryon-result-image">
                    <img src={resultImage} alt="Virtual try-on result" />
                    <div className="vtryon-generated-badge">✨ Generated</div>
                  </div>
                ) : (
                  <div className="vtryon-center vtryon-result-empty">
                    <div className="vtryon-empty-thumb">
                      <Image className="icon-md" />
                    </div>
                    <p className="muted-strong">Your result will appear here</p>
                    <p className="muted small center">Upload both images and click "Generate Try-On" to see the magic happen</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="vtryon-actions">
          <button
            onClick={processVirtualTryOn}
            disabled={!personImage || !clothingImage || isProcessing || isLoadingClothing}
            className={`vtryon-primary-btn ${personImage && clothingImage && !isProcessing && !isLoadingClothing ? 'is-active' : 'is-disabled'}`}
          >
            {isProcessing ? (
              <span className="vtryon-processing"><span className="vtryon-processing-spinner"></span>Processing...</span>
            ) : (
              <span className="vtryon-btn-content"><Sparkles className="icon-sm" />Generate Virtual Try-On</span>
            )}
          </button>
          
          {(!personImage || !clothingImage) && <p className="muted small mt">Please upload both images to continue</p>}
          {isLoadingClothing && <p className="info small mt">Loading clothing image from collection...</p>}
        </div>

        <div className="vtryon-help">
          <div className="vtryon-help-card">
            <h3>Troubleshooting Connection Issues</h3>
            <div className="vtryon-help-body">
              <p><strong>1.</strong> Make sure your Node.js backend is running: <code>node server.js</code></p>
              <p><strong>2.</strong> Verify the backend is accessible at: <a href="http://localhost:5000/api/health" target="_blank" rel="noopener noreferrer">http://localhost:5000/api/health</a></p>
              <p><strong>3.</strong> Check browser console (F12) for any error messages</p>
              <p><strong>4.</strong> Ensure your API key is valid and has sufficient credits</p>
              <p><strong>5.</strong> Click "Test Backend Connection" button above to verify connectivity</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

