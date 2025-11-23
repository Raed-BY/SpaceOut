import express from 'express';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import multer from 'multer';
import fs from 'fs';
import path from 'path';

const router = express.Router();

// Ensure upload directory exists
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/\s+/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  }
});

// Increase file size limit to 50MB to prevent 413 errors
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

// Get all active products (public)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { isActive: true };
    
    if (category && category !== 'all') {
      const categoryDoc = await Category.findOne({ slug: category });
      if (categoryDoc) {
        query.categoryId = categoryDoc._id;
      }
    }
    
    let products = await Product.find(query)
      .populate('categoryId', 'name slug')
      .populate('sellerId', 'firstName lastName email')
      .sort({ createdAt: -1 });
    
    if (search) {
      products = products.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('categoryId', 'name slug')
      .populate('sellerId', 'firstName lastName email');
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create product (seller only) — supports multipart `image` field
router.post('/', authenticate, requireRole('seller'), upload.single('image'), async (req, res) => {
  try {
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : (req.body.imageUrl || null);

    const productData = {
      name: req.body.name,
      description: req.body.description || null,
      price: req.body.price,
      categoryId: req.body.categoryId || req.body.category_id,
      imageUrl,
      stock: req.body.stock || 0,
      isActive: typeof req.body.isActive !== 'undefined' ? req.body.isActive : true,
    };

    const product = new Product({
      ...productData,
      sellerId: req.user._id,
    });

    await product.save();
    await product.populate('categoryId', 'name slug');

    res.status(201).json(product);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(400).json({ error: error.message });
  }
});

// Update product (seller or admin)
router.put('/:id', authenticate, upload.single('image'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if user is seller of this product or admin
    if (product.sellerId.toString() !== req.user._id.toString() && !req.user.roles.includes('admin')) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Determine imageUrl: prefer uploaded file, otherwise accept imageUrl from body
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : (req.body.imageUrl || product.imageUrl);

    // Build update fields carefully and cast types where necessary
    const updates = {
      name: typeof req.body.name !== 'undefined' ? req.body.name : product.name,
      description: typeof req.body.description !== 'undefined' ? req.body.description : product.description,
      price: typeof req.body.price !== 'undefined' ? Number(req.body.price) : product.price,
      stock: typeof req.body.stock !== 'undefined' ? Number(req.body.stock) : product.stock,
      categoryId: req.body.categoryId || req.body.category_id || product.categoryId,
      imageUrl,
      isActive: typeof req.body.isActive !== 'undefined' ? req.body.isActive : product.isActive,
    };

    Object.assign(product, updates);
    await product.save();
    await product.populate('categoryId', 'name slug');

    res.json(product);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(400).json({ error: error.message || 'Failed to update product' });
  }
});

// Delete product (seller or admin)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Check if user is seller of this product or admin
    if (product.sellerId.toString() !== req.user._id.toString() && !req.user.roles.includes('admin')) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get seller's products
router.get('/seller/my-products', authenticate, requireRole('seller'), async (req, res) => {
  try {
    const products = await Product.find({ sellerId: req.user._id })
      .populate('categoryId', 'name slug')
      .sort({ createdAt: -1 });
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;


