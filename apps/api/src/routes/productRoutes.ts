import { Router } from 'express';
import {
  getProducts,
  getMyProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  placeOrder,
  getMyOrders,
  getSellerOrders,
  updateOrderMeeting
} from '../controllers/productController';
import { authenticate, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', getProducts);
router.get('/mine', authenticate, requireRole('seller', 'admin'), getMyProducts);
router.get('/orders/my-orders', authenticate, requireRole('farmer', 'buyer', 'admin'), getMyOrders);
router.get('/orders/seller-orders', authenticate, requireRole('seller', 'admin'), getSellerOrders);
router.put('/orders/:id/meeting', authenticate, requireRole('seller', 'admin'), updateOrderMeeting);
router.get('/:id', getProductById);

router.post('/', authenticate, requireRole('seller', 'admin'), createProduct);
router.put('/:id', authenticate, requireRole('seller', 'admin'), updateProduct);
router.delete('/:id', authenticate, requireRole('seller', 'admin'), deleteProduct);
router.post('/order', authenticate, requireRole('farmer', 'buyer', 'admin'), placeOrder);

export default router;
