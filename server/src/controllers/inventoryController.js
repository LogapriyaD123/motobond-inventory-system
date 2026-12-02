import Product from '../models/Product.js';
import Vendor from '../models/Vendor.js';
import Roll from '../models/Roll.js';
import StockTransaction from '../models/StockTransaction.js';
import { generateRollCodes, generateTransactionCode } from '../utils/idGenerator.js';
import { aggregateRollsByProduct, attachInventoryMetrics } from '../utils/inventoryAggregator.js';

export async function listRolls(req, res, next) {
  try {
    const { productId, status, usableOnly = 'false', search = '' } = req.query;
    const filter = {};

    if (productId) filter.productId = productId;
    if (usableOnly === 'true') {
      filter.status = { $in: ['available', 'partially_used'] };
      filter.remainingLength = { $gt: 0 };
    } else if (status && status !== 'all') {
      filter.status = status;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ rollCode: regex }, { batchNumber: regex }, { purchaseOrderNo: regex }];
    }

    const rolls = await Roll.find(filter)
      .populate('productId', 'name sku category widthMm thicknessMm standardRollLength')
      .populate('vendorId', 'name code')
      .sort({ receivedAt: -1, rollCode: 1 })
      .limit(300)
      .lean();

    res.json({ rolls });
  } catch (err) {
    next(err);
  }
}

export async function receiveStock(req, res, next) {
  try {
    const {
      productId,
      vendorId,
      rollCount,
      lengthPerRoll,
      unitPurchasePrice,
      purchaseOrderNo = '',
      batchNumber = '',
      rackLocation = 'Bay A-01',
      performedBy = 'Stores Receiving Desk',
      notes = '',
    } = req.body;

    const count = parseInt(rollCount, 10);
    const length = Number(lengthPerRoll);

    if (!productId || !vendorId) {
      return res.status(400).json({ message: 'Product and Vendor are required.' });
    }
    if (!Number.isInteger(count) || count < 1 || count > 500) {
      return res.status(400).json({ message: 'Number of rolls must be an integer between 1 and 500.' });
    }
    if (!Number.isFinite(length) || length <= 0) {
      return res.status(400).json({ message: 'Length per roll must be greater than 0 metres.' });
    }

    const [product, vendor] = await Promise.all([
      Product.findById(productId),
      Vendor.findById(vendorId),
    ]);

    if (!product) return res.status(404).json({ message: 'Selected tape product not found.' });
    if (!product.isActive) return res.status(400).json({ message: 'Cannot add stock to a deactivated product.' });
    if (!vendor) return res.status(404).json({ message: 'Selected vendor not found.' });

    const pricePerRoll =
      unitPurchasePrice !== undefined && unitPurchasePrice !== ''
        ? Number(unitPurchasePrice)
        : product.purchasePrice;

    if (!Number.isFinite(pricePerRoll) || pricePerRoll < 0) {
      return res.status(400).json({ message: 'Purchase price must be a valid non-negative number.' });
    }

    const rollCodes = await generateRollCodes(count);
    const poNumber = purchaseOrderNo.trim() || `PO-MB-${Date.now().toString().slice(-6)}`;
    const batch = batchNumber.trim() || `BATCH-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`;

    const rollDocs = rollCodes.map((rollCode) => ({
      rollCode,
      productId: product._id,
      vendorId: vendor._id,
      originalLength: length,
      remainingLength: length,
      unitPurchasePrice: pricePerRoll,
      status: 'available',
      batchNumber: batch,
      purchaseOrderNo: poNumber,
      rackLocation: rackLocation.trim() || 'Bay A-01',
      receivedAt: new Date(),
    }));

    const createdRolls = await Roll.insertMany(rollDocs);

    // Track vendor on product so multi-vendor sourcing is always maintained
    await Product.findByIdAndUpdate(product._id, {
      $addToSet: { vendors: vendor._id },
    });

    const totalAddedLength = Number((count * length).toFixed(2));
    const totalAmount = Number((count * pricePerRoll).toFixed(2));
    const transactionCode = await generateTransactionCode();

    const transaction = await StockTransaction.create({
      transactionCode,
      type: 'receipt',
      productId: product._id,
      rollId: createdRolls[0]._id,
      rollIds: createdRolls.map((r) => r._id),
      rollCodes,
      vendorId: vendor._id,
      quantityRolls: count,
      lengthMetres: totalAddedLength,
      previousRollLength: 0,
      newRollLength: length,
      unitPrice: pricePerRoll,
      totalAmount,
      purchaseOrderNo: poNumber,
      performedBy: performedBy.trim() || 'Stores Receiving Desk',
      notes: notes.trim() || `Received ${count} roll(s) x ${length}m from ${vendor.name}`,
    });

    const updatedProductDoc = await Product.findById(product._id).populate('vendors', 'name code city').lean();
    const metricsMap = await aggregateRollsByProduct([product._id]);

    res.status(201).json({
      message: `Added ${count} roll(s) (${totalAddedLength}m) to ${product.name}`,
      createdRolls,
      transaction,
      product: attachInventoryMetrics(updatedProductDoc, metricsMap),
    });
  } catch (err) {
    next(err);
  }
}

