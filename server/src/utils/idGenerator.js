import Roll from '../models/Roll.js';
import StockTransaction from '../models/StockTransaction.js';

export async function generateRollCodes(count = 1) {
  const latestRoll = await Roll.findOne({}, { rollCode: 1 }).sort({ createdAt: -1, rollCode: -1 }).lean();
  let nextNum = 1;

  if (latestRoll?.rollCode) {
    const match = latestRoll.rollCode.match(/MB-R-(\d+)$/);
    if (match) {
      nextNum = parseInt(match[1], 10) + 1;
    } else {
      nextNum = (await Roll.countDocuments()) + 1;
    }
  } else {
    nextNum = (await Roll.countDocuments()) + 1;
  }

  const codes = [];
  for (let i = 0; i < count; i++) {
    codes.push(`MB-R-${String(nextNum + i).padStart(5, '0')}`);
  }
  return codes;
}

export async function generateTransactionCode() {
  const count = await StockTransaction.countDocuments();
  const suffix = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `TXN-2026-${String(count + 1).padStart(5, '0')}-${suffix}`;
}
