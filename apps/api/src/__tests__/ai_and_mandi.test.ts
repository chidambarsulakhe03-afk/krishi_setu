import request from 'supertest';
import { createApp } from '../application';
import { connectDB, disconnectDB } from '../config/db';
import { MandiService } from '../services/mandiService';

const app = createApp();

beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await disconnectDB();
});

describe('Mandi Wholesale Rates & AI Farming Assistant APIs', () => {
  it('should fetch mandi states list', async () => {
    const res = await request(app).get('/api/mandi-prices/states');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('should fetch mandi commodities and prices list', async () => {
    const res = await request(app).get('/api/mandi-prices');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.records)).toBe(true);
  });

  it('should not substitute sample prices or trends when the live provider is unavailable', async () => {
    const cache = (MandiService as any).cache as Map<string, unknown>;
    const safeFetch = jest.spyOn(MandiService as any, 'safeFetch').mockResolvedValue(null);
    cache.clear();
    try {
      const prices = await MandiService.getPrices({ state: 'Unavailable Test State' });
      const history = await MandiService.getPriceHistory({ state: 'Unavailable Test State', commodity: 'Test Crop' });

      expect(prices.isLive).toBe(false);
      expect(prices.records).toEqual([]);
      expect(prices.notice).toMatch(/no sample prices/i);
      expect(history.history).toEqual([]);
      expect(history.averageModalPrice).toBe(0);
      expect(history.priceTrendPercentage).toBe(0);
    } finally {
      cache.clear();
      safeFetch.mockRestore();
    }
  });

  it('should filter mandi prices by state', async () => {
    const res = await request(app).get('/api/mandi-prices?state=Karnataka');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.records.every((r: any) => r.state === 'Karnataka')).toBe(true);
  });

  it('should return AI service status', async () => {
    const res = await request(app).get('/api/ai/status');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.provider).toBe('OpenRouter');
    expect(res.body.data.supportedLanguages).toEqual(expect.arrayContaining(['hi', 'mr']));
  });

  it('should answer an agronomy query via AI chat assistant (or fallback)', async () => {
    const res = await request(app)
      .post('/api/ai/chat')
      .send({
        query: 'What is the best fertilizer dose for wheat at tillering stage?',
        language: 'en'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.answer).toBeDefined();
    expect(typeof res.body.data.answer).toBe('string');
    expect(res.body.data.disclaimer).toBeDefined();
  });

  it('should support Kannada queries with localized responses', async () => {
    const res = await request(app)
      .post('/api/ai/chat')
      .send({
        query: 'ಟೊಮೇಟೊ ಬೆಳೆಗೆ ಬರುವ ಮುಖ್ಯ ರೋಗಗಳು ಯಾವುವು?',
        language: 'kn'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.answer).toBeDefined();
  });
});
