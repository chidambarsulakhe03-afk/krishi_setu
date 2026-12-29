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
  updateOfferMeeting,
  getOffersForListing,
  getMyOffers
} from '../controllers/offerController';
import { authenticate, optionalAuth, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', getCropListings);
router.get('/my-offers', authenticate, requireRole('buyer', 'admin'), getMyOffers);
router.get('/:id', optionalAuth, getCropListingById);
router.post('/', authenticate, requireRole('farmer', 'admin'), createCropListing);
router.put('/:id', authenticate, requireRole('farmer', 'admin'), updateCropListing);
router.delete('/:id', authenticate, requireRole('farmer', 'admin'), deleteCropListing);

// Offers sub-routes
router.get('/:listingId/offers', authenticate, requireRole('farmer', 'buyer', 'admin'), getOffersForListing);
router.post('/:listingId/offers', authenticate, requireRole('buyer', 'farmer', 'admin'), createOffer);
router.put('/offers/:id/status', authenticate, requireRole('farmer', 'admin'), updateOfferStatus);
router.put('/offers/:id/meeting', authenticate, requireRole('farmer', 'admin'), updateOfferMeeting);

export default router;
