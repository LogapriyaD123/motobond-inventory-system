import Product from '../models/Product.js';
import Roll from '../models/Roll.js';
import { aggregateRollsByProduct, attachInventoryMetrics } from '../utils/inventoryAggregator.js';

export async function listProducts(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      brand = '',
      stockStatus = 'all',
      includeInactive = 'false',
      page = 1,
      limit = 50,
    } = req.query;

    const filter = {};
    if (includeInactive !== 'true') {
      filter.isActive = true;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (brand && brand !== 'All') {
      filter.brand = brand;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { brand: regex }, { category: regex }];
    }

    const products = await Product.find(filter)
      .populate('vendors', 'name code city')
      .sort({ createdAt: -1, sku: 1 })
      .lean();

    const productIds = products.map((p) => p._id);
    const metricsMap = await aggregateRollsByProduct(productIds);
    let enriched = products.map((p) => attachInventoryMetrics(p, metricsMap));

    if (stockStatus === 'low_stock') {
      enriched = enriched.filter((p) => p.isLowStock);
    } else if (stockStatus === 'out_of_stock') {
      enriched = enriched.filter((p) => p.availableRollCount === 0);
    } else if (stockStatus === 'in_stock') {
      enriched = enriched.filter((p) => !p.isLowStock && p.availableRollCount > 0);
    }

    const total = enriched.length;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(500, Math.max(1, parseInt(limit, 10) || 50));
    const startIdx = (pageNum - 1) * limitNum;
    const items = enriched.slice(startIdx, startIdx + limitNum);

    const [categories, brands] = await Promise.all([
      Product.distinct('category'),
      Product.distinct('brand'),
    ]);

    res.json({
      items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
      filters: {
        categories: categories.sort(),
        brands: brands.sort(),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const product = await Product.findById(req.params.id)
      .populate('vendors', 'name code contactPerson email phone city')
      .lean();

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const metricsMap = await aggregateRollsByProduct([product._id]);
    const enriched = attachInventoryMetrics(product, metricsMap);

    const rolls = await Roll.find({ productId: product._id })
      .populate('vendorId', 'name code')
      .sort({ status: 1, remainingLength: -1, receivedAt: -1 })
      .lean();

    res.json({
      product: enriched,
      rolls,
    });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const {
      name,
      sku,
      category,
      widthMm,
      thicknessMm,
      brand,
      standardRollLength,
      purchasePrice,
      sellingPrice,
      minStockLevel,
      adhesiveType,
      temperatureResistance,
      description,
      vendors,
    } = req.body;

    if (!name?.trim() || !sku?.trim() || !category?.trim() || !brand?.trim()) {
      return res.status(400).json({ message: 'Name, SKU, category, and brand are required.' });
    }

    const existing = await Product.findOne({ sku: sku.trim().toUpperCase() });
    if (existing) {
      return res.status(409).json({ message: `A product with SKU "${sku.trim().toUpperCase()}" already exists.` });
    }

    const product = await Product.create({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      category: category.trim(),
      widthMm: Number(widthMm),
      thicknessMm: Number(thicknessMm),
      brand: brand.trim(),
      standardRollLength: Number(standardRollLength),
      purchasePrice: Number(purchasePrice),
      sellingPrice: Number(sellingPrice),
      minStockLevel: Number(minStockLevel ?? 100),
      adhesiveType: adhesiveType?.trim() || 'Modified Acrylic',
      temperatureResistance: temperatureResistance?.trim() || '-30°C to 150°C',
      description: description?.trim() || '',
      vendors: Array.isArray(vendors) ? vendors : [],
    });

    res.status(201).json({
      message: 'Product created successfully',
      product: attachInventoryMetrics(product.toObject(), new Map()),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    if (updates.sku) {
      updates.sku = updates.sku.trim().toUpperCase();
      const duplicate = await Product.findOne({ sku: updates.sku, _id: { $ne: id } });
      if (duplicate) {
        return res.status(409).json({ message: `SKU "${updates.sku}" is already assigned to another product.` });
      }
    }

    const numericFields = [
      'widthMm',
      'thicknessMm',
      'standardRollLength',
      'purchasePrice',
      'sellingPrice',
      'minStockLevel',
    ];
    for (const field of numericFields) {
      if (updates[field] !== undefined) {
        updates[field] = Number(updates[field]);
      }
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('vendors', 'name code city')
      .lean();

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const metricsMap = await aggregateRollsByProduct([product._id]);
    res.json({
      message: 'Product updated successfully',
      product: attachInventoryMetrics(product, metricsMap),
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleProductStatus(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !product.isActive;
    await product.save();

    res.json({
      message: `Product ${product.isActive ? 'activated' : 'deactivated'} successfully`,
      product,
    });
  } catch (err) {
    next(err);
  }
}
