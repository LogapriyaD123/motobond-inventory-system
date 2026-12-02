import Product from '../models/Product.js';
import Vendor from '../models/Vendor.js';
import Roll from '../models/Roll.js';
import StockTransaction from '../models/StockTransaction.js';
import { aggregateRollsByProduct, attachInventoryMetrics } from '../utils/inventoryAggregator.js';

export async function getDashboardSummary(req, res, next) {
  try {
    const [products, activeVendorsCount, totalVendorsCount, damagedStats, recentMovements] = await Promise.all([
      Product.find({}).populate('vendors', 'name code').lean(),
      Vendor.countDocuments({ isActive: true }),
      Vendor.countDocuments({}),
      Roll.aggregate([
        { $match: { status: 'damaged' } },
        {
          $group: {
            _id: null,
            damagedRollsCount: { $sum: 1 },
            damagedMetresExcluded: { $sum: '$remainingLength' },
          },
        },
      ]),
      StockTransaction.find({})
        .populate('productId', 'name sku category')
        .populate('vendorId', 'name code')
        .populate('rollId', 'rollCode remainingLength status')
        .sort({ createdAt: -1 })
        .limit(12)
        .lean(),
    ]);

    const metricsMap = await aggregateRollsByProduct();
    const enrichedProducts = products.map((p) => attachInventoryMetrics(p, metricsMap));

    const activeProducts = enrichedProducts.filter((p) => p.isActive);
    const totalAvailableRolls = activeProducts.reduce((sum, p) => sum + p.availableRollCount, 0);
    const totalAvailableMetres = Number(
      activeProducts.reduce((sum, p) => sum + p.totalAvailableLength, 0).toFixed(2)
    );
    const totalInventoryValue = Number(
      activeProducts.reduce((sum, p) => sum + p.inventoryValue, 0).toFixed(2)
    );

    const lowStockProducts = activeProducts
      .filter((p) => p.isLowStock)
      .sort((a, b) => {
        const ratioA = a.minStockLevel > 0 ? a.totalAvailableLength / a.minStockLevel : 1;
        const ratioB = b.minStockLevel > 0 ? b.totalAvailableLength / b.minStockLevel : 1;
        return ratioA - ratioB;
      });

    const outOfStockCount = lowStockProducts.filter((p) => p.availableRollCount === 0).length;

    const categoryMap = new Map();
    for (const p of activeProducts) {
      const existing = categoryMap.get(p.category) || {
        category: p.category,
        productCount: 0,
        availableRolls: 0,
        totalMetres: 0,
        inventoryValue: 0,
        lowStockCount: 0,
      };
      existing.productCount += 1;
      existing.availableRolls += p.availableRollCount;
      existing.totalMetres = Number((existing.totalMetres + p.totalAvailableLength).toFixed(2));
      existing.inventoryValue = Number((existing.inventoryValue + p.inventoryValue).toFixed(2));
      if (p.isLowStock) existing.lowStockCount += 1;
      categoryMap.set(p.category, existing);
    }

    res.json({
      metrics: {
        totalProducts: activeProducts.length,
        totalCatalogProducts: products.length,
        totalAvailableRolls,
        totalAvailableMetres,
        totalInventoryValue,
        lowStockCount: lowStockProducts.length,
        outOfStockCount,
        activeVendorsCount,
        totalVendorsCount,
        damagedRollsCount: damagedStats[0]?.damagedRollsCount || 0,
        damagedMetresExcluded: Number((damagedStats[0]?.damagedMetresExcluded || 0).toFixed(2)),
      },
      lowStockProducts,
      recentMovements,
      categoryBreakdown: Array.from(categoryMap.values()).sort((a, b) => b.inventoryValue - a.inventoryValue),
    });
  } catch (err) {
    next(err);
  }
}
