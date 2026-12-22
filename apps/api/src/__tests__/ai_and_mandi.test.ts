import request from 'supertest';
import { createApp } from '../app';
import { connectDB, disconnectDB } from '../config/db';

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
    expect(res.body.data.records.length).toBeGreaterThan(0);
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
