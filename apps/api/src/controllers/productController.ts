import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product';
import { Order } from '../models/Order';
import { AuthRequest } from '../middlewares/auth';

export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, search, minPrice, maxPrice, organicOnly, page = '1', limit = '12' } = req.query;

    const query: any = { isAvailable: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (organicOnly === 'true') {
      query.isOrganicCertified = true;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { title: { $regex: String(search), $options: 'i' } },
        { description: { $regex: String(search), $options: 'i' } },
        { brand: { $regex: String(search), $options: 'i' } }
      ];
    }

    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limitNum = Math.max(1, parseInt(String(limit), 10));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Product.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        products,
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

export const getMyProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const products = await Product.find({ sellerId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { products } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found.', code: 'NOT_FOUND' });
      return;
    }
    res.status(200).json({ success: true, data: { product } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const {
      title,
      description,
      category,
      brand,
      price,
      discountPrice,
      unit,
      stockQuantity,
      minOrderQuantity,
      imageUrl,
      specifications,
      isOrganicCertified
    } = req.body;

    if (!title || !description || !category || !price || !imageUrl) {
      res.status(400).json({
        success: false,
        error: 'Please provide title, description, category, price, and imageUrl.'
      });
      return;
    }

    const newProduct = new Product({
      sellerId: req.user._id,
      sellerName: req.user.name,
      title,
      description,
      category,
      brand: brand || 'AgriPro Verified',
      price,
      discountPrice,
      unit: unit || 'kg',
      stockQuantity: stockQuantity || 50,
      minOrderQuantity: minOrderQuantity || 1,
      imageUrl,
      specifications: specifications || {},
      isOrganicCertified: Boolean(isOrganicCertified)
    });

    await newProduct.save();

    res.status(201).json({
      success: true,
      message: 'Product listing published successfully.',
      data: { product: newProduct }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found.' });
      return;
    }

    // Ownership check (owner or admin)
    const isOwner = product.sellerId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    if (!isOwner && !isAdmin) {
      res.status(403).json({ success: false, error: 'Unauthorized to modify this product.' });
      return;
    }

    Object.assign(product, req.body);
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      data: { product }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found.' });
      return;
    }

    const isOwner = product.sellerId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    if (!isOwner && !isAdmin) {
      res.status(403).json({ success: false, error: 'Unauthorized to delete this product.' });
      return;
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const placeOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const { items, shippingAddress, paymentMethod, meetingRequest } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ success: false, error: 'Cart items cannot be empty.' });
      return;
    }

    let calculatedTotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        res.status(404).json({ success: false, error: `Product ID ${item.productId} not found.` });
        return;
      }

      if (product.stockQuantity < item.quantity) {
        res.status(400).json({
          success: false,
          error: `Insufficient stock for ${product.title}. Available: ${product.stockQuantity}`
        });
        return;
      }

      const effectivePrice = product.discountPrice || product.price;
      calculatedTotal += effectivePrice * item.quantity;

      // Deduct inventory
      product.stockQuantity -= item.quantity;
      await product.save();

      orderItems.push({
        productId: product._id,
        sellerId: product.sellerId,
        title: product.title,
        price: effectivePrice,
        quantity: item.quantity,
        unit: product.unit,
        imageUrl: product.imageUrl
      });
    }

    const newOrder = new Order({
      buyerId: req.user._id,
      buyerName: req.user.name,
      items: orderItems,
      totalAmount: calculatedTotal,
      shippingAddress: shippingAddress || req.user.address,
      paymentMethod: paymentMethod || 'cash_on_delivery',
      meetingRequest: meetingRequest?.requested ? {
        requested: true,
        date: meetingRequest.date,
        time: meetingRequest.time,
        location: meetingRequest.location,
        status: 'requested'
      } : { requested: false, status: 'not_requested' },
      status: 'placed'
    });

    await newOrder.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully. Seller notified for dispatch.',
      data: { order: newOrder }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMyOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const orders = await Order.find({ buyerId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { orders } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getSellerOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const orders = await Order.find({
      'items.sellerId': req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: { orders } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateOrderMeeting = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const order = await Order.findById(req.params.id);
    if (!order || !order.meetingRequest?.requested) {
      res.status(404).json({ success: false, error: 'In-person meeting request not found.' });
      return;
    }
    if (!order.items.some((item: any) => item.sellerId.toString() === req.user!._id.toString()) && !req.user.roles.includes('admin')) {
      res.status(403).json({ success: false, error: 'Only a seller on this order can respond to its meeting request.' });
      return;
    }
    order.meetingRequest.status = status;
    await order.save();
    res.status(200).json({ success: true, data: { order } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
