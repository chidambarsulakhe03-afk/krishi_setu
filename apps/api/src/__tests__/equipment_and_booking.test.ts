import request from 'supertest';
import { createApp } from '../application';
import { connectDB, disconnectDB } from '../config/db';

import { User } from '../models/User';

const app = createApp();

beforeAll(async () => {
  await connectDB();
  await User.deleteMany({ email: { $in: ['gowda.rental@test.com', 'channa.test@test.com'] } });
});

afterAll(async () => {
  await User.deleteMany({ email: { $in: ['gowda.rental@test.com', 'channa.test@test.com'] } });
  await disconnectDB();
});

describe('Equipment Rental & Machinery Booking Workflow', () => {
  let sellerToken = '';
  let farmerToken = '';
  let equipmentId = '';
  let bookingId = '';

  beforeAll(async () => {
    // Seller
    const sRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Gowda Machinery Rentals',
        uniqueId: 'gowda_rentals',
        email: 'gowda.rental@test.com',
        phone: '9888800003',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        roles: ['seller'],
        activeRole: 'seller',
        address: { district: 'Hassan', state: 'Karnataka', pincode: '573201' }
      });
    sellerToken = sRes.body.data.token;

    // Farmer
    const fRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Channabasappa',
        uniqueId: 'channabasappa',
        email: 'channa.test@test.com',
        phone: '9888800004',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        roles: ['farmer'],
        activeRole: 'farmer',
        address: { district: 'Hassan', state: 'Karnataka', pincode: '573202' }
      });
    farmerToken = fRes.body.data.token;
  });

  it('should allow equipment owner to list a tractor for rent', async () => {
    const res = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        title: 'John Deere 5050D 4WD Tractor',
        type: 'tractor',
        machineModel: '5050D Power Steering',
        horsePower: 50,
        rate: 900,
        pricingType: 'hourly',
        includesOperator: true,
        imageUrl: 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=400&q=80'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.equipment.title).toContain('John Deere');
    equipmentId = res.body.data.equipment._id;
  });

  it('should allow farmer to book tractor rental for 5 hours', async () => {
    const res = await request(app)
      .post(`/api/equipment/${equipmentId}/bookings`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        equipmentId,
        startDate: '2026-10-21',
        endDate: '2026-10-21',
        durationUnits: 5,
        cropType: 'Ginger Bed Preparation'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.booking.totalAmount).toBe(5 * 900); // 4500
    bookingId = res.body.data.booking._id;
  });

  it('should allow equipment owner to confirm the booking', async () => {
    const res = await request(app)
      .put(`/api/equipment/bookings/${bookingId}/status`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ status: 'confirmed' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.booking.status).toBe('confirmed');
  });
});
