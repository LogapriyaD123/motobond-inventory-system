import Vendor from '../models/Vendor.js';
import Product from '../models/Product.js';
import StockTransaction from '../models/StockTransaction.js';
import Roll from '../models/Roll.js';

export async function listVendors(req, res, next) {
  try {
    const { search = '', includeInactive = 'true' } = req.query;
    const filter = {};
    if (includeInactive !== 'true') filter.isActive = true;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { code: regex }, { contactPerson: regex }, { city: regex }];
    }

    const [vendors, purchaseAgg, rollAgg, products] = await Promise.all([
      Vendor.find(filter).sort({ code: 1 }).lean(),
      StockTransaction.aggregate([
        { $match: { type: 'receipt', vendorId: { $ne: null } } },
        {
          $group: {
            _id: '$vendorId',
            purchaseCount: { $sum: 1 },
            totalRollsSupplied: { $sum: '$quantityRolls' },
            totalMetresSupplied: { $sum: '$lengthMetres' },
            totalSpend: { $sum: '$totalAmount' },
            lastPurchaseDate: { $max: '$createdAt' },
            distinctProducts: { $addToSet: '$productId' },
          },
        },
      ]),
      Roll.aggregate([
        {
          $group: {
            _id: '$vendorId',
            activeRollsCount: {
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
          },
        },
      ]),
      Product.find({}, { _id: 1, name: 1, sku: 1, vendors: 1 }).lean(),
    ]);

    const purchaseMap = new Map(purchaseAgg.map((a) => [String(a._id), a]));
    const activeRollMap = new Map(rollAgg.map((r) => [String(r._id), r.activeRollsCount]));

    const enriched = vendors.map((v) => {
      const stats = purchaseMap.get(String(v._id));
      const linkedProducts = products.filter((p) =>
        (p.vendors || []).some((vid) => String(vid) === String(v._id))
      );

      return {
        ...v,
        purchaseCount: stats?.purchaseCount || 0,
        totalRollsSupplied: stats?.totalRollsSupplied || 0,
        totalMetresSupplied: Number((stats?.totalMetresSupplied || 0).toFixed(2)),
        totalSpend: Number((stats?.totalSpend || 0).toFixed(2)),
        lastPurchaseDate: stats?.lastPurchaseDate || null,
        distinctProductCount: Math.max(linkedProducts.length, stats?.distinctProducts?.length || 0),
        activeRollsInStock: activeRollMap.get(String(v._id)) || 0,
      };
    });

    res.json({ vendors: enriched });
  } catch (err) {
    next(err);
  }
}

export async function getVendorDetails(req, res, next) {
  try {
    const vendor = await Vendor.findById(req.params.id).lean();
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const [purchaseHistory, sourcedProducts] = await Promise.all([
      StockTransaction.find({ vendorId: vendor._id, type: 'receipt' })
        .populate('productId', 'name sku category widthMm standardRollLength')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Product.find({ vendors: vendor._id }, 'name sku category widthMm thicknessMm brand purchasePrice standardRollLength isActive')
        .sort({ sku: 1 })
        .lean(),
    ]);

    res.json({
      vendor,
      purchaseHistory,
      sourcedProducts,
    });
  } catch (err) {
    next(err);
  }
}

export async function createVendor(req, res, next) {
  try {
    const { name, code, contactPerson, email, phone, address, city, gstNumber, leadTimeDays, notes } = req.body;
    if (!name?.trim() || !contactPerson?.trim() || !email?.trim() || !phone?.trim() || !address?.trim()) {
      return res.status(400).json({ message: 'Name, contact person, email, phone, and address are required.' });
    }

    const count = await Vendor.countDocuments();
    const vendorCode = (code?.trim() || `VND-${String(count + 1).padStart(3, '0')}`).toUpperCase();

    const exists = await Vendor.findOne({ code: vendorCode });
    if (exists) {
      return res.status(409).json({ message: `Vendor code "${vendorCode}" already exists.` });
    }

    const vendor = await Vendor.create({
      name: name.trim(),
      code: vendorCode,
      contactPerson: contactPerson.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: address.trim(),
      city: city?.trim() || '',
      gstNumber: gstNumber?.trim().toUpperCase() || '',
      leadTimeDays: Number(leadTimeDays || 5),
      notes: notes?.trim() || '',
    });

    res.status(201).json({ message: 'Vendor created successfully', vendor });
  } catch (err) {
    next(err);
  }
}

export async function updateVendor(req, res, next) {
  try {
    const updates = { ...req.body };
    if (updates.code) {
      updates.code = updates.code.trim().toUpperCase();
      const dup = await Vendor.findOne({ code: updates.code, _id: { $ne: req.params.id } });
      if (dup) {
        return res.status(409).json({ message: `Vendor code "${updates.code}" already exists.` });
      }
    }

    const vendor = await Vendor.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    res.json({ message: 'Vendor updated successfully', vendor });
  } catch (err) {
    next(err);
  }
}
