import Product from '../models/Product.js';
import Vendor from '../models/Vendor.js';
import Roll from '../models/Roll.js';
import StockTransaction from '../models/StockTransaction.js';
import Enquiry from '../models/Enquiry.js';

const VENDORS_DATA = [
  {
    name: 'Apex Adhesive Technologies Pvt Ltd',
    code: 'VND-001',
    contactPerson: 'Rajesh Kulkarni',
    email: 'supply@apexadhesives.in',
    phone: '+91 44 2625 8410',
    address: 'Plot 42, Ambattur Industrial Estate, Chennai, TN 600058',
    city: 'Chennai',
    gstNumber: '33AAACA4821K1Z5',
    leadTimeDays: 3,
    notes: 'Primary supplier for VHB-grade acrylic foam and exterior trim tapes.',
  },
  {
    name: 'Nippon AutoTape Converters',
    code: 'VND-002',
    contactPerson: 'Kenji Takahashi',
    email: 'orders@nipponautotape.co.jp',
    phone: '+91 20 6712 3900',
    address: 'Sector 7, Chakan MIDC Phase II, Pune, MH 410501',
    city: 'Pune',
    gstNumber: '27AAACN9012B1Z2',
    leadTimeDays: 5,
    notes: 'High-precision PET and heat-resistant masking tapes for OEM paint shops.',
  },
  {
    name: 'AutoStick Polymers India',
    code: 'VND-003',
    contactPerson: 'Meenakshi Sundaram',
    email: 'b2b@autostickpolymers.com',
    phone: '+91 80 4119 7230',
    address: '18B Bommasandra Industrial Area, Bengaluru, KA 560099',
    city: 'Bengaluru',
    gstNumber: '29AABCA7714M1Z8',
    leadTimeDays: 4,
    notes: 'Specialists in wire harness fleece tapes and NVH dampening rolls.',
  },
  {
    name: 'Vanguard Industrial Films',
    code: 'VND-004',
    contactPerson: 'Vikramaditya Rao',
    email: 'dispatch@vanguardfilms.in',
    phone: '+91 124 409 8812',
    address: 'Plot 119, IMT Manesar Sector 8, Gurugram, HR 122051',
    city: 'Gurugram',
    gstNumber: '06AAACV3329D1Z1',
    leadTimeDays: 3,
    notes: 'Surface protection films and temporary paint transit masking rolls.',
  },
  {
    name: 'Kansai Bond Solutions',
    code: 'VND-005',
    contactPerson: 'Ananya Deshmukh',
    email: 'sales@kansaibond.com',
    phone: '+91 22 2834 6511',
    address: 'TTC Industrial Area, Mahape, Navi Mumbai, MH 400710',
    city: 'Navi Mumbai',
    gstNumber: '27AAACK5501R1Z9',
    leadTimeDays: 6,
    notes: 'Structural bonding and EV thermal-conductive acrylic tapes.',
  },
  {
    name: 'PolyShield Automotive Materials',
    code: 'VND-006',
    contactPerson: 'Suresh Babu N',
    email: 'procurement@polyshieldauto.in',
    phone: '+91 44 2250 1984',
    address: 'SIDCO Industrial Estate, Sriperumbudur, TN 602105',
    city: 'Sriperumbudur',
    gstNumber: '33AABCP8190L1Z4',
    leadTimeDays: 2,
    notes: 'Rapid JIT supplier for Tier-1 branding carrier and die-cut tapes.',
  },
  {
    name: 'EuroTack Specialty Tapes',
    code: 'VND-007',
    contactPerson: 'Lukas Weber',
    email: 'india.desk@eurotack.de',
    phone: '+91 20 2747 5120',
    address: 'Bhosari Industrial Estate, Pimpri-Chinchwad, Pune, MH 411026',
    city: 'Pune',
    gstNumber: '27AAACE1182H1Z7',
    leadTimeDays: 7,
    notes: 'European-spec EMI copper/aluminum shielding and polyimide high-temp tapes.',
  },
  {
    name: 'Deccan Polymer Coatings',
    code: 'VND-008',
    contactPerson: 'Praveen Reddy',
    email: 'trade@deccanpolymers.in',
    phone: '+91 40 2307 6645',
    address: 'IDA Jeedimetla Phase IV, Hyderabad, TS 500055',
    city: 'Hyderabad',
    gstNumber: '36AABCD6210Q1Z3',
    leadTimeDays: 4,
    notes: 'Bulk double-sided tissue and solvent acrylic laminating tapes.',
  },
  {
    name: 'Bharat Technical Tapes Ltd',
    code: 'VND-009',
    contactPerson: 'Harish Malhotra',
    email: 'orders@bharattapes.co.in',
    phone: '+91 11 4562 9100',
    address: 'Okhla Industrial Estate Phase III, New Delhi, DL 110020',
    city: 'New Delhi',
    gstNumber: '07AAACB9941F1Z6',
    leadTimeDays: 5,
    notes: 'High-tack crepe masking and cloth harness tapes.',
  },
  {
    name: 'Titan Acrylic Converters',
    code: 'VND-010',
    contactPerson: 'Deepak Nair',
    email: 'hello@titanconverters.in',
    phone: '+91 422 267 4430',
    address: 'Kurichi SIDCO Estate, Coimbatore, TN 641021',
    city: 'Coimbatore',
    gstNumber: '33AAACT7034P1Z0',
    leadTimeDays: 3,
    notes: 'Custom-slit narrow width branding and emblem mounting rolls.',
  },
  {
    name: 'PrimeSeal Bonding Corp',
    code: 'VND-011',
    contactPerson: 'Neha Sharma',
    email: 'supply@primesealcorp.com',
    phone: '+91 79 2589 3021',
    address: 'Sanand GIDC Industrial Hub, Ahmedabad, GJ 382110',
    city: 'Ahmedabad',
    gstNumber: '24AAACP4480E1Z2',
    leadTimeDays: 4,
    notes: 'Tier-1 supplier for bumper trim, weatherstrip, and acoustic foam tapes.',
  },
  {
    name: 'Sri Venkateswara Slitters',
    code: 'VND-012',
    contactPerson: 'Karthik Subramanian',
    email: 'karthik@svslitters.in',
    phone: '+91 4344 276 890',
    address: 'SIPCOT Industrial Complex Phase I, Hosur, TN 635126',
    city: 'Hosur',
    gstNumber: '33AABCS1904G1Z8',
    leadTimeDays: 2,
    notes: 'Same-week jumbo roll slitting and urgent replenishment partner.',
  },
];

