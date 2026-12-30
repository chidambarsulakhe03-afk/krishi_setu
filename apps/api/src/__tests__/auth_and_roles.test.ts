import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../application';
import { connectDB, disconnectDB } from '../config/db';

import { User } from '../models/User';
import { ExpertProfile } from '../models/ExpertProfile';

const app = createApp();

beforeAll(async () => {
  await connectDB();
  await User.deleteMany({ email: { $in: ['somanna.test@kisansetu.in', 'pending-doctor@test.com', 'test-admin@test.com'] } });
});

afterAll(async () => {
  await User.deleteMany({ email: { $in: ['somanna.test@kisansetu.in', 'pending-doctor@test.com', 'test-admin@test.com'] } });
  await disconnectDB();
});

describe('Authentication & Role-Based Access Control', () => {
  const testFarmer = {
    name: 'Somanna Gowda',
    uniqueId: 'somanna_gowda',
    email: 'somanna.test@kisansetu.in',
    phone: '9888877771',
    password: 'Password@123',
    confirmPassword: 'Password@123',
    roles: ['farmer'],
    activeRole: 'farmer',
    address: {
      district: 'Mandya',
      state: 'Karnataka',
      pincode: '571401'
    }
  };

  let farmerToken = '';
  let refreshCookie = '';
  let pendingDoctorToken = '';

  it('should successfully register a new farmer', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testFarmer);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(testFarmer.email);
    expect(res.body.data.user.roles).toContain('farmer');
    expect(res.body.data.user.phone).toBe(testFarmer.phone);
  });

  it('should prevent registration with duplicate email or phone', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...testFarmer, uniqueId: 'somanna_alt' });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('USER_ALREADY_EXISTS');
  });

  it('should reject duplicate custom IDs even when the case differs', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        ...testFarmer,
        uniqueId: 'SOMANNA_GOWDA',
        email: 'different-contact@test.com',
        phone: '9888877787'
      });

    expect(res.status).toBe(409);
    expect(res.body.code).toBe('UNIQUE_ID_TAKEN');
  });

  it('should login successfully with valid credentials and return JWT', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        loginId: testFarmer.uniqueId,
        password: testFarmer.password
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.headers['set-cookie']).toBeDefined();
    farmerToken = res.body.data.token;
    refreshCookie = res.headers['set-cookie'][0].split(';')[0];
  });

  it('should reject invalid password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        loginId: testFarmer.uniqueId,
        password: 'WrongPassword'
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject a duplicate ID regardless of letter casing', async () => {
    const res = await request(app)
      .get('/api/auth/unique-id-availability?uniqueId=SOMANNA_GOWDA');

    expect(res.status).toBe(200);
    expect(res.body.data.available).toBe(false);
  });

  it('should rotate refresh tokens and reject the previous token', async () => {
    const previousCookie = refreshCookie;
    const refreshed = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', previousCookie);

    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.token).toBeDefined();
    refreshCookie = refreshed.headers['set-cookie'][0].split(';')[0];
    farmerToken = refreshed.body.data.token;

    const replay = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', previousCookie);
    expect(replay.status).toBe(401);
  });

  it('should reject public attempts to register an administrator', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...testFarmer, uniqueId: 'public_admin', email: 'public-admin@test.com', phone: '9888877788', roles: ['admin'], activeRole: 'admin' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_ROLE');
  });

  it('should not permit a doctor candidate to access expert endpoints before approval', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        ...testFarmer,
        uniqueId: 'pending_doctor',
        email: 'pending-doctor@test.com',
        phone: '9888877789',
        role: 'doctor',
        roles: ['expert'],
        activeRole: 'expert',
        doctorDetails: {
          specialization: 'agronomist',
          qualification: 'M.Sc. Agriculture',
          experienceYears: 5,
          credentialUrls: ['https://example.test/credential']
        }
      });

    expect(res.status).toBe(201);
    const token = res.body.data.token;
    pendingDoctorToken = token;
    const denied = await request(app)
      .get('/api/experts/appointments/expert-appointments')
      .set('Authorization', `Bearer ${token}`);

    expect(denied.status).toBe(403);
    expect(denied.body.code).toBe('DOCTOR_VERIFICATION_PENDING');

    const forbiddenAdminView = await request(app)
      .get('/api/admin/doctors/applications')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(forbiddenAdminView.status).toBe(403);
  });

  it('should allow an administrator to approve a doctor application', async () => {
    const admin = new User({
      name: 'Test Admin',
      uniqueId: 'test_admin',
      email: 'test-admin@test.com',
      phone: '9888877786',
      password: 'AdminPassword@123',
      roles: ['admin'],
      activeRole: 'admin',
      address: { district: 'Mandya', state: 'Karnataka', pincode: '571401' },
      isVerified: true
    });
    await admin.save();

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ loginId: 'test_admin', password: 'AdminPassword@123' });
    const applicationList = await request(app)
      .get('/api/admin/doctors/applications')
      .set('Authorization', `Bearer ${adminLogin.body.data.token}`);
    expect(applicationList.status).toBe(200);
    const users = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminLogin.body.data.token}`);
    const farmer = users.body.data.users.find((item: any) => item.email === testFarmer.email);
    expect(farmer).not.toHaveProperty('phone');
    const application = applicationList.body.data.applications.find((item: any) => item.userId.uniqueId === 'pending_doctor');
    expect(application.credentialUrls).toEqual(['https://example.test/credential']);

    const review = await request(app)
      .put(`/api/admin/doctors/applications/${application._id}`)
      .set('Authorization', `Bearer ${adminLogin.body.data.token}`)
      .send({ status: 'approved' });
    expect(review.status).toBe(200);
    const approvedProfile = await ExpertProfile.findById(application._id);
    expect(approvedProfile?.isVerified).toBe(true);

    const access = await request(app)
      .get('/api/experts/appointments/expert-appointments')
      .set('Authorization', `Bearer ${pendingDoctorToken}`);
    expect(access.status).toBe(200);
  });

  it('should retrieve authenticated user profile with Bearer token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${farmerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.name).toBe(testFarmer.name);
    expect(res.body.data.user.phone).toBe(testFarmer.phone);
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

  it('should prevent role escalation via profile update and enforce route role boundaries', async () => {
    const escalation = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ roles: ['admin', 'buyer'], activeRole: 'admin' });
    expect(escalation.status).toBe(200);
    expect(escalation.body.data.user.roles).toEqual(['farmer']);
    expect(escalation.body.data.user.activeRole).toBe('farmer');

    const farmerSellerOrders = await request(app)
      .get('/api/products/orders/seller-orders')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(farmerSellerOrders.status).toBe(403);

    const doctorDiagnosis = await request(app)
      .get('/api/diagnosis/history')
      .set('Authorization', `Bearer ${pendingDoctorToken}`);
    expect(doctorDiagnosis.status).toBe(403);

    const doctorOrder = await request(app)
      .post('/api/products/order')
      .set('Authorization', `Bearer ${pendingDoctorToken}`)
      .send({ items: [] });
    expect(doctorOrder.status).toBe(403);

    const doctorAdminStats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${pendingDoctorToken}`);
    expect(doctorAdminStats.status).toBe(403);
  });

  it('should list active devices and revoke every session', async () => {
    const sessions = await request(app)
      .get('/api/auth/sessions')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(sessions.status).toBe(200);
    expect(sessions.body.data.sessions.length).toBeGreaterThanOrEqual(1);
    expect(sessions.body.data.sessions.some((session: { current: boolean }) => session.current)).toBe(true);

    const logoutAll = await request(app)
      .delete('/api/auth/sessions/logout-all')
      .set('Authorization', `Bearer ${farmerToken}`)
      .set('Cookie', refreshCookie);
    expect(logoutAll.status).toBe(200);

    const revoked = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(revoked.status).toBe(401);
  });
});
