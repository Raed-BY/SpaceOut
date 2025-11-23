import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
}, {
  timestamps: true,
});

// Ensure one cart item per user-product combination
cartItemSchema.index({ userId: 1, productId: 1 }, { unique: true });

export default mongoose.models.CartItem || mongoose.model('CartItem', cartItemSchema);