const CATEGORY_CONFIGS = [
  {
    category: 'Acrylic Foam',
    prefix: 'ACF',
    brands: ['Motobond Pro', '3M Automotive', 'Tesa ACX', 'Nitto HyperBond'],
    widths: [6, 9, 12, 15, 19, 25, 38],
    thicknesses: [0.4, 0.64, 0.8, 1.1, 1.5, 2.0],
    lengths: [33, 50, 66, 100],
    adhesiveType: 'Viscoelastic Acrylic Foam',
    tempRange: '-40°C to 150°C',
    basePrice: 1450,
    applications: [
      'Body Side Molding Tape',
      'Spoiler & Cladding Mount',
      'Wheel Arch Flare Bond',
      'Roof Ditch Trim Tape',
      'Bumper Garnish Acrylic Tape',
      'Rocker Panel High-Shear Tape',
      'Exterior Pillar Applique Tape',
    ],
  },
  {
    category: 'Double-Sided PET',
    prefix: 'PET',
    brands: ['Motobond Core', 'Tesa 4965', '3M LSE', 'Avery Dennison FT'],
    widths: [9, 12, 19, 25, 50, 75, 100],
    thicknesses: [0.1, 0.13, 0.17, 0.21, 0.25],
    lengths: [50, 66, 100, 150],
    adhesiveType: 'Modified Tackified Acrylic on PET Carrier',
    tempRange: '-30°C to 160°C',
    basePrice: 820,
    applications: [
      'Emblem & Badge Mounting PET',
      'Dashboard Cluster Bezel Tape',
      'Infotainment Display Laminate',
      'Door Sill Scuff Plate Tape',
      'Mirror Housing Backing Tape',
      'ABS Trim High-Tack PET',
      'Polypropylene LSE Bond Tape',
    ],
  },
  {
    category: 'High-Temp Masking',
    prefix: 'HTM',
    brands: ['Motobond PaintGuard', '3M Scotch Auto', 'Tesa Precision', 'Nitto Therm'],
    widths: [12, 18, 24, 36, 48, 72],
    thicknesses: [0.12, 0.14, 0.16, 0.18],
    lengths: [50, 60, 100],
    adhesiveType: 'Cross-Linked Natural Rubber / Silicone',
    tempRange: '0°C to 180°C',
    basePrice: 540,
    applications: [
      'OEM Bake Booth Masking',
      'Two-Tone Bumper Fineline Tape',
      'Powder Coat Green Polyester Tape',
      'E-Coat Rim Masking Crepe',
      'Alloy Wheel Clearcoat Mask',
      'Polyimide Sensor Masking Tape',
      'Aperture Seal Paint Mask',
    ],
  },
  {
    category: 'Wire Harness & NVH',
    prefix: 'NVH',
    brands: ['Motobond QuietLine', 'Tesa Loom', 'Coroplast Auto', 'Certoplast'],
    widths: [9, 15, 19, 25, 38],
    thicknesses: [0.22, 0.28, 0.35, 0.5, 1.0],
    lengths: [25, 33, 50, 100],
    adhesiveType: 'Solvent-Free Acrylic / Rubber Fleece',
    tempRange: '-40°C to 125°C',
    basePrice: 680,
    applications: [
      'PET Fleece Cabin Harness Tape',
      'Engine Bay Abrasion Cloth Tape',
      'Anti-Rattle Felt Dampening Roll',
      'Door Panel NVH Acoustic Strip',
      'HV Orange EV Conduit Wrap',
      'Pillar Trim Buzz-Squeak Tape',
      'PVC Flame-Retardant Loom Tape',
    ],
  },
  {
    category: 'Die-Cut & Branding',
    prefix: 'DCB',
    brands: ['Motobond Graphics', '3M Graphics', 'Oracal Auto', 'Avery Fleet'],
    widths: [12, 25, 50, 75, 100, 150],
    thicknesses: [0.08, 0.1, 0.12, 0.15, 0.2],
    lengths: [50, 100, 120, 150],
    adhesiveType: 'Permanent Cast Acrylic Transfer',
    tempRange: '-35°C to 110°C',
    basePrice: 960,
    applications: [
      'OEM Decal Application Carrier',
      'Blackout B-Pillar Vinyl Film',
      'VIN Plate Permanent Transfer',
      'EV Badging Pre-Mask Tape',
      'Reflective Striping Carrier',
      'Model Trim Graphic Laminate',
      'Under-Hood Warning Label Base',
    ],
  },
  {
    category: 'Thermal & EMI Shielding',
    prefix: 'EMI',
    brands: ['Motobond VoltShield', '3M Conductive', 'Tesa Conduct', 'Laird Auto'],
    widths: [10, 15, 25, 38, 50],
    thicknesses: [0.07, 0.09, 0.12, 0.18, 0.3],
    lengths: [33, 50, 66],
    adhesiveType: 'Electrically Conductive Nickel-Acrylic',
    tempRange: '-40°C to 155°C',
    basePrice: 2150,
    applications: [
      'EV Battery Busbar Insulating Foil',
      'Copper Foil EMI Grounding Tape',
      'Aluminum Thermal Barrier Tape',
      'ADAS Radar Housing Shielding',
      'ECU Enclosure Conductive Seal',
      'Kapton High-Dielectric Cell Wrap',
      'BMS Thermal Interface Foil',
    ],
  },
  {
    category: 'Structural Bonding',
    prefix: 'STR',
    brands: ['Motobond Titan', '3M VHB Structural', 'SikaPower Tape', 'Tesa Structural'],
    widths: [12, 19, 25, 30, 50],
    thicknesses: [0.8, 1.2, 1.6, 2.3, 3.0],
    lengths: [33, 50, 66],
    adhesiveType: 'High-Cohesion Structural Acrylic',
    tempRange: '-40°C to 175°C',
    basePrice: 1890,
    applications: [
      'Sunroof Frame Structural Bond',
      'Carbon Fiber Spoiler Anchor',
      'Side Mirror Bracket VHB',
      'Headlamp Lens Perimeter Seal',
      'Commercial Cab Panel Bond',
      'Tailgate Reinforcement Foam',
      'Sensor Bracket High-Load Tape',
    ],
  },
  {
    category: 'Surface Protection',
    prefix: 'SPF',
    brands: ['Motobond Shield', '3M VentureShield', 'Tesa Protect', 'Nitto Guard'],
    widths: [50, 75, 100, 150, 200],
    thicknesses: [0.05, 0.08, 0.15, 0.2],
    lengths: [50, 100, 150, 200],
    adhesiveType: 'Low-Tack Clean-Removal Acrylic',
    tempRange: '-20°C to 95°C',
    basePrice: 740,
    applications: [
      'Door Edge Chip Protection Film',
      'Transit Hood Guard Film',
      'Chrome Grille Assembly Mask',
      'Headlamp Polycarbonate Guard',
      'Piano Black Trim Transit Film',
      'Rear Bumper Loading Sill Film',
      'Instrument Lens Assembly Mask',
    ],
  },
];

