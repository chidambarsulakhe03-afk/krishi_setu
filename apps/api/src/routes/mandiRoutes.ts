import { Router } from 'express';
import {
  getMandiPrices,
  getMandiStates,
  getMandiCommodities,
  getMandiMarkets,
  getMandiPriceHistory
} from '../controllers/mandiController';

const router = Router();

// 1. List Supported States
router.get('/states', getMandiStates);

// 2. List Commodities / Crops
router.get('/commodities', getMandiCommodities);

// 3. List Markets / Mandis for a State
router.get('/markets', getMandiMarkets);

// 4. Fetch Price History & Trends
router.get('/history', getMandiPriceHistory);

// 5. Fetch Daily Mandi Prices
router.get('/', getMandiPrices);

export default router;
