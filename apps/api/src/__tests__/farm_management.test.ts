import request from 'supertest';
import { createApp } from '../application';
import { connectDB, disconnectDB } from '../config/db';
import { User } from '../models/User';
import { CropPlan } from '../models/CropPlan';

const app = createApp();
const testEmail = 'farm.management.test@kisansetu.in';

beforeAll(async () => {
  await connectDB();
  const user = await User.findOne({ email: testEmail });
  if (user) await CropPlan.deleteMany({ farmerId: user._id });
  await User.deleteMany({ email: testEmail });
});

afterAll(async () => {
  const user = await User.findOne({ email: testEmail });
  if (user) await CropPlan.deleteMany({ farmerId: user._id });
  await User.deleteMany({ email: testEmail });
  await disconnectDB();
});

describe('Farmer Crop Planning and Farm Records', () => {
  let farmerToken = '';
  let planId = '';

  beforeAll(async () => {
    const registered = await request(app).post('/api/auth/register').send({
      name: 'Farm Plan Test',
      uniqueId: 'farm_plan_test',
      email: testEmail,
      phone: '9888800091',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'farmer',
      address: { district: 'Dharwad', state: 'Karnataka', pincode: '580001' }
    });
    farmerToken = registered.body.data.token;
  });

  it('creates a crop plan and stores expenses and farming activities', async () => {
    const created = await request(app)
      .post('/api/farm-management/plans')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropName: 'Tomato', season: 'Rabi', fieldSizeAcres: 2.5,
        sowingDate: '2026-10-01', expectedHarvestDate: '2027-01-15',
        estimatedYieldQuintals: 80, expectedPricePerQuintal: 2200
      });
    expect(created.status).toBe(201);
    planId = created.body.data.plan._id;

    const expense = await request(app)
      .post(`/api/farm-management/plans/${planId}/expenses`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ category: 'seeds', description: 'Hybrid tomato seed', amount: 4200, date: '2026-10-02' });
    expect(expense.status).toBe(201);
    expect(expense.body.data.plan.expenses).toHaveLength(1);

    const activity = await request(app)
      .post(`/api/farm-management/plans/${planId}/activities`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ title: 'Transplanting', notes: 'North plot', date: '2026-10-20' });
    expect(activity.status).toBe(201);
    expect(activity.body.data.plan.activities[0].title).toBe('Transplanting');

    const plans = await request(app)
      .get('/api/farm-management/plans')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(plans.status).toBe(200);
    expect(plans.body.data.plans[0].expenses[0].amount).toBe(4200);
  });

  it('rejects invalid crop plans and expenses', async () => {
    const invalidPlan = await request(app)
      .post('/api/farm-management/plans')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ cropName: '', season: 'Monsoon', fieldSizeAcres: -1 });
    expect(invalidPlan.status).toBe(400);

    const invalidExpense = await request(app)
      .post(`/api/farm-management/plans/${planId}/expenses`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ description: 'Bad amount', amount: -8, date: 'not-a-date' });
    expect(invalidExpense.status).toBe(400);
  });
});
