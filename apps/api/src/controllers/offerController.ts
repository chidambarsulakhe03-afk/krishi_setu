import { Request, Response } from 'express';
import { Offer } from '../models/Offer';
import { CropListing } from '../models/CropListing';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../middlewares/auth';

export const createOffer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const listingId = req.params.listingId;
    const { offeredPricePerQuintal, quantityRequestedQuintals, proposedPickupDate, message, buyerCompany, meetingRequest } = req.body;

    if (!listingId || !offeredPricePerQuintal || !quantityRequestedQuintals) {
      res.status(400).json({
        success: false,
        error: 'Please specify listingId, offeredPricePerQuintal, and quantityRequestedQuintals.'
      });
      return;
    }

    const listing = await CropListing.findById(listingId);
    if (!listing) {
      res.status(404).json({ success: false, error: 'Target crop listing does not exist.' });
      return;
    }

    if (listing.farmerId.toString() === req.user._id.toString()) {
      res.status(400).json({ success: false, error: 'You cannot make an offer on your own crop listing.' });
      return;
    }

    const priceNum = Number(offeredPricePerQuintal);
    const qtyNum = Number(quantityRequestedQuintals);
    const totalAmount = priceNum * qtyNum;

    const offer = new Offer({
      listingId: listing._id,
      cropName: listing.cropName,
      buyerId: req.user._id,
      buyerName: req.user.name,
      buyerCompany: buyerCompany || 'Independent Buyer',
      offeredPricePerQuintal: priceNum,
      quantityRequestedQuintals: qtyNum,
      totalOfferAmount: totalAmount,
      proposedPickupDate,
      message,
      meetingRequest: meetingRequest?.requested ? {
        requested: true,
        date: meetingRequest.date,
        time: meetingRequest.time,
        location: meetingRequest.location,
        status: 'requested'
      } : { requested: false, status: 'not_requested' },
      status: 'pending'
    });

    await offer.save();

    // Update listing statistics
    listing.totalOffersCount += 1;
    if (!listing.highestOfferPerQuintal || priceNum > listing.highestOfferPerQuintal) {
      listing.highestOfferPerQuintal = priceNum;
    }
    await listing.save();

    // Notify farmer
    await Notification.create({
      userId: listing.farmerId,
      title: `New Offer on ${listing.cropName}`,
      message: `${req.user.name} submitted an offer of ₹${priceNum}/quintal for ${qtyNum} quintals.`,
      type: 'offer',
      link: `/crop-market/${listing._id}`
    });

    res.status(201).json({
      success: true,
      message: 'Offer submitted to farmer successfully.',
      data: { offer }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateOfferMeeting = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }
    const { status } = req.body;
    if (!['confirmed', 'declined'].includes(status)) {
      res.status(400).json({ success: false, error: 'Meeting status must be confirmed or declined.' });
      return;
    }
    const offer = await Offer.findById(req.params.id);
    if (!offer || !offer.meetingRequest?.requested) {
      res.status(404).json({ success: false, error: 'Meeting request not found.' });
      return;
    }
    const listing = await CropListing.findById(offer.listingId);
    if (!listing) {
      res.status(404).json({ success: false, error: 'Crop listing not found.' });
      return;
    }
    if (listing.farmerId.toString() !== req.user._id.toString() && !req.user.roles.includes('admin')) {
      res.status(403).json({ success: false, error: 'Only the farmer who listed this crop can respond to its meeting request.' });
      return;
    }
    offer.meetingRequest.status = status;
    await offer.save();
    await Notification.create({
      userId: offer.buyerId,
      title: `Crop inspection meeting ${status}`,
      message: `The farmer has ${status} the in-person meeting request for ${offer.cropName}.`,
      type: 'offer',
      link: `/crop-market/${listing._id}`
    });
    res.status(200).json({ success: true, data: { offer } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateOfferStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const { status, farmerResponseNote } = req.body;
    if (!['accepted', 'rejected', 'countered'].includes(status)) {
      res.status(400).json({ success: false, error: 'Invalid offer status.' });
      return;
    }

    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      res.status(404).json({ success: false, error: 'Offer not found.' });
      return;
    }

    const listing = await CropListing.findById(offer.listingId);
    if (!listing) {
      res.status(404).json({ success: false, error: 'Crop listing not found.' });
      return;
    }

    // Farmer ownership check
    const isFarmerOwner = listing.farmerId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    if (!isFarmerOwner && !isAdmin) {
      res.status(403).json({ success: false, error: 'Only the farmer who listed this harvest can accept or reject offers.' });
      return;
    }

    offer.status = status;
    if (farmerResponseNote) {
      offer.farmerResponseNote = farmerResponseNote;
    }
    await offer.save();

    if (status === 'accepted') {
      listing.status = 'negotiating';
      await listing.save();
    }

    // Notify buyer
    await Notification.create({
      userId: offer.buyerId,
      title: `Offer ${status.toUpperCase()} for ${offer.cropName}`,
      message: `The farmer has ${status} your offer of ₹${offer.offeredPricePerQuintal}/quintal.`,
      type: 'offer',
      link: `/crop-market/${listing._id}`
    });

    res.status(200).json({
      success: true,
      message: `Offer ${status} successfully.`,
      data: { offer }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getOffersForListing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const listing = await CropListing.findById(req.params.listingId);
    if (!listing) {
      res.status(404).json({ success: false, error: 'Crop listing not found.' });
      return;
    }

    const isAdmin = req.user?.roles.includes('admin') || req.user?.activeRole === 'admin';
    const isOwner = listing.farmerId.toString() === req.user?._id.toString();
    const query: Record<string, unknown> = { listingId: listing._id };
    if (!isAdmin && !isOwner) {
      if (!req.user?.roles.includes('buyer')) {
        res.status(403).json({ success: false, error: 'Only the listing farmer or a buyer can view offers.' });
        return;
      }
      query.buyerId = req.user._id;
    }

    const offers = await Offer.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { offers } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMyOffers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const offers = await Offer.find({ buyerId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('listingId', 'cropName variety location status expectedPricePerQuintal');
    res.status(200).json({ success: true, data: { offers } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
