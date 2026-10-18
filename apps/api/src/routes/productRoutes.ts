import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  placeOrder,
  getMyOrders,
  getSellerOrders
} from '../controllers/productController';
import { authenticate, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', getProducts);
router.get('/orders/my-orders', authenticate, getMyOrders);
router.get('/orders/seller-orders', authenticate, requireRole('seller', 'admin'), getSellerOrders);
router.get('/:id', getProductById);

router.post('/', authenticate, requireRole('seller', 'admin'), createProduct);
router.put('/:id', authenticate, requireRole('seller', 'admin'), updateProduct);
router.delete('/:id', authenticate, requireRole('seller', 'admin'), deleteProduct);
router.post('/order', authenticate, placeOrder);

export default router;
