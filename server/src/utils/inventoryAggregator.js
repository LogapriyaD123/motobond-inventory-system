import Roll from '../models/Roll.js';

/**
 * Aggregates roll inventory metrics per productId.
 * Damaged and depleted rolls are strictly excluded from available counts, metres, and value.
 */
export async function aggregateRollsByProduct(productIds = null) {
  const matchStage = productIds ? { productId: { $in: productIds } } : {};

  const rows = await Roll.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$productId',
        availableRollCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $in: ['$status', ['available', 'partially_used']] },
                  { $gt: ['$remainingLength', 0] },
                ],
              },
              1,
              0,
            ],
          },
        },
        totalAvailableLength: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $in: ['$status', ['available', 'partially_used']] },
                  { $gt: ['$remainingLength', 0] },
                ],
              },
              '$remainingLength',
              0,
            ],
          },
        },
        totalOriginalAvailableLength: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $in: ['$status', ['available', 'partially_used']] },
                  { $gt: ['$remainingLength', 0] },
                ],
              },
              '$originalLength',
              0,
            ],
          },
        },
        inventoryValue: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $in: ['$status', ['available', 'partially_used']] },
                  { $gt: ['$remainingLength', 0] },
                  { $gt: ['$originalLength', 0] },
                ],
              },
              {
                $multiply: [
                  { $divide: ['$remainingLength', '$originalLength'] },
                  '$unitPurchasePrice',
                ],
              },
              0,
            ],
          },
        },
        damagedRollCount: {
          $sum: { $cond: [{ $eq: ['$status', 'damaged'] }, 1, 0] },
        },
        depletedRollCount: {
          $sum: { $cond: [{ $eq: ['$status', 'depleted'] }, 1, 0] },
        },
      },
    },
  ]);

  const map = new Map();
  for (const row of rows) {
    map.set(String(row._id), {
      availableRollCount: row.availableRollCount || 0,
      totalAvailableLength: Number((row.totalAvailableLength || 0).toFixed(2)),
      inventoryValue: Number((row.inventoryValue || 0).toFixed(2)),
      damagedRollCount: row.damagedRollCount || 0,
      depletedRollCount: row.depletedRollCount || 0,
    });
  }
  return map;
}

export function attachInventoryMetrics(product, metricsMap) {
  const stats = metricsMap.get(String(product._id)) || {
    availableRollCount: 0,
    totalAvailableLength: 0,
    inventoryValue: 0,
    damagedRollCount: 0,
    depletedRollCount: 0,
  };

  // Fallback value estimate using product purchasePrice if roll unitPurchasePrice was 0
  const computedValue =
    stats.inventoryValue > 0
      ? stats.inventoryValue
      : Number(
          ((stats.totalAvailableLength / (product.standardRollLength || 1)) * (product.purchasePrice || 0)).toFixed(2)
        );

  const isOutOfStock = product.isActive && stats.availableRollCount === 0;
  const isLowStock =
    product.isActive &&
    (stats.totalAvailableLength < (product.minStockLevel ?? 0) || stats.availableRollCount === 0);

  return {
    ...product,
    availableRollCount: stats.availableRollCount,
    totalAvailableLength: stats.totalAvailableLength,
    inventoryValue: computedValue,
    damagedRollCount: stats.damagedRollCount,
    depletedRollCount: stats.depletedRollCount,
    isOutOfStock,
    isLowStock,
  };
}
