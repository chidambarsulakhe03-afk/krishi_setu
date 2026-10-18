import { Request, Response } from 'express';
import { CropListing } from '../models/CropListing';
import { Offer } from '../models/Offer';
import { AuthRequest } from '../middlewares/auth';

export const getCropListings = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cropName, district, state, qualityGrade, maxPrice, status = 'active', page = '1', limit = '12' } = req.query;

    const query: any = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    if (cropName) {
      query.cropName = { $regex: String(cropName), $options: 'i' };
    }

    if (district) {
      query['location.district'] = { $regex: String(district), $options: 'i' };
    }

    if (state) {
      query['location.state'] = { $regex: String(state), $options: 'i' };
    }

    if (qualityGrade) {
      query.qualityGrade = qualityGrade;
    }

    if (maxPrice) {
      query.expectedPricePerQuintal = { $lte: Number(maxPrice) };
    }

    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limitNum = Math.max(1, parseInt(String(limit), 10));
    const skip = (pageNum - 1) * limitNum;

    const [listings, total] = await Promise.all([
      CropListing.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      CropListing.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        listings,
        pagination: {
          total,
          page: pageNum,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getCropListingById = async (req: Request, res: Response): Promise<void> => {
  try {
    const listing = await CropListing.findById(req.params.id);
    if (!listing) {
      res.status(404).json({ success: false, error: 'Crop listing not found.', code: 'NOT_FOUND' });
      return;
    }

    // Also fetch associated offers if relevant
    const offers = await Offer.find({ listingId: listing._id }).sort({ offeredPricePerQuintal: -1 });

    res.status(200).json({
      success: true,
      data: {
        listing,
        offers
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createCropListing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const {
      cropName,
      variety,
      quantityQuintals,
      expectedPricePerQuintal,
      qualityGrade,
      moisturePercentage,
      harvestDate,
      location,
      images,
      description
    } = req.body;

    if (!cropName || !quantityQuintals || !expectedPricePerQuintal || !harvestDate) {
      res.status(400).json({
        success: false,
        error: 'Please provide cropName, quantityQuintals, expectedPricePerQuintal, and harvestDate.'
      });
      return;
    }

    const newListing = new CropListing({
      farmerId: req.user._id,
      farmerName: req.user.name,
      farmerPhone: req.user.phone,
      cropName,
      variety,
      quantityQuintals: Number(quantityQuintals),
      availableQuantityQuintals: Number(quantityQuintals),
      expectedPricePerQuintal: Number(expectedPricePerQuintal),
      qualityGrade: qualityGrade || 'Grade A (Premium)',
      moisturePercentage: moisturePercentage ? Number(moisturePercentage) : undefined,
      harvestDate,
      location: location || {
        village: req.user.address.village,
        district: req.user.address.district,
        state: req.user.address.state
      },
      images: Array.isArray(images) && images.length > 0 ? images : ['https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=800&q=80'],
      description,
      status: 'active'
    });

    await newListing.save();

    res.status(201).json({
      success: true,
      message: 'Harvest lot listed successfully on Crop Market.',
      data: { listing: newListing }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateCropListing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const listing = await CropListing.findById(req.params.id);
    if (!listing) {
      res.status(404).json({ success: false, error: 'Crop listing not found.' });
      return;
    }

    const isOwner = listing.farmerId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    if (!isOwner && !isAdmin) {
      res.status(403).json({ success: false, error: 'Unauthorized to edit this crop listing.' });
      return;
    }

    Object.assign(listing, req.body);
    await listing.save();

    res.status(200).json({
      success: true,
      message: 'Crop listing updated.',
      data: { listing }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteCropListing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const listing = await CropListing.findById(req.params.id);
    if (!listing) {
      res.status(404).json({ success: false, error: 'Crop listing not found.' });
      return;
    }

    const isOwner = listing.farmerId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    if (!isOwner && !isAdmin) {
      res.status(403).json({ success: false, error: 'Unauthorized to delete this crop listing.' });
      return;
    }

    await CropListing.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Crop listing deleted.'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
