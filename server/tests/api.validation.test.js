// These tests never touch the database: validation rejects bad input first.
const request = require('supertest');
const app = require('../app');

describe('input validation and error handling', () => {
  test('POST without name or expiry returns 400 with details', async () => {
    const res = await request(app).post('/api/medicines').send({ quantity: 5 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details).toEqual(
      expect.arrayContaining(['name is required', 'expiryDate is required and must be a valid date'])
    );
  });

  test('negative quantity is rejected', async () => {
    const res = await request(app)
      .post('/api/medicines')
      .send({ name: 'Dolo 650', expiryDate: '2027-01-01', quantity: -3 });
    expect(res.status).toBe(400);
    expect(res.body.details).toContain('quantity must be a number, 0 or more');
  });

  test('bad date string is rejected', async () => {
    const res = await request(app).post('/api/medicines').send({ name: 'X', expiryDate: 'soon' });
    expect(res.status).toBe(400);
  });

  test('search needs a symptom', async () => {
    const res = await request(app).get('/api/medicines/search');
    expect(res.status).toBe(400);
  });

  test('check needs a name', async () => {
    const res = await request(app).get('/api/medicines/check');
    expect(res.status).toBe(400);
  });

  test('unknown status filter is rejected', async () => {
    const res = await request(app).get('/api/medicines?status=banana');
    expect(res.status).toBe(400);
  });

  test('malformed JSON returns 400, not a crash', async () => {
    const res = await request(app)
      .post('/api/medicines')
      .set('Content-Type', 'application/json')
      .send('{ "name": ');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/JSON/);
  });

  test('unknown API route returns JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});
