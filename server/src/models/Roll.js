import mongoose from 'mongoose';

const rollSchema = new mongoose.Schema(
  {
    rollCode: {
      type: String,
      required: [true, 'Unique roll identification code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
      index: true,
    },
    originalLength: {
      type: Number,
      required: [true, 'Original roll length is required'],
      min: [0.1, 'Original roll length must be greater than 0'],
    },
    remainingLength: {
      type: Number,
      required: [true, 'Remaining length is required'],
      min: [0, 'Remaining length cannot be negative'],
    },
    unitPurchasePrice: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ['available', 'partially_used', 'depleted', 'damaged'],
      default: 'available',
      index: true,
    },
    batchNumber: {
      type: String,
      trim: true,
      default: '',
    },
    purchaseOrderNo: {
      type: String,
      trim: true,
      default: '',
    },
    rackLocation: {
      type: String,
      trim: true,
      default: 'Bay A-01',
    },
    damageReason: {
      type: String,
      trim: true,
      default: '',
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

rollSchema.index({ productId: 1, status: 1 });

export default mongoose.model('Roll', rollSchema);
