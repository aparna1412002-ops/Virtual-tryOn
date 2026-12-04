const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Health check endpoint
app.get('/', (req, res) => {
  res.send('Backend is running. Try GET /api/health');
});
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Backend server is running',
    timestamp: new Date().toISOString()
  });
});

// Proxy endpoint for CORS issues
app.get('/api/proxy-image', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ error: 'URL parameter is required' });
    }

    const response = await axios.get(url, { responseType: 'arraybuffer' });
    const contentType = response.headers['content-type'] || 'image/jpeg';
    res.set('Content-Type', contentType);
    res.send(Buffer.from(response.data));
  } catch (error) {
    console.error('Proxy error:', error);
    const status = error.response?.status || 500;
    res.status(status).json({ error: 'Internal server error' });
  }
});

// Virtual Try-On endpoint
// Real try-on using Segmind Try-On Diffusion
// Docs example payload:
// {
//   "outfit_image": "<base64_or_url_string>",
//   "model_image": "<base64_or_url_string>",
//   "model_mask": "<base64_or_url_string>",
//   "gender": "woman",
//   "nationality": "indian",
//   "location": "garden",
//   "prompt_clothing": "blue shirt, stripes",
//   "seed": 42,
//   "image_format": "png",
//   "image_quality": 90,
//   "base64": false
// }
const path = require('path');

app.get('/api/tryon', (req,res) => {
  res.sendFile(path.join(__dirname, 'harsh.html'));
});

app.post('/api/tryon', async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey || apiKey === 'YOUR_SEGMIND_API_KEY_HERE') {
      return res.status(401).json({ error: 'Valid Segmind API key is required. Please add your API key.' });
    }

    // Accept inputs from existing frontend fields
    const { human_img, garm_img, garment_des, gender, nationality, location } = req.body;
    if (!human_img || !garm_img) {
      return res.status(400).json({ error: 'Missing human_img or garm_img' });
    }

    // Ensure payload uses raw base64 strings (no data URL prefix)
    const stripPrefix = (s) => (s.includes(',') ? s.split(',')[1] : s);

    const segmindPayload = {
      outfit_image: stripPrefix(garm_img),
      model_image: stripPrefix(human_img),
      gender: gender || 'woman',
      nationality: nationality || 'indian',
      location: location || 'studio',
      prompt_clothing: garment_des || '',
      seed: 42,
      image_format: 'png',
      image_quality: 90,
      base64: true
    };

    const response = await axios.post(
      'https://api.segmind.com/v1/try-on-diffusion',
      segmindPayload,
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'x-api-key': apiKey,
        },
        responseType: 'json'
      }
    );

    // Decode base64 image from JSON response and return as PNG
    const json = response.data;
    const b64 = json.image || json.output || json.data;
    if (!b64) {
      return res.status(500).json({ error: 'No image in response' });
    }
    const buf = Buffer.from(b64, 'base64');
    res.set('Content-Type', 'image/png');
    res.send(buf);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data;
    const msg = typeof data === 'string' ? data : (data?.error || error.message);
    console.error('❌ Try-on error:', status, msg);
    res.status(status).send(msg);
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
});