export async function cutTape(req, res, next) {
  try {
    const {
      rollId,
      cutLength,
      jobReference = '',
      performedBy = 'Shop Floor Operator',
      notes = '',
    } = req.body;

    const requestedCut = Number(cutLength);
    if (!rollId) {
      return res.status(400).json({ message: 'Please select a specific roll to cut.' });
    }
    if (!Number.isFinite(requestedCut) || requestedCut <= 0) {
      return res.status(400).json({ message: 'Cutting length must be greater than 0 metres.' });
    }

    const existingRoll = await Roll.findById(rollId);
    if (!existingRoll) {
      return res.status(404).json({ message: 'Selected roll not found.' });
    }
    if (existingRoll.status === 'damaged') {
      return res.status(400).json({
        message: `Roll ${existingRoll.rollCode} is marked damaged/unusable and cannot be cut.`,
      });
    }
    if (existingRoll.status === 'depleted' || existingRoll.remainingLength <= 0) {
      return res.status(400).json({
        message: `Roll ${existingRoll.rollCode} is already depleted (0m remaining).`,
      });
    }
    if (requestedCut > existingRoll.remainingLength) {
      return res.status(400).json({
        message: `Cannot cut ${requestedCut}m. Roll ${existingRoll.rollCode} only has ${existingRoll.remainingLength}m remaining.`,
      });
    }

    const previousLength = existingRoll.remainingLength;
    const newRemaining = Number((previousLength - requestedCut).toFixed(2));
    const newStatus = newRemaining <= 0 ? 'depleted' : 'partially_used';

    // Atomic conditional update to prevent concurrent over-cutting
    const updatedRoll = await Roll.findOneAndUpdate(
      {
        _id: existingRoll._id,
        status: { $in: ['available', 'partially_used'] },
        remainingLength: { $gte: requestedCut },
      },
      {
        $set: {
          remainingLength: newRemaining,
          status: newStatus,
        },
      },
      { new: true }
    ).populate('vendorId', 'name code');

    if (!updatedRoll) {
      return res.status(409).json({
        message: 'Roll availability changed concurrently. Please refresh and verify remaining length.',
      });
    }

    const product = await Product.findById(updatedRoll.productId).populate('vendors', 'name code city').lean();
    const costPerMetre =
      updatedRoll.originalLength > 0
        ? (updatedRoll.unitPurchasePrice || product?.purchasePrice || 0) / updatedRoll.originalLength
        : 0;

    const transactionCode = await generateTransactionCode();
    const transaction = await StockTransaction.create({
      transactionCode,
      type: 'cut',
      productId: updatedRoll.productId,
      rollId: updatedRoll._id,
      rollIds: [updatedRoll._id],
      rollCodes: [updatedRoll.rollCode],
      vendorId: updatedRoll.vendorId?._id || updatedRoll.vendorId,
      quantityRolls: 1,
      lengthMetres: requestedCut,
      previousRollLength: previousLength,
      newRollLength: newRemaining,
      unitPrice: Number(costPerMetre.toFixed(2)),
      totalAmount: Number((costPerMetre * requestedCut).toFixed(2)),
      jobReference: jobReference.trim() || 'SHOP-CUT',
      performedBy: performedBy.trim() || 'Shop Floor Operator',
      notes:
        notes.trim() ||
        `Cut ${requestedCut}m from roll ${updatedRoll.rollCode}. Remaining length: ${newRemaining}m.`,
    });

    const metricsMap = await aggregateRollsByProduct([updatedRoll.productId]);

    res.json({
      message: `Cut ${requestedCut}m from ${updatedRoll.rollCode}. Remaining length: ${newRemaining}m.`,
      roll: updatedRoll,
      transaction,
      product: product ? attachInventoryMetrics(product, metricsMap) : null,
    });
  } catch (err) {
    next(err);
  }
}

