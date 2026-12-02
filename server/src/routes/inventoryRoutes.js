import { Router } from 'express';
import {
  listRolls,
  receiveStock,
  cutTape,
  adjustRollStatus,
  listTransactions,
} from '../controllers/inventoryController.js';

const router = Router();

router.get('/rolls', listRolls);
router.post('/receive', receiveStock);
router.post('/cut', cutTape);
router.post('/adjust', adjustRollStatus);
router.get('/transactions', listTransactions);

export default router;
