import { Router } from 'express';
import {
  listVendors,
  getVendorDetails,
  createVendor,
  updateVendor,
} from '../controllers/vendorController.js';

const router = Router();

router.get('/', listVendors);
router.get('/:id', getVendorDetails);
router.post('/', createVendor);
router.put('/:id', updateVendor);

export default router;
