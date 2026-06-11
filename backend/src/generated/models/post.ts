// GENERATED — do not hand-edit. See ../README.md.
// Prisma query wrappers for the Post resource. The access scope is chosen by the
// AppContract compiler per resource; Post is `owner`-scoped, so every query is
// filtered by BOTH userId and tenantId and a record can never leak across
// owners/tenants. Change SCOPE alone to make a resource tenant-wide or public.
import { prisma } from '../../lib/prisma';
import { scopeWhere, type AccessScope } from '../../lib/accessPolicy';

const SCOPE: AccessScope = 'owner';

async function create(data: { title: string; content?: string; userId: number; tenantId: string }) {
  return prisma.post.create({ data });
}

async function findByUser(userId: number, tenantId: string) {
  return prisma.post.findMany({
    where: scopeWhere(SCOPE, { userId, tenantId }),
    orderBy: { createdAt: 'desc' },
  });
}

async function findOne(id: number, userId: number, tenantId: string) {
  return prisma.post.findFirst({ where: { id, ...scopeWhere(SCOPE, { userId, tenantId }) } });
}

// Scoped update: updateMany applies the ownership filter atomically.
// Returns the updated record, or null when nothing matched (wrong owner/tenant
// or missing id) so the handler can answer 404 without leaking existence.
async function update(
  id: number,
  userId: number,
  tenantId: string,
  data: { title?: string; content?: string },
) {
  const where = { id, ...scopeWhere(SCOPE, { userId, tenantId }) };
  const result = await prisma.post.updateMany({ where, data });
  if (result.count === 0) return null;
  return prisma.post.findFirst({ where });
}

// Scoped delete: returns false when nothing matched.
async function deleteOne(id: number, userId: number, tenantId: string) {
  const result = await prisma.post.deleteMany({
    where: { id, ...scopeWhere(SCOPE, { userId, tenantId }) },
  });
  return result.count > 0;
}

export default { create, findByUser, findOne, update, deleteOne };
