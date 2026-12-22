import { Request, Response } from 'express';
import { MandiService } from '../services/mandiService';

export const getMandiPrices = async (req: Request, res: Response): Promise<void> => {
  try {
    const { state, district, commodity, market, variety, date, limit, offset } = req.query;

    const data = await MandiService.getPrices({
      state: state ? String(state) : undefined,
      district: district ? String(district) : undefined,
      commodity: commodity ? String(commodity) : undefined,
      market: market ? String(market) : undefined,
      variety: variety ? String(variety) : undefined,
      date: date ? String(date) : undefined,
      limit: limit ? parseInt(String(limit), 10) : undefined,
      offset: offset ? parseInt(String(offset), 10) : undefined
    });

    res.status(200).json({
      success: true,
      data
    });
  } catch (error: any) {
    console.error('[MandiController] Error fetching prices:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch mandi market prices.',
      code: 'MANDI_PRICE_ERROR'
    });
  }
};

export const getMandiStates = async (_req: Request, res: Response): Promise<void> => {
  try {
    const states = await MandiService.getStates();
    res.status(200).json({
      success: true,
      data: states
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch states.',
      code: 'MANDI_STATES_ERROR'
    });
  }
};

export const getMandiCommodities = async (req: Request, res: Response): Promise<void> => {
  try {
    const { state, market } = req.query;
    const commodities = await MandiService.getCommodities(
      state ? String(state) : undefined,
      market ? String(market) : undefined
    );
    res.status(200).json({
      success: true,
      data: commodities
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch commodities.',
      code: 'MANDI_COMMODITIES_ERROR'
    });
  }
};

export const getMandiMarkets = async (req: Request, res: Response): Promise<void> => {
  try {
    const { state } = req.query;
    if (!state) {
      res.status(400).json({
        success: false,
        error: 'State parameter is required.',
        code: 'MISSING_STATE_PARAM'
      });
      return;
    }
    const markets = await MandiService.getMarkets(String(state));
    res.status(200).json({
      success: true,
      data: markets
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch markets.',
      code: 'MANDI_MARKETS_ERROR'
    });
  }
};

export const getMandiPriceHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { state, commodity, market, from, to } = req.query;
    if (!state || !commodity) {
      res.status(400).json({
        success: false,
        error: 'Both state and commodity parameters are required for price history.',
        code: 'MISSING_REQUIRED_PARAMS'
      });
      return;
    }

    const data = await MandiService.getPriceHistory({
      state: String(state),
      commodity: String(commodity),
      market: market ? String(market) : undefined,
      from: from ? String(from) : undefined,
      to: to ? String(to) : undefined
    });

    res.status(200).json({
      success: true,
      data
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch price history.',
      code: 'MANDI_HISTORY_ERROR'
    });
  }
};
