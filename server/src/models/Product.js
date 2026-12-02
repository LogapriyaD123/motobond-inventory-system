import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      index: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Tape category is required'],
      trim: true,
      index: true,
    },
    widthMm: {
      type: Number,
      required: [true, 'Width (mm) is required'],
      min: [1, 'Width must be at least 1 mm'],
    },
    thicknessMm: {
      type: Number,
      required: [true, 'Thickness (mm) is required'],
      min: [0.01, 'Thickness must be positive'],
    },
    brand: {
      type: String,
      required: [true, 'Brand/Manufacturer is required'],
      trim: true,
      index: true,
    },
    standardRollLength: {
      type: Number,
      required: [true, 'Standard roll length (m) is required'],
      min: [1, 'Standard roll length must be at least 1 metre'],
    },
    purchasePrice: {
      type: Number,
      required: [true, 'Purchase price per roll is required'],
      min: [0, 'Purchase price cannot be negative'],
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price per roll is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    minStockLevel: {
      type: Number,
      required: [true, 'Minimum stock level (m) is required'],
      min: [0, 'Minimum stock level cannot be negative'],
      default: 150,
    },
    adhesiveType: {
      type: String,
      trim: true,
      default: 'Modified Acrylic',
    },
    temperatureResistance: {
      type: String,
      trim: true,
      default: '-30°C to 150°C',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    vendors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
      },
    ],
  },
  {
    timestamps: true,
  }
);

productSchema.index({ name: 'text', sku: 'text', brand: 'text', category: 'text' });

export default mongoose.model('Product', productSchema);