function build220Products(vendors) {
  const products = [];
  let skuCounter = 1;

  // 8 categories x 28 variants = 224 products (exceeds the >= 200 requirement cleanly)
  for (let cIdx = 0; cIdx < CATEGORY_CONFIGS.length; cIdx++) {
    const cfg = CATEGORY_CONFIGS[cIdx];
    for (let i = 0; i < 28; i++) {
      const app = cfg.applications[i % cfg.applications.length];
      const widthMm = cfg.widths[i % cfg.widths.length];
      const thicknessMm = cfg.thicknesses[(i + Math.floor(i / cfg.widths.length)) % cfg.thicknesses.length];
      const standardRollLength = cfg.lengths[(i + cIdx) % cfg.lengths.length];
      const brand = cfg.brands[(i + cIdx) % cfg.brands.length];
      const seriesCode = `${cfg.prefix}-${100 + i * 5}`;

      const widthFactor = widthMm / 19;
      const lengthFactor = standardRollLength / 50;
      const purchasePrice = Math.round(cfg.basePrice * (0.65 + widthFactor * 0.35) * (0.7 + lengthFactor * 0.3));
      const sellingPrice = Math.round(purchasePrice * 1.28);

      // Assign 1 to 3 vendors per product
      const v1 = vendors[(cIdx * 2 + i) % vendors.length]._id;
      const v2 = vendors[(cIdx * 2 + i + 3) % vendors.length]._id;
      const productVendors = i % 3 === 0 ? [v1, v2] : [v1];

      // Make first 18 products have higher minStockLevel or low stock later for realistic alerts
      const minStockLevel = standardRollLength * (i % 5 === 0 ? 3 : 2);

      products.push({
        name: `${seriesCode} ${app} (${widthMm}mm x ${standardRollLength}m)`,
        sku: `MB-${cfg.prefix}-${String(skuCounter).padStart(4, '0')}`,
        category: cfg.category,
        widthMm,
        thicknessMm,
        brand,
        standardRollLength,
        purchasePrice,
        sellingPrice,
        minStockLevel,
        adhesiveType: cfg.adhesiveType,
        temperatureResistance: cfg.tempRange,
        description: `Automotive-grade ${cfg.category.toLowerCase()} adhesive tape engineered for Tier 1 & Tier 2 ${app.toLowerCase()} operations. Width ${widthMm}mm, thickness ${thicknessMm}mm.`,
        isActive: skuCounter !== 224, // Keep 223 active + 1 deactivated sample to show deactivation support
        vendors: productVendors,
      });

      skuCounter++;
    }
  }

  return products;
}

