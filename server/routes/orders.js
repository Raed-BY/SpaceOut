import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import CartItem from '../models/CartItem.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get user's orders
router.get('/my-orders', authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate('items.productId', 'name imageUrl')
      .populate('items.sellerId', 'firstName lastName')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create order from cart
router.post('/create-from-cart', authenticate, async (req, res) => {
  try {
    const cartItems = await CartItem.find({ userId: req.user._id })
      .populate('productId');
    
    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }
    
    let totalAmount = 0;
    const orderItems = [];
    
    for (const cartItem of cartItems) {
      const product = await Product.findById(cartItem.productId);
      if (!product || product.stock < cartItem.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product?.name}` });
      }
      
      const itemTotal = product.price * cartItem.quantity;
      totalAmount += itemTotal;
      
      orderItems.push({
        productId: product._id,
        sellerId: product.sellerId,
        quantity: cartItem.quantity,
        priceAtPurchase: product.price,
      });
      
      // Update stock
      product.stock -= cartItem.quantity;
      await product.save();
    }
    
    const order = new Order({
      userId: req.user._id,
      totalAmount,
      items: orderItems,
      status: 'pending',
      ...req.body,
    });
    
    await order.save();
    
    // Clear cart
    await CartItem.deleteMany({ userId: req.user._id });
    
    await order.populate('items.productId', 'name imageUrl');
    await order.populate('items.sellerId', 'firstName lastName');
    
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all orders (admin only)
router.get('/all', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'firstName lastName email')
      .populate('items.productId', 'name imageUrl')
      .populate('items.sellerId', 'firstName lastName')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get seller's orders
router.get('/seller/my-orders', authenticate, requireRole('seller'), async (req, res) => {
  try {
    const orders = await Order.find({ 'items.sellerId': req.user._id })
      .populate('userId', 'firstName lastName email')
      .populate('items.productId', 'name imageUrl')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;


