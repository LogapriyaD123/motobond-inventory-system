import mongoose from 'mongoose';

const stockTransactionSchema = new mongoose.Schema(
  {
    transactionCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['receipt', 'cut', 'adjustment'],
      required: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    rollId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roll',
      default: null,
      index: true,
    },
    rollIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Roll',
      },
    ],
    rollCodes: [
      {
        type: String,
      },
    ],
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      default: null,
      index: true,
    },
    quantityRolls: {
      type: Number,
      default: 1,
      min: 0,
    },
    lengthMetres: {
      type: Number,
      required: true,
      min: 0,
    },
    previousRollLength: {
      type: Number,
      default: null,
    },
    newRollLength: {
      type: Number,
      default: null,
    },
    unitPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    purchaseOrderNo: {
      type: String,
      trim: true,
      default: '',
    },
    jobReference: {
      type: String,
      trim: true,
      default: '',
    },
    performedBy: {
      type: String,
      trim: true,
      default: 'Shop Floor Operator',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

stockTransactionSchema.index({ createdAt: -1 });

export default mongoose.model('StockTransaction', stockTransactionSchema);
