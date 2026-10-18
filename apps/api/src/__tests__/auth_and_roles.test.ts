import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app';
import { connectDB, disconnectDB } from '../config/db';

const app = createApp();

beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await disconnectDB();
});

describe('Authentication & Role-Based Access Control', () => {
  const testFarmer = {
    name: 'Somanna Gowda',
    email: 'somanna.test@kisansetu.in',
    phone: '9888877771',
    password: 'Password@123',
    roles: ['farmer'],
    activeRole: 'farmer',
    address: {
      district: 'Mandya',
      state: 'Karnataka',
      pincode: '571401'
    }
  };

  let farmerToken = '';

  it('should successfully register a new farmer', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testFarmer);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(testFarmer.email);
    expect(res.body.data.user.roles).toContain('farmer');
  });

  it('should prevent registration with duplicate email or phone', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testFarmer);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('USER_ALREADY_EXISTS');
  });

  it('should login successfully with valid credentials and return JWT', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        loginId: testFarmer.email,
        password: testFarmer.password
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    farmerToken = res.body.data.token;
  });

  it('should reject invalid password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        loginId: testFarmer.email,
        password: 'WrongPassword'
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should retrieve authenticated user profile with Bearer token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${farmerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.name).toBe(testFarmer.name);
  });

  it('should reject access to seller-only product creation for farmer role', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        title: 'Unauthorized Product Listing',
        description: 'Should fail role check',
        category: 'seeds',
        price: 100,
        imageUrl: 'https://example.com/img.jpg'
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('FORBIDDEN_ROLE');
  });
});
