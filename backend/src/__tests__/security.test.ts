// Security baseline tests — copied into every generated app.
//
// These cover the invariants the generated CRUD pattern MUST uphold:
// server-controlled tenancy, auth enforcement, input validation, and
// owner-scoped isolation with no existence leakage.
//
// Requires a reachable PostgreSQL (DATABASE_URL) with migrations applied:
//   npm run db:migrate && npm run test:security
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../index';
import { prisma } from '../lib/prisma';

const app = createApp();

// All test accounts share this suffix so cleanup never touches real data.
const SUFFIX = '@sec.test';
const pw = 'password123';

async function signup(email: string, headers: Record<string, string> = {}) {
  const res = await request(app).post('/api/auth/signup').set(headers).send({ email, password: pw });
  return res;
}

async function cleanup() {
  // Posts cascade-delete with their users.
  await prisma.user.deleteMany({ where: { email: { endsWith: SUFFIX } } });
}

beforeAll(cleanup);
afterAll(async () => {
  await cleanup();
  await prisma.$disconnect();
});

describe('signup tenant safety', () => {
  it('ignores a client-supplied x-tenant-id and assigns the default tenant', async () => {
    const res = await signup(`tenant${SUFFIX}`, { 'x-tenant-id': 'attacker-tenant' });
    expect(res.status).toBe(200);
    expect(res.body.user.tenantId).toBe('default');
    expect(res.body.user.role).toBe('member');
    expect(res.body.user.password).toBeUndefined();
  });
});

describe('auth enforcement', () => {
  it('rejects unauthenticated CRUD calls with 401', async () => {
    expect((await request(app).get('/api/posts')).status).toBe(401);
    expect((await request(app).get('/api/posts/1')).status).toBe(401);
    expect((await request(app).post('/api/posts').send({ title: 'x' })).status).toBe(401);
    expect((await request(app).put('/api/posts/1').send({ title: 'x' })).status).toBe(401);
    expect((await request(app).delete('/api/posts/1')).status).toBe(401);
  });
});

describe('input validation', () => {
  it('returns 400 for malformed numeric ids', async () => {
    const { body } = await signup(`malformed${SUFFIX}`);
    const auth = { Authorization: `Bearer ${body.token}` };

    expect((await request(app).get('/api/posts/abc').set(auth)).status).toBe(400);
    expect((await request(app).put('/api/posts/abc').set(auth).send({ title: 'x' })).status).toBe(400);
    expect((await request(app).delete('/api/posts/abc').set(auth)).status).toBe(400);
  });
});

describe('owner-scoped isolation', () => {
  it('prevents reading, updating, or deleting another user\'s post and never leaks existence', async () => {
    const a = (await signup(`owner-a${SUFFIX}`)).body;
    const b = (await signup(`owner-b${SUFFIX}`)).body;
    const authA = { Authorization: `Bearer ${a.token}` };
    const authB = { Authorization: `Bearer ${b.token}` };

    const created = await request(app).post('/api/posts').set(authA).send({ title: 'A private post' });
    expect(created.status).toBe(201);
    const postId = created.body.id as number;

    // A can read its own post.
    expect((await request(app).get(`/api/posts/${postId}`).set(authA)).status).toBe(200);

    // B cannot read A's post — 404, not 403 (existence is never leaked).
    const readByB = await request(app).get(`/api/posts/${postId}`).set(authB);
    expect(readByB.status).toBe(404);

    // B cannot update A's post.
    expect((await request(app).put(`/api/posts/${postId}`).set(authB).send({ title: 'hacked' })).status).toBe(404);

    // B cannot delete A's post.
    expect((await request(app).delete(`/api/posts/${postId}`).set(authB)).status).toBe(404);

    // A non-existent id is indistinguishable from an inaccessible one (404).
    expect((await request(app).get('/api/posts/99999999').set(authA)).status).toBe(404);

    // The post is untouched: A can still read it.
    expect((await request(app).get(`/api/posts/${postId}`).set(authA)).status).toBe(200);
  });
});
