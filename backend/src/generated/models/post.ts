// GENERATED — do not hand-edit. See ../README.md.
// Prisma query wrappers for the Post resource. Every query is scoped by
// BOTH userId and tenantId so a record can never leak across owners/tenants.
import { prisma } from '../../lib/prisma';

async function create(data: { title: string; content?: string; userId: number; tenantId: string }) {
  return prisma.post.create({ data });
}

async function findByUser(userId: number, tenantId: string) {
  return prisma.post.findMany({
    where: { userId, tenantId },
    orderBy: { createdAt: 'desc' },
  });
}

async function findOne(id: number, userId: number, tenantId: string) {
  return prisma.post.findFirst({ where: { id, userId, tenantId } });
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
  const result = await prisma.post.updateMany({ where: { id, userId, tenantId }, data });
  if (result.count === 0) return null;
  return prisma.post.findFirst({ where: { id, userId, tenantId } });
}

// Scoped delete: returns false when nothing matched.
async function deleteOne(id: number, userId: number, tenantId: string) {
  const result = await prisma.post.deleteMany({ where: { id, userId, tenantId } });
  return result.count > 0;
}

export default { create, findByUser, findOne, update, deleteOne };