export async function adjustRollStatus(req, res, next) {
  try {
    const { rollId, action, damageReason = '', performedBy = 'Quality Inspector', notes = '' } = req.body;

    if (!rollId || !['mark_damaged', 'restore_usable'].includes(action)) {
      return res.status(400).json({ message: 'Valid rollId and action (mark_damaged or restore_usable) are required.' });
    }

    const roll = await Roll.findById(rollId);
    if (!roll) return res.status(404).json({ message: 'Roll not found.' });

    const previousLength = roll.remainingLength;

    if (action === 'mark_damaged') {
      if (roll.status === 'damaged') {
        return res.status(400).json({ message: `Roll ${roll.rollCode} is already marked as damaged.` });
      }
      roll.status = 'damaged';
      roll.damageReason = damageReason.trim() || 'Damaged / unusable stock excluded from inventory';
      await roll.save();

      const transaction = await StockTransaction.create({
        transactionCode: await generateTransactionCode(),
        type: 'adjustment',
        productId: roll.productId,
        rollId: roll._id,
        rollIds: [roll._id],
        rollCodes: [roll.rollCode],
        vendorId: roll.vendorId,
        quantityRolls: 1,
        lengthMetres: previousLength,
        previousRollLength: previousLength,
        newRollLength: 0,
        jobReference: 'QC-DAMAGE',
        performedBy: performedBy.trim() || 'Quality Inspector',
        notes: notes.trim() || `Marked damaged (${roll.damageReason}). Excluded ${previousLength}m from available stock.`,
      });

      const metricsMap = await aggregateRollsByProduct([roll.productId]);
      const product = await Product.findById(roll.productId).lean();

      return res.json({
        message: `Roll ${roll.rollCode} marked damaged and excluded from available inventory.`,
        roll,
        transaction,
        product: product ? attachInventoryMetrics(product, metricsMap) : null,
      });
    }

    // restore_usable
    if (roll.status !== 'damaged') {
      return res.status(400).json({ message: 'Only damaged rolls can be restored to usable inventory.' });
    }
    if (roll.remainingLength <= 0) {
      roll.status = 'depleted';
    } else {
      roll.status = roll.remainingLength < roll.originalLength ? 'partially_used' : 'available';
    }
    roll.damageReason = '';
    await roll.save();

    const transaction = await StockTransaction.create({
      transactionCode: await generateTransactionCode(),
      type: 'adjustment',
      productId: roll.productId,
      rollId: roll._id,
      rollIds: [roll._id],
      rollCodes: [roll.rollCode],
      vendorId: roll.vendorId,
      quantityRolls: 1,
      lengthMetres: roll.remainingLength,
      previousRollLength: 0,
      newRollLength: roll.remainingLength,
      jobReference: 'QC-RESTORE',
      performedBy: performedBy.trim() || 'Quality Inspector',
      notes: notes.trim() || `Restored roll ${roll.rollCode} (${roll.remainingLength}m) to usable inventory.`,
    });

    const metricsMap = await aggregateRollsByProduct([roll.productId]);
    const product = await Product.findById(roll.productId).lean();

    return res.json({
      message: `Roll ${roll.rollCode} restored to usable inventory.`,
      roll,
      transaction,
      product: product ? attachInventoryMetrics(product, metricsMap) : null,
    });
  } catch (err) {
    next(err);
  }
}

export async function listTransactions(req, res, next) {
  try {
    const { type = 'all', productId = '', vendorId = '', search = '', page = 1, limit = 50 } = req.query;
    const filter = {};

    if (type && type !== 'all') filter.type = type;
    if (productId) filter.productId = productId;
    if (vendorId) filter.vendorId = vendorId;

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const matchingProducts = await Product.find({ $or: [{ name: regex }, { sku: regex }] }, { _id: 1 }).lean();
      const matchingProductIds = matchingProducts.map((p) => p._id);

      filter.$or = [
        { transactionCode: regex },
        { rollCodes: regex },
        { purchaseOrderNo: regex },
        { jobReference: regex },
        { performedBy: regex },
        { notes: regex },
        ...(matchingProductIds.length ? [{ productId: { $in: matchingProductIds } }] : []),
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));

    const [total, items] = await Promise.all([
      StockTransaction.countDocuments(filter),
      StockTransaction.find(filter)
        .populate('productId', 'name sku category widthMm thicknessMm')
        .populate('vendorId', 'name code')
        .populate('rollId', 'rollCode originalLength remainingLength status')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    res.json({
      items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
}
