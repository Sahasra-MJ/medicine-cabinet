// Needs a real MongoDB. Uses mongodb-memory-server, which downloads a mongod
// binary the first time it runs (needs internet). Run with: npm run test:integration
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../app');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
afterEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

const future = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
const add = (body) => request(app).post('/api/medicines').send(body);

test('creating a known brand auto-fills its ingredient', async () => {
  const res = await add({ name: 'Dolo 650', expiryDate: future(200), usedFor: 'Fever, Headache' });
  expect(res.status).toBe(201);
  expect(res.body.ingredients).toEqual(['paracetamol']);
  expect(res.body.usedFor).toEqual(['fever', 'headache']);
  expect(res.body.status).toBe('safe');
});

test('list puts in-date medicines first and expired last', async () => {
  await add({ name: 'Old', expiryDate: future(-10) });
  await add({ name: 'Later', expiryDate: future(120) });
  await add({ name: 'Sooner', expiryDate: future(20) });
  const res = await request(app).get('/api/medicines');
  expect(res.body.map((m) => m.name)).toEqual(['Sooner', 'Later', 'Old']);
});

test('symptom search ranks non-expired first', async () => {
  await add({ name: 'Expired one', expiryDate: future(-5), usedFor: 'headache' });
  await add({ name: 'Good one', expiryDate: future(60), usedFor: 'headache' });
  await add({ name: 'Unrelated', expiryDate: future(60), usedFor: 'acidity' });
  const res = await request(app).get('/api/medicines/search?symptom=headache');
  expect(res.body.map((m) => m.name)).toEqual(['Good one', 'Expired one']);
});

test('before-you-buy finds a different brand with the same ingredient', async () => {
  await add({ name: 'Dolo 650', expiryDate: future(90) });
  const res = await request(app).get('/api/medicines/check?name=Crocin');
  expect(res.body.ingredients).toEqual(['paracetamol']);
  expect(res.body.matches[0].medicine.name).toBe('Dolo 650');
});

test('update, get by id and delete', async () => {
  const { body } = await add({ name: 'Cetzine', expiryDate: future(90), quantity: 10 });
  const upd = await request(app).put(`/api/medicines/${body._id}`).send({ quantity: 9 });
  expect(upd.body.quantity).toBe(9);
  expect((await request(app).get(`/api/medicines/${body._id}`)).status).toBe(200);
  expect((await request(app).delete(`/api/medicines/${body._id}`)).status).toBe(200);
  expect((await request(app).get(`/api/medicines/${body._id}`)).status).toBe(404);
});

test('invalid id returns 400 and missing id returns 404', async () => {
  expect((await request(app).get('/api/medicines/not-an-id')).status).toBe(400);
  expect((await request(app).get(`/api/medicines/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
});

test('alerts report expired, expiring, low stock and duplicates', async () => {
  await add({ name: 'Dolo 650', expiryDate: future(10), quantity: 4, dosesPerDay: 2 });
  await add({ name: 'Calpol', expiryDate: future(200) });
  await add({ name: 'Gone', expiryDate: future(-3) });
  const res = await request(app).get('/api/alerts');
  expect(res.body.expired.map((m) => m.name)).toEqual(['Gone']);
  expect(res.body.expiringSoon.map((m) => m.name)).toEqual(['Dolo 650']);
  expect(res.body.runningLow.map((m) => m.name)).toEqual(['Dolo 650']);
  expect(res.body.duplicates[0].ingredient).toBe('paracetamol');
});

describe('dose gap guard', () => {
  const addMed = (name, qty = 10) => add({ name, expiryDate: future(200), quantity: qty }).then((r) => r.body);

  test('first dose is logged and takes one off the stock', async () => {
    const med = await addMed('Dolo 650');
    const res = await request(app).post(`/api/medicines/${med._id}/dose`).send({});
    expect(res.status).toBe(201);
    expect(res.body.medicine.quantity).toBe(9);
  });

  test('a second paracetamol brand within 4 hours is blocked until forced', async () => {
    const dolo = await addMed('Dolo 650');
    const crocin = await addMed('Crocin');
    await request(app).post(`/api/medicines/${dolo._id}/dose`).send({});

    const blocked = await request(app).post(`/api/medicines/${crocin._id}/dose`).send({});
    expect(blocked.status).toBe(409);
    expect(blocked.body.warning.ingredient).toBe('paracetamol');
    expect((await request(app).get(`/api/medicines/${crocin._id}`)).body.quantity).toBe(10);

    const forced = await request(app).post(`/api/medicines/${crocin._id}/dose`).send({ force: true });
    expect(forced.status).toBe(201);
    expect(forced.body.medicine.quantity).toBe(9);
  });

  test('no tablets left is a 400', async () => {
    const med = await addMed('Empty', 0);
    expect((await request(app).post(`/api/medicines/${med._id}/dose`).send({})).status).toBe(400);
  });
});

test('alerts and before-you-buy report risky combinations', async () => {
  await add({ name: 'Combiflam', expiryDate: future(200) });
  await add({ name: 'Disprin', expiryDate: future(200) });
  const alerts = await request(app).get('/api/alerts');
  expect(alerts.body.interactions).toHaveLength(1);
  const buy = await request(app).get('/api/medicines/check').query({ name: 'Brufen' });
  expect(buy.body.interactions.length).toBeGreaterThan(0);
});
