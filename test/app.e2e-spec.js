import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('SiPustaka API (e2e)', () => {
  let app;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/books returns 200 array (public)', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/books')
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('POST /api/books without token returns 401', async () => {
    await request(app.getHttpServer()).post('/api/books').expect(401);
  });

  it('GET /api/books/999999 returns 404', async () => {
    await request(app.getHttpServer()).get('/api/books/999999').expect(404);
  });

  it('Auth, Books, and Loans CRUD + 403/409/422 flow', async () => {
    const ts = Date.now();
    const email1 = `e2e_budi_${ts}@example.com`;
    const email2 = `e2e_andi_${ts}@example.com`;
    const password = 'password123';

    // 422 validation
    const invalidReg = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: '', email: 'bad', password: '123' })
      .expect(422);
    expect(invalidReg.body.errors).toHaveProperty('name');
    expect(invalidReg.body.errors).toHaveProperty('email');
    expect(invalidReg.body.errors).toHaveProperty('password');

    // Register user 1 & duplicate 409
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'Budi E2E', email: email1, password })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'Budi E2E', email: email1, password })
      .expect(409);

    // Register user 2
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'Andi E2E', email: email2, password })
      .expect(201);

    // Login user 1 & 2
    const login1 = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: email1, password })
      .expect(200);
    const token1 = login1.body.access_token;

    const login2 = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: email2, password })
      .expect(200);
    const token2 = login2.body.access_token;

    // Create book
    const bookRes = await request(app.getHttpServer())
      .post('/api/books')
      .set('Authorization', `Bearer ${token1}`)
      .send({
        judul: 'Buku E2E Test',
        penulis: 'Tester',
        penerbit: 'Pustaka',
        tahun_terbit: 2026,
        stok: 4,
      })
      .expect(201);
    const bookId = bookRes.body.id;

    // Create loan as user 1
    const loanRes = await request(app.getHttpServer())
      .post('/api/loans')
      .set('Authorization', `Bearer ${token1}`)
      .send({ book_id: bookId, tanggal_pinjam: '2026-12-15' })
      .expect(201);
    const loanId = loanRes.body.id;

    // User 2 forbidden 403
    await request(app.getHttpServer())
      .get(`/api/loans/${loanId}`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(403);

    // User 1 updates loan to Dikembalikan
    const updatedLoan = await request(app.getHttpServer())
      .patch(`/api/loans/${loanId}`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ status: 'Dikembalikan', tanggal_kembali: '2026-12-15' })
      .expect(200);
    expect(updatedLoan.body.status).toBe('Dikembalikan');

    // Cleanup loan & book
    await request(app.getHttpServer())
      .delete(`/api/loans/${loanId}`)
      .set('Authorization', `Bearer ${token1}`)
      .expect(200);

    await request(app.getHttpServer())
      .delete(`/api/books/${bookId}`)
      .set('Authorization', `Bearer ${token1}`)
      .expect(200);

    // Logout & verify token revoked (401)
    await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token1}`)
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token1}`)
      .expect(401);
  });
});
