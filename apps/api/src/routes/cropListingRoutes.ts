import { Router } from 'express';
import {
  getCropListings,
  getCropListingById,
  createCropListing,
  updateCropListing,
  deleteCropListing
} from '../controllers/cropListingController';
import {
  createOffer,
  updateOfferStatus,
  getOffersForListing
} from '../controllers/offerController';
import { authenticate, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', getCropListings);
router.get('/:id', getCropListingById);
router.post('/', authenticate, requireRole('farmer', 'admin'), createCropListing);
router.put('/:id', authenticate, requireRole('farmer', 'admin'), updateCropListing);
router.delete('/:id', authenticate, requireRole('farmer', 'admin'), deleteCropListing);

// Offers sub-routes
router.get('/:listingId/offers', authenticate, getOffersForListing);
router.post('/:listingId/offers', authenticate, requireRole('buyer', 'farmer', 'admin'), createOffer);
router.put('/offers/:id/status', authenticate, requireRole('farmer', 'admin'), updateOfferStatus);

export default router;
