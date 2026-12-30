import request from 'supertest';
import { createApp } from '../application';
import { connectDB, disconnectDB } from '../config/db';

import { CropListing } from '../models/CropListing';
import { User } from '../models/User';

const app = createApp();

beforeAll(async () => {
  await connectDB();
  await User.deleteMany({ email: { $in: ['mallesh.crop@test.com', 'belgaum.buyer@test.com'] } });
});

afterAll(async () => {
  await User.deleteMany({ email: { $in: ['mallesh.crop@test.com', 'belgaum.buyer@test.com'] } });
  await disconnectDB();
});

describe('Crop Marketplace & Buyer Offers Flow', () => {
  let farmerToken = '';
  let buyerToken = '';
  let listingId = '';
  let offerId = '';

  const registerOrLogin = async (userData: any) => {
    const regRes = await request(app).post('/api/auth/register').send(userData);
    if (regRes.body?.data?.token) {
      return regRes.body.data.token;
    }
    const loginRes = await request(app).post('/api/auth/login').send({
      loginId: userData.uniqueId,
      password: userData.password
    });
    return loginRes.body?.data?.token;
  };

  beforeAll(async () => {
    farmerToken = await registerOrLogin({
      name: 'Malleshappa',
      uniqueId: 'mallesh_crop',
      email: 'mallesh.crop@test.com',
      phone: '9888800001',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      roles: ['farmer'],
      activeRole: 'farmer',
      address: { district: 'Belagavi', state: 'Karnataka', pincode: '590001' }
    });

    buyerToken = await registerOrLogin({
      name: 'Belgaum Agro Wholesalers',
      uniqueId: 'belgaum_buyer',
      email: 'belgaum.buyer@test.com',
      phone: '9888800002',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      roles: ['buyer'],
      activeRole: 'buyer',
      address: { district: 'Belagavi', state: 'Karnataka', pincode: '590002' }
    });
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
    expect(res.body.data.listing).not.toHaveProperty('farmerPhone');
    listingId = res.body.data.listing._id;

    const notifications = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(notifications.status).toBe(200);
    expect(notifications.body.data.notifications).toEqual(expect.arrayContaining([
      expect.objectContaining({
        title: 'New crop listing near you',
        message: expect.stringContaining('Salem Turmeric'),
        link: `/crop-market/${listingId}`
      })
    ]));
  });

  it('should filter listings by cropName', async () => {
    await CropListing.updateOne({ _id: listingId }, { $set: { farmerPhone: '9888800001' } });
    const res = await request(app).get('/api/crop-listings?cropName=Turmeric');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.listings.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.listings.every((listing: any) => !('farmerPhone' in listing))).toBe(true);
  });

  it('should allow buyer to submit a counter-offer on the crop listing', async () => {
    const res = await request(app)
      .post(`/api/crop-listings/${listingId}/offers`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        offeredPricePerQuintal: 8900,
        quantityRequestedQuintals: 50,
        proposedPickupDate: '2026-10-25',
        message: 'Direct payment at gate with own truck collection.'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.offer.offeredPricePerQuintal).toBe(8900);
    expect(res.body.data.offer).not.toHaveProperty('buyerPhone');
    offerId = res.body.data.offer._id;

    const buyerOffers = await request(app)
      .get('/api/crop-listings/my-offers')
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(buyerOffers.status).toBe(200);
    expect(buyerOffers.body.data.offers).toEqual(expect.arrayContaining([
      expect.objectContaining({ _id: offerId, listingId: expect.objectContaining({ cropName: 'Salem Turmeric' }) })
    ]));

    const publicListing = await request(app).get(`/api/crop-listings/${listingId}`);
    expect(publicListing.status).toBe(200);
    expect(publicListing.body.data.offers).toEqual([]);

    const buyerListing = await request(app)
      .get(`/api/crop-listings/${listingId}`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(buyerListing.body.data.offers).toHaveLength(1);
    expect(buyerListing.body.data.offers[0]._id).toBe(offerId);

    const farmerListing = await request(app)
      .get(`/api/crop-listings/${listingId}`)
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(farmerListing.body.data.offers).toHaveLength(1);

    const farmerNotifications = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(farmerNotifications.status).toBe(200);
    expect(farmerNotifications.body.data.notifications).toEqual(expect.arrayContaining([
      expect.objectContaining({ title: 'New Offer on Salem Turmeric', type: 'offer' })
    ]));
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

    const buyerOffers = await request(app)
      .get('/api/crop-listings/my-offers')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(buyerOffers.status).toBe(403);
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
