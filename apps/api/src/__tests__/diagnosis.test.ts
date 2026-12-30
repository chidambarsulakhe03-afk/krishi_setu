import request from 'supertest';
import { createApp } from '../application';
import { connectDB, disconnectDB } from '../config/db';

import { User } from '../models/User';

const app = createApp();

beforeAll(async () => {
  await connectDB();
  await User.deleteMany({ email: 'kumar.swamy@test.com' });
});

afterAll(async () => {
  await User.deleteMany({ email: 'kumar.swamy@test.com' });
  await disconnectDB();
});

describe('AI Crop Doctor Pathology Screening API', () => {
  let farmerToken = '';
  let diagnosisId = '';

  beforeAll(async () => {
    const fRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Kumar Swamy',
        uniqueId: 'kumar_swamy',
        email: 'kumar.swamy@test.com',
        phone: '9888800005',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        roles: ['farmer'],
        activeRole: 'farmer',
        address: { district: 'Shimoga', state: 'Karnataka', pincode: '577201' }
      });
    farmerToken = fRes.body.data.token;
  });

  it('should process plant leaf analysis and return structured agronomic diagnosis', async () => {
    const res = await request(app)
      .post('/api/diagnosis/screen')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropName: 'Tomato',
        sampleImageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
        notes: 'Testing tomato leaf spot screening'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.diagnosis.predictedDisease).toBeDefined();
    expect(res.body.data.diagnosis.confidenceScore).toBeGreaterThan(0.5);
    expect(res.body.data.diagnosis.details.organicRemedies.length).toBeGreaterThan(0);
    expect(res.body.data.diagnosis.details.warningNotice).toBeDefined();
    diagnosisId = res.body.data.diagnosis._id;
  });

  it('should retrieve logged diagnosis history for the farmer', async () => {
    const res = await request(app)
      .get('/api/diagnosis/history')
      .set('Authorization', `Bearer ${farmerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.history.length).toBeGreaterThanOrEqual(1);
  });

  it('should fetch single diagnosis by ID', async () => {
    const res = await request(app)
      .get(`/api/diagnosis/${diagnosisId}`)
      .set('Authorization', `Bearer ${farmerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.diagnosis._id).toBe(diagnosisId);
  });
});