export async function seedDatabase({ clearExisting = true } = {}) {
  if (clearExisting) {
    await Promise.all([
      StockTransaction.deleteMany({}),
      Roll.deleteMany({}),
      Product.deleteMany({}),
      Vendor.deleteMany({}),
      Enquiry.deleteMany({}),
    ]);
  }

  const vendors = await Vendor.insertMany(VENDORS_DATA);
  const productsData = build220Products(vendors);
  const products = await Product.insertMany(productsData);

  const rollsToInsert = [];
  const txMeta = [];
  let rollSeq = 1;

  const now = Date.now();
  const rackBays = ['Bay A-01', 'Bay A-02', 'Bay B-01', 'Bay B-04', 'Bay C-02', 'Bay D-03'];

  for (let pIdx = 0; pIdx < products.length; pIdx++) {
    const product = products[pIdx];
    const vendorId = product.vendors[0] || vendors[0]._id;
    const altVendorId = product.vendors[1] || vendorId;

    // Intentionally create varied stock profiles:
    // - Indices 0..5: Critical / Out of stock (0 available rolls, 1 depleted or damaged roll)
    // - Indices 6..19: Low stock (1 partial roll below minStockLevel)
    // - Indices 20..223: Healthy stock (2-4 rolls, with realistic partial cuts matching PRD workflow)
    let rollCount = 3;
    if (pIdx < 6) {
      rollCount = 1; // Will be depleted or damaged
    } else if (pIdx < 20) {
      rollCount = 1; // Low stock partial roll
    } else if (pIdx % 4 === 0) {
      rollCount = 4;
    } else if (pIdx % 3 === 0) {
      rollCount = 2;
    }

    for (let r = 0; r < rollCount; r++) {
      const rollCode = `MB-R-${String(rollSeq).padStart(5, '0')}`;
      rollSeq++;

      const origLen = product.standardRollLength;
      let remLen = origLen;
      let status = 'available';
      let damageReason = '';

      if (pIdx < 3) {
        remLen = 0;
        status = 'depleted';
      } else if (pIdx < 6) {
        remLen = Math.round(origLen * 0.4);
        status = 'damaged';
        damageReason = 'Edge core crushed during forklift transit';
      } else if (pIdx < 20) {
        remLen = Math.max(5, Math.round(origLen * 0.35));
        status = 'partially_used';
      } else if (r === 0 && pIdx % 2 === 0) {
        // Explicit PRD example pattern on product #20 (100m -> 65m remaining) and others
        const cutAmt = origLen === 100 ? 35 : Math.round(origLen * 0.35);
        remLen = origLen - cutAmt;
        status = 'partially_used';
      } else if (pIdx % 35 === 0 && r === rollCount - 1) {
        // Include a couple of damaged rolls on stocked items to verify exclusion
        remLen = Math.round(origLen * 0.5);
        status = 'damaged';
        damageReason = 'Adhesive liner contamination detected in QC';
      }

      const daysAgo = (pIdx % 14) + 1;
      const receivedAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000);
      const chosenVendor = r % 2 === 1 ? altVendorId : vendorId;

      rollsToInsert.push({
        rollCode,
        productId: product._id,
        vendorId: chosenVendor,
        originalLength: origLen,
        remainingLength: remLen,
        unitPurchasePrice: product.purchasePrice,
        status,
        batchNumber: `BATCH-26-${String((pIdx % 90) + 10)}`,
        purchaseOrderNo: `PO-MB-${202600 + (pIdx % 40) + r}`,
        rackLocation: rackBays[(pIdx + r) % rackBays.length],
        damageReason,
        receivedAt,
      });

      txMeta.push({
        product,
        rollCode,
        vendorId: chosenVendor,
        origLen,
        remLen,
        status,
        damageReason,
        receivedAt,
        poNo: `PO-MB-${202600 + (pIdx % 40) + r}`,
      });
    }
  }

  const insertedRolls = await Roll.insertMany(rollsToInsert);

  // Build realistic transaction ledger from seeded rolls (recent receipts, cuts, adjustments)
  const transactions = [];
  let txnCounter = 1;

  for (let i = 0; i < Math.min(insertedRolls.length, 160); i++) {
    const roll = insertedRolls[i];
    const meta = txMeta[i];

    // Receipt transaction
    transactions.push({
      transactionCode: `TXN-2026-${String(txnCounter++).padStart(5, '0')}`,
      type: 'receipt',
      productId: meta.product._id,
      rollId: roll._id,
      rollIds: [roll._id],
      rollCodes: [roll.rollCode],
      vendorId: meta.vendorId,
      quantityRolls: 1,
      lengthMetres: meta.origLen,
      previousRollLength: 0,
      newRollLength: meta.origLen,
      unitPrice: meta.product.purchasePrice,
      totalAmount: meta.product.purchasePrice,
      purchaseOrderNo: meta.poNo,
      performedBy: 'Stores Receiving Desk',
      notes: `Initial bulk roll receipt into ${roll.rackLocation}`,
      createdAt: meta.receivedAt,
      updatedAt: meta.receivedAt,
    });

    if (meta.status === 'partially_used' || meta.status === 'depleted') {
      const cutAmt = Number((meta.origLen - meta.remLen).toFixed(2));
      const cutDate = new Date(meta.receivedAt.getTime() + 6 * 60 * 60 * 1000);
      transactions.push({
        transactionCode: `TXN-2026-${String(txnCounter++).padStart(5, '0')}`,
        type: 'cut',
        productId: meta.product._id,
        rollId: roll._id,
        rollIds: [roll._id],
        rollCodes: [roll.rollCode],
        vendorId: meta.vendorId,
        quantityRolls: 1,
        lengthMetres: cutAmt,
        previousRollLength: meta.origLen,
        newRollLength: meta.remLen,
        unitPrice: Number((meta.product.purchasePrice / meta.origLen).toFixed(2)),
        totalAmount: Number(((meta.product.purchasePrice / meta.origLen) * cutAmt).toFixed(2)),
        jobReference: `WO-TIER1-${4100 + i}`,
        performedBy: i % 2 === 0 ? 'Arjun Menon (Line 2)' : 'Priya Karthik (Die-Cut Bay)',
        notes: `Cut ${cutAmt}m for automotive OEM branding batch; remaining ${meta.remLen}m returned to ${roll.rackLocation}.`,
        createdAt: cutDate,
        updatedAt: cutDate,
      });
    } else if (meta.status === 'damaged') {
      const adjDate = new Date(meta.receivedAt.getTime() + 12 * 60 * 60 * 1000);
      transactions.push({
        transactionCode: `TXN-2026-${String(txnCounter++).padStart(5, '0')}`,
        type: 'adjustment',
        productId: meta.product._id,
        rollId: roll._id,
        rollIds: [roll._id],
        rollCodes: [roll.rollCode],
        vendorId: meta.vendorId,
        quantityRolls: 1,
        lengthMetres: meta.remLen,
        previousRollLength: meta.remLen,
        newRollLength: 0,
        unitPrice: 0,
        totalAmount: 0,
        jobReference: 'QC-HOLD',
        performedBy: 'Quality Inspection Lead',
        notes: `Marked damaged / unusable: ${meta.damageReason}. Excluded from available stock.`,
        createdAt: adjDate,
        updatedAt: adjDate,
      });
    }
  }

  await StockTransaction.insertMany(transactions);

  // Seed 2 sample B2B enquiries
  await Enquiry.insertMany([
    {
      name: 'Siddharth Verma',
      company: 'Kalyani Tier-1 Automotive Systems',
      email: 's.verma@kalyaniauto.in',
      phone: '+91 98220 44112',
      tapeCategory: 'Acrylic Foam',
      estimatedMonthlyVolume: '15,000 metres / month',
      message: 'Looking for 19mm and 25mm high-shear acrylic foam rolls for exterior cladding lines in Pune.',
      status: 'reviewed',
    },
    {
      name: 'Divya Krishnan',
      company: 'Sundaram EV Powertrain Components',
      email: 'divya.k@sundaramev.com',
      phone: '+91 98401 77239',
      tapeCategory: 'Thermal & EMI Shielding',
      estimatedMonthlyVolume: '8,500 metres / month',
      message: 'Requesting IATF specification sheets and bulk pricing on copper foil EMI and Kapton cell insulation rolls.',
      status: 'new',
    },
  ]);

  return {
    vendorsCount: vendors.length,
    productsCount: products.length,
    rollsCount: insertedRolls.length,
    transactionsCount: transactions.length,
  };
}
