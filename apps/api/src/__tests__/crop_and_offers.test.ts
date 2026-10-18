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

describe('Crop Marketplace & Buyer Offers Flow', () => {
  let farmerToken = '';
  let buyerToken = '';
  let listingId = '';
  let offerId = '';

  beforeAll(async () => {
    // Register farmer
    const fRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Malleshappa',
        email: 'mallesh.crop@test.com',
        phone: '9888800001',
        password: 'Password@123',
        roles: ['farmer'],
        activeRole: 'farmer',
        address: { district: 'Belagavi', state: 'Karnataka', pincode: '590001' }
      });
    farmerToken = fRes.body.data.token;

    // Register buyer
    const bRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Belgaum Agro Wholesalers',
        email: 'belgaum.buyer@test.com',
        phone: '9888800002',
        password: 'Password@123',
        roles: ['buyer'],
        activeRole: 'buyer',
        address: { district: 'Belagavi', state: 'Karnataka', pincode: '590002' }
      });
    buyerToken = bRes.body.data.token;
  });

  it('should allow farmer to publish a new harvest crop listing', async () => {
    const res = await request(app)
      .post('/api/crop-listings')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropName: 'Salem Turmeric',
        variety: 'Salem Curcumin Rich',
        quantityQuintals: 50,
        expectedPricePerQuintal: 9200,
        qualityGrade: 'Grade A (Premium)',
        harvestDate: '2026-10-15',
        description: 'Dry finger turmeric with >4.5% curcumin content.'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.listing._id).toBeDefined();
    listingId = res.body.data.listing._id;
  });

  it('should filter listings by cropName', async () => {
    const res = await request(app).get('/api/crop-listings?cropName=Turmeric');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.listings.length).toBeGreaterThanOrEqual(1);
  });

  it('should allow buyer to submit a counter-offer on the crop listing', async () => {
    const res = await request(app)
      .post(`/api/crop-listings/${listingId}/offers`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        listingId,
        offeredPricePerQuintal: 8900,
        quantityRequestedQuintals: 50,
        proposedPickupDate: '2026-10-25',
        message: 'Direct payment at gate with own truck collection.'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.offer.offeredPricePerQuintal).toBe(8900);
    offerId = res.body.data.offer._id;
  });

  it('should prevent farmer from submitting offer on their own listing', async () => {
    const res = await request(app)
      .post(`/api/crop-listings/${listingId}/offers`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        listingId,
        offeredPricePerQuintal: 9500,
        quantityRequestedQuintals: 10
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should allow farmer to accept the buyer offer', async () => {
    const res = await request(app)
      .put(`/api/crop-listings/offers/${offerId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        status: 'accepted',
        farmerResponseNote: 'Offer accepted. Please call to coordinate gate loading.'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.offer.status).toBe('accepted');
  });
});